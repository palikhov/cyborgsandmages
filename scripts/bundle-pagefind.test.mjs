// node --test scripts/bundle-pagefind.test.mjs
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import * as pagefind from "pagefind";
import { bundlePagefind } from "./bundle-pagefind.mjs";

// Run the actual generated worker, recording which assets would cross the network.
async function search(directory) {
	const requests = [];
	let receive, reply;
	const self = {
		addEventListener(type, fn) { if (type === "message") receive = fn; },
		postMessage(value) { reply = value; },
		async fetch(path) {
			const name = path.split("?")[0].slice("/pagefind/".length);
			requests.push(name);
			return new Response(await readFile(join(directory, name)));
		}
	};
	const worker = await readFile(join(directory, "pagefind-worker.js"), "utf8");
	runInNewContext(worker, {
		self, fetch: self.fetch, atob, TextEncoder, TextDecoder, URL, Request, Response,
		console, performance, setTimeout, clearTimeout
	});
	async function call(method, ...args) {
		await receive({ data: { id: method, method, args } });
		assert.equal(reply.error, undefined);
		return reply.result;
	}
	await call("init", { basePath: "/pagefind/", language: "ru", primary: true });
	const { results } = await call("search", "Кормир", { filters: { category: "lore" } });
	assert.equal(results.length, 1);
	const { url, meta, excerpt } = await call("getData", results[0].data);
	return { requests, item: [url, meta.title, excerpt] };
}

test("Pagefind bundles only startup data and preserves filtered results and highlights", async t => {
	const directory = await mkdtemp(join(tmpdir(), "cnm-pagefind-"));
	t.after(async () => {
		await pagefind.close();
		await rm(directory, { recursive: true, force: true });
	});
	const { index } = await pagefind.createIndex();
	for (const category of ["lore", "articles"]) {
		await index.addHTMLFile({
			url: "/" + category + "/",
			content: `<html lang="ru"><body data-pagefind-body><h1 data-pagefind-meta="title" data-pagefind-filter="category:${category}">Кормир</h1><p>Королевство Кормир</p></body></html>`
		});
	}
	assert.deepEqual((await index.writeFiles({ outputPath: directory })).errors, []);
	const original = await search(directory);
	assert.equal(original.item[0], "/lore/");
	assert.match(original.item[2], /<mark>Кормир\.?<\/mark>/i);
	assert.equal(await bundlePagefind(directory), true);
	const bundled = await search(directory);
	assert.deepEqual(bundled.item, original.item);
	assert.deepEqual(bundled.requests.sort(), original.requests.filter(name =>
		!name.endsWith(".pf_meta") && name !== "wasm.ru.pagefind" && name !== "pagefind-entry.json"
	).sort());
	assert.equal(original.requests.length - bundled.requests.length, 3);
	assert.equal(await bundlePagefind(directory), false);
});

test("an unsupported Pagefind version keeps its original worker", async t => {
	const directory = await mkdtemp(join(tmpdir(), "cnm-pagefind-"));
	t.after(() => rm(directory, { recursive: true, force: true }));
	await writeFile(join(directory, "pagefind-entry.json"), '{"version":"next","languages":{}}');
	await writeFile(join(directory, "pagefind-worker.js"), "original");
	assert.equal(await bundlePagefind(directory), false);
	assert.equal(await readFile(join(directory, "pagefind-worker.js"), "utf8"), "original");
});
