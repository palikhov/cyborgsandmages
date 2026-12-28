import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:18080");
const { redirects } = JSON.parse(await readFile(process.argv[3] ?? new URL("../../vercel.json", import.meta.url), "utf8"));
let checked = 0;

async function check(path, status = 200, headers = {}, method = "GET") {
	const url = new URL(path, origin);
	assert.equal(url.origin, origin.origin);
	const res = await fetch(url, { method, redirect: "manual", signal: AbortSignal.timeout(15000) });
	assert.equal(res.status, status, path + " returned " + res.status);
	for (const [key, pattern] of Object.entries(headers)) {
		assert.match(res.headers.get(key) ?? "", pattern, path + " " + key);
	}
	checked++;
	return res;
}

for (const rule of redirects.filter(r => !r.has)) {
	// Exercise both spellings of each legacy path against the live HTTP listener.
	const source = rule.source.replace("{/}?", "");
	const sections = source.match(/^\/:section\((.+)\)$/);
	const paths = sections ? sections[1].split("|").map(s => "/" + s) :
		[source.replace(/\(([^|]+)\|[^)]+\)/g, "$1").replaceAll(" ", "%20")];
	for (const path of paths) {
		const target = rule.destination.replace("/:section/", path + "/");
		for (const suffix of ["", "/"]) {
			const query = "?ref=a%20b&test=1";
			const res = await check(path + suffix + query, rule.permanent ? 308 : 307);
			assert.equal(new URL(res.headers.get("location"), origin).href, new URL(target + query, origin).href, path);
			await res.body?.cancel();
		}
	}
}

for (const path of ["/", "/search/", "/articles/1", "/articles/1/", "/tags/Кормир/"]) {
	const res = await check(path, 200, { "content-type": /^text\/html/ });
	if (path.startsWith("/articles/") || path.startsWith("/tags/")) {
		assert.match(res.headers.get("cache-control"), /max-age=60,/);
	}
	assert.doesNotMatch(await res.text(), /\/_vercel\/insights\/script\.js/, path);
}
for (const [path, ttl] of [["/rss.xml", 60], ["/robots.txt", 300], ["/sitemap-0.xml", 60],
	["/sitemap-index.xml", 300], ["/rss/pretty-feed-v3.xsl", 86400]]) {
	const res = await check(path, 200, { "cache-control": new RegExp("max-age=" + ttl + ",") });
	if (path === "/rss.xml") assert.match(res.headers.get("content-type"), /^application\/xml; charset=utf-8$/i);
	await res.body?.cancel();
}
await (await check("/pagefind/pagefind-worker.js", 200, { "content-type": /javascript/ })).body.cancel();
const manifest = await (await check("/pagefind/pagefind-entry.json")).json();
const hash = manifest.languages.ru.hash;
assert.match(hash, /^ru_[a-f0-9]{10,}$/);
await check("/pagefind/pagefind." + hash + ".pf_meta", 200, { "cache-control": /immutable/ }, "HEAD");
await check("/files/downloads/DnDPodcast_02_02_2017.mp3", 200, { "content-type": /^audio\/mpeg/ }, "HEAD");
const preview = await (await check("/random-article?preview=1", 200, { "cache-control": /no-store/ })).json();
assert.match(preview.href, /^\/posts\//);
await (await check(preview.href)).body.cancel();
await (await check("/random-article", 302, { location: /^\/posts\//, "cache-control": /no-store/ })).body?.cancel();
await (await check("/cnm-missing-page-test/", 404)).body?.cancel();
console.log(checked + " HTTP checks passed for " + origin.origin);
