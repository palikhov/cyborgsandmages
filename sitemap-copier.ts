import type { AstroIntegration } from "astro";
import { copyFile, readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import * as path from "node:path";

// Keep the public index for existing submissions. Only skip the intermediate
// request in robots.txt when Astro lists exactly one published sitemap.
export async function publishSitemaps(source: string, destination = source) {
	const files = (await readdir(source)).filter(file => /^sitemap-(?:index|\d+)\.xml$/.test(file));
	const index = await readFile(path.join(source, "sitemap-index.xml"), "utf8");
	const locations = Array.from(index.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]);
	if (!locations.length) throw new Error("Empty sitemap index");
	for (const url of locations) {
		const name = path.basename(new URL(url).pathname);
		if (!files.includes(name)) throw new Error(`Missing sitemap: ${name}`);
	}
	if (path.resolve(source) !== path.resolve(destination)) {
		for (const file of files) {
			await copyFile(path.join(source, file), path.join(destination, file));
		}
	}

	const robots = await readFile(path.join(source, "robots.txt"), "utf8");
	const result = locations.length === 1
		? robots.replace(/^(Sitemap:\s*)(https?:\/\/\S+\/)sitemap-index\.xml$/m, (line, prefix, base) =>
			locations[0] === base + "sitemap-0.xml" ? prefix + locations[0] : line)
		: robots;
	await writeFile(path.join(destination, "robots.txt"), result);
}

export function sitemapCopier(destination?: string): AstroIntegration {
	return {
		name: "sitemap-copier",
		hooks: {
			"astro:build:done": async ({ dir }) => {
				await publishSitemaps(fileURLToPath(dir), destination);
			}
		}
	};
}
