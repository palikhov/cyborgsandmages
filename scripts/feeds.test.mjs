// node --test scripts/feeds.test.mjs
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { publishSitemaps } from "../sitemap-copier.ts";

const robots = await readFile(new URL("../public/robots.txt", import.meta.url), "utf8");
const { headers } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const site = "https://cyborgsandmages.com/";
const indexName = "sitemap-index.xml";

async function fixture(t, parts) {
	const root = await mkdtemp(join(tmpdir(), "cnm-sitemaps-"));
	t.after(() => rm(root, { recursive: true, force: true }));
	const source = join(root, "source");
	const output = join(root, "output");
	await mkdir(source);
	await mkdir(output);
	const index = "<sitemapindex>" + parts.map(name =>
		`<sitemap><loc>${site}${name}</loc></sitemap>`
	).join("") + "</sitemapindex>";
	await writeFile(join(source, "robots.txt"), robots);
	await writeFile(join(source, indexName), index);
	return { source, output, index };
}

test("one sitemap removes one discovery request and keeps the old index available", async t => {
	const { source, output, index } = await fixture(t, ["sitemap-0.xml"]);
	await writeFile(join(source, "sitemap-0.xml"), "<urlset/>");
	await publishSitemaps(source, output);
	assert.equal(await readFile(join(output, "robots.txt"), "utf8"), robots.replace(indexName, "sitemap-0.xml"));
	assert.equal(await readFile(join(output, indexName), "utf8"), index);
	assert.equal(await readFile(join(output, "sitemap-0.xml"), "utf8"), "<urlset/>");
	assert.equal(await readFile(join(source, "robots.txt"), "utf8"), robots);
});

test("standalone publishes robots in place and preserves both sitemaps", async t => {
	const { source, index } = await fixture(t, ["sitemap-0.xml"]);
	await writeFile(join(source, "sitemap-0.xml"), "<urlset/>");
	await publishSitemaps(source);
	assert.equal(await readFile(join(source, "robots.txt"), "utf8"), robots.replace(indexName, "sitemap-0.xml"));
	assert.equal(await readFile(join(source, indexName), "utf8"), index);
	assert.equal(await readFile(join(source, "sitemap-0.xml"), "utf8"), "<urlset/>");
});

test("a split sitemap restores index discovery and publishes every part", async t => {
	const parts = ["sitemap-0.xml", "sitemap-1.xml"];
	const { source, output, index } = await fixture(t, parts);
	for (const name of parts) await writeFile(join(source, name), name);
	await publishSitemaps(source, output);
	assert.equal(await readFile(join(output, "robots.txt"), "utf8"), robots);
	assert.equal(await readFile(join(output, indexName), "utf8"), index);
	for (const name of parts) assert.equal(await readFile(join(output, name), "utf8"), name);
});

test("missing parts and an empty index fail the build instead of advertising a broken sitemap", async t => {
	const missing = await fixture(t, ["sitemap-0.xml"]);
	await assert.rejects(publishSitemaps(missing.source, missing.output), /Missing sitemap/);
	const empty = await fixture(t, []);
	await assert.rejects(publishSitemaps(empty.source, empty.output), /Empty sitemap index/);
});

test("mutable feeds require revalidation after a short lifetime, with the RSS content type preserved", () => {
	for (const [path, seconds] of [
		["/rss.xml", 60], ["/sitemap-:part([0-9]+).xml", 60],
		["/robots.txt", 300], ["/sitemap-index.xml", 300], ["/rss/pretty-feed-v3.xsl", 86400]
	]) {
		const rule = headers.find(item => item.source === path);
		const values = Object.fromEntries(rule.headers.map(({ key, value }) => [key, value]));
		assert.equal(values["Cache-Control"], `public, max-age=${seconds}, must-revalidate`);
		if (path === "/rss.xml") assert.equal(values["Content-Type"], "application/xml; charset=utf-8");
	}
});
