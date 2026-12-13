// node --experimental-strip-types --test scripts/reading-order.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { createReadingGuides, lostLore } from "../src/utils/readingOrder.ts";

const root = new URL("../src/content/posts/", import.meta.url);
const files = readdirSync(root, { recursive: true })
	.map((file) => file.replaceAll("\\", "/"))
	.filter((file) => file.endsWith(".mdx"));
const sources = Object.fromEntries(files
	.filter((file) => /^(articles\/index-[^/]+|translations\/[^/]+-index)\.mdx$/.test(file))
	.map((file) => [file.slice(0, -4), readFileSync(new URL(file, root), "utf8")]));
const entry = (slug) => ({ slug, data: { title: slug } });
const posts = files.map((file) => entry(file.slice(0, -4).toLowerCase()));
const guides = createReadingGuides(posts, sources);

test("series follow published reading order, with reciprocal steps and no loops", () => {
	const groups = new Map();
	for (const [slug, { series }] of guides) {
		if (!series) continue;
		const members = groups.get(series.name) ?? new Set();
		members.add(slug);
		groups.set(series.name, members);
	}
	assert.ok(groups.size >= 20);
	for (const [name, members] of groups) {
		const roots = [...members].filter((slug) => !guides.get(slug).series.previous);
		assert.equal(roots.length, 1, name);
		let current = roots[0];
		let previous;
		const seen = new Set();
		while (current) {
			assert.ok(members.has(current) && !seen.has(current), current);
			seen.add(current);
			const series = guides.get(current).series;
			assert.equal(series.previous?.href, previous && "/posts/" + previous, current);
			if (series.first) assert.equal(series.first.href, "/posts/" + roots[0]);
			previous = current;
			current = series.next?.href.slice("/posts/".length);
		}
		assert.equal(seen.size, members.size, name);
	}
	assert.equal(groups.get("Игровые структуры").size, 16);
	assert.equal(groups.get("Искусство рулингов").size, 14);
	assert.equal(groups.get("Управление владениями").size, 13);
});

test("first link is the chapter, alternate translations and footers stay outside the sequence", () => {
	const hub = "articles/index-hexcrawl";
	const available = [hub, "a", "other", "c", "unrelated"].map(entry);
	const results = createReadingGuides(available, {
		[hub]: [
			"## Гекскраул в D&D 5e",
			"1. [Первый](/posts/a) · [Другой перевод](/posts/other)",
			"2. [Черновик](/posts/b)",
			"3. [Последний](/posts/c)",
			"## Другие подборки",
			"[Иное](/posts/unrelated)"
		].join("\r\n")
	});
	assert.equal(results.get("a").series.next.href, "/posts/c");
	assert.equal(results.get("a").series.next.label, "Часть 3");
	assert.equal(results.get("a").series.contents, "/posts/articles/index-hexcrawl#гекскраул-в-dd-5e");
	assert.equal(results.get("other").series, undefined);
	assert.equal(results.get("other").collections[0].href, "/posts/" + hub);
	assert.ok(!results.has("b") && !results.has("unrelated"));
});

test("Lost Lore preserves issue numbers across gaps and both URL conventions", () => {
	const issues = ["ed-greenwood-lost-lore-of-the-realms-72", "lost-lore-of-the-realms-9", "lost-lore-of-the-realms-68"]
		.map((id) => entry("forgotten-realms/" + id));
	assert.deepEqual(lostLore(issues).map((issue) => issue.number), [9, 68, 72]);
	const series = createReadingGuides(issues, {}).get(issues[2].slug).series;
	assert.equal(series.previous.label, "Выпуск № 9");
	assert.equal(series.next.label, "Выпуск № 72");
	assert.equal(series.contents, "/forgotten-realms/1#lost-lore");
});
