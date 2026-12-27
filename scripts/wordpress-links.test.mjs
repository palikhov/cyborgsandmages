// node --test scripts/wordpress-links.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { isIndexablePath } from "../src/utils/indexing.ts";
import { wordpressHref } from "./wordpress-links.mjs";

const { redirects } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));

test("internal links skip the verified WordPress redirects, preserving queries and fragments", () => {
	const routes = redirects.filter(rule => !rule.has && /^\/(20\d\d\/|category\/|feed\{)/.test(rule.source));
	assert.equal(routes.length, 8);
	for (const { source, destination, permanent } of routes) {
		assert.equal(permanent, true);
		const path = source.replace("{/}?", "").replace(/\((%[^|]+)\|[^)]+\)/, "$1");
		for (const prefix of ["", "https://cyborgsandmages.com"]) {
			assert.equal(wordpressHref(prefix + path + "/?ref=a#p"), destination + "?ref=a#p");
			assert.equal(wordpressHref(prefix + path), destination);
		}
		assert.equal(wordpressHref(destination), destination);
		assert.equal(wordpressHref(path + "/page/2"), path + "/page/2");
	}
});

test("match Cyrillic permalinks in either encoding and keep separate chapters", () => {
	const path = "/2020/06/глава-3-политика-и-власть/";
	for (const url of [path, encodeURI(path), encodeURI(path).toLowerCase()]) {
		assert.equal(wordpressHref(url), "/posts/articles/cityscape-politika-i-vlast/");
	}
	assert.equal(wordpressHref("/2020/06/глава-5-играем-в-городе/"), "/posts/articles/cityscape-igraem-v-gorode/");
	assert.equal(wordpressHref("/2022/07/клерики-дварфов/"), "/posts/forgotten-realms/dwarven-priesthood/");
	assert.equal(wordpressHref("/2019/10/broadsheets/"), "https://cyborgsandmages.wordpress.com/2019/10/06/broadsheets/");
});

test("only verified uploads resolve to local files with matching case", () => {
	const files = new Set(readdirSync(new URL("../public/", import.meta.url), { recursive: true })
		.map(file => "/" + file.replaceAll("\\", "/")));
	const resolved = new Set();
	const posts = fileURLToPath(new URL("../src/content/posts/", import.meta.url));
	for (const name of readdirSync(posts, { recursive: true })) {
		if (!name.endsWith(".mdx")) continue;
		const text = readFileSync(join(posts, name), "utf8");
		for (const [, path] of text.matchAll(/(?:\]\(|https:\/\/cyborgsandmages\.com)(\/wp-content\/uploads\/[^\s)"'<>]+)/g)) {
			const target = wordpressHref(path);
			if (target === path) continue;
			assert.ok(files.has(target), target);
			if (target.startsWith("/files/")) assert.equal(target, "/files/downloads/" + path.split("/").pop());
			resolved.add(target);
		}
	}
	assert.equal(resolved.size, 20);
});

test("unknown paths, external sources, service URLs and ambiguous post IDs stay untouched", () => {
	for (const url of [
		"/?p=11613", "/feed/comments/", "/2022/07/%ZZ/", "/2022/07/unknown/",
		"/wp-content/uploads/2024/03/phlancore.pdf", "/wp-content/uploads/2018/07/other.pdf",
		"https://example.org/2022/07/dnd-economy-part-1/", "//example.org/feed/",
		"https://cyborgsandmages.com.example.org/feed/", "/api/qa", "/search/", "/posts/articles/404/"
	]) assert.equal(wordpressHref(url), url);
	assert.equal(isIndexablePath("/404/"), false);
	assert.equal(isIndexablePath("/404.html"), false);
	assert.equal(isIndexablePath("/posts/articles/404/"), true);
});
