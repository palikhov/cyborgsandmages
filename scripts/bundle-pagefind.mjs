import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// This function runs only inside the generated worker. Neither the window's
// fetch nor the worker's global fetch is replaced.
function localFetch(manifest, assets) {
	return function (input, init) {
		if (typeof input === "string" && !init) {
			const path = input.split("?")[0];
			if (path === "/pagefind/pagefind-entry.json") return Promise.resolve(new Response(manifest));
			const bytes = assets[path];
			if (typeof bytes === "string") {
				if (Uint8Array.fromBase64) return Promise.resolve(new Response(Uint8Array.fromBase64(bytes)));
				const binary = atob(bytes);
				const buffer = new Uint8Array(binary.length);
				for (let i = 0; i < binary.length; i++) buffer[i] = binary.charCodeAt(i);
				return Promise.resolve(new Response(buffer));
			}
		}
		return self.fetch(input, init);
	};
}

export async function bundlePagefind(directory) {
	const manifest = await readFile(join(directory, "pagefind-entry.json"), "utf8");
	const { version, languages } = JSON.parse(manifest);
	const ru = languages.ru;
	// Recheck Pagefind's URLs and fetch behaviour on upgrades. Other configurations
	// keep the original worker, as does the main-thread fallback in pagefind.js.
	if (version !== "1.5.2" || Object.keys(languages).length !== 1 ||
		ru?.wasm !== "ru" || !/^ru_[a-f0-9]{10,}$/.test(ru.hash)) return false;

	const worker = join(directory, "pagefind-worker.js");
	const source = await readFile(worker, "utf8");
	if (!source.startsWith('const pagefind_version="1.5.2";')) return false;
	const assets = {};
	for (const name of ["wasm.ru.pagefind", `pagefind.${ru.hash}.pf_meta`]) {
		assets["/pagefind/" + name] = (await readFile(join(directory, name))).toString("base64");
	}
	// Keep the original files for clients without Worker support. Only the
	// startup resources are embedded. Index chunks and results stay lazy.
	const fetcher = `(${localFetch.toString()})(${JSON.stringify(manifest)}, ${JSON.stringify(assets)})`;
	await writeFile(worker, `((fetch) => {\n${source}\n})(${fetcher});\n`);
	return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const bundled = await bundlePagefind(process.argv[2] ?? ".vercel/output/static/pagefind");
	console.log(bundled ? "Bundled Pagefind startup resources" : "Keeping original Pagefind worker");
}
