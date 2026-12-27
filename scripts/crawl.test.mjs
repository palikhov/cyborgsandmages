// node --test scripts/crawl.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { isIndexablePath, legacyTags } from "../src/utils/indexing.ts";
import { pageHref } from "../src/utils/pageHref.ts";
import { tagPath } from "../src/utils/tagPath.ts";

test("internal page links match directory canonicals and preserve the query and anchor", () => {
	const singles = new Set(["/downloads"]);
	for (const path of [
		"/posts/articles/about-cr-20", "/articles/2", "/srd/1", "/forgotten-realms/1",
		"/tags", "/tags/Angry%20GM", "/resources", "/downloads",
		"https://cyborgsandmages.com/posts/translations/translations-index"
	]) {
		for (const suffix of ["", "#гекскраул", "?q=test#section", "?path=/files/"]) {
			const canonical = path + "/" + suffix;
			assert.equal(pageHref(path + suffix, singles), canonical);
			assert.equal(pageHref(canonical, singles), canonical);
		}
	}
});

test("leave files, services, other hosts and fragment links untouched", () => {
	for (const url of [
		"/", "#top", "?q=test", "/rss.xml", "/robots.txt", "/sitemap-index.xml", "/files/book.pdf",
		"/images/photo.jpg", "/_astro/style.css", "/pagefind/pagefind.js", "/random-articles/1.json",
		"/random-article", "/api/qa", "/posts/articles/file.pdf", "https://t.me/cyborgs_and_mages",
		"//example.org/articles/1", "https://cyborgsandmages.com.example.org/articles/1"
	]) assert.equal(pageHref(url), url);
});

test("exclude only the legacy tag redirects from the tag sitemap", () => {
	for (const [alias, target] of Object.entries(legacyTags)) {
		assert.equal(isIndexablePath(tagPath(alias)), false);
		assert.equal(isIndexablePath(tagPath(target)), true);
		assert.equal(isIndexablePath(tagPath(alias + " 2")), true);
	}
	assert.equal(isIndexablePath("/search/"), false);
	assert.equal(isIndexablePath("/posts/cored20rpg/gm-screen/"), false);
	assert.equal(isIndexablePath("/posts/articles/about-cr-20/"), true);
});

test("robots excludes only the specified crawlers and keeps other crawlers and previews open", () => {
	const lines = readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8")
		.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#"));
	assert.deepEqual(lines, [
		"User-agent: Meta-WebIndexer", "User-agent: Baiduspider", "User-agent: Baiduspider-render",
		"User-agent: ShapBot", "User-agent: GPTBot",
		"User-agent: AhrefsBot", "User-agent: seranking-backlinks", "User-agent: SERankingBacklinksBot",
		"User-agent: ClaudeBot", "User-agent: Meta-ExternalAgent",
		"Disallow: /",
		"User-agent: *", "Disallow: /_vercel/insights/", "Allow: /",
		"Sitemap: https://cyborgsandmages.com/sitemap-index.xml"
	]);
});
