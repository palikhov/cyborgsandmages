// node --experimental-strip-types --test scripts/reading-order.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { createReadingGuides, lostLore } from "../src/utils/readingOrder.ts";
import { tagSegment, tagPath } from "../src/utils/tagPath.ts";
import { pageHref } from "../src/utils/pageHref.ts";

import { createRequire } from "node:module";
import { posix } from "node:path";
import { isPlaceholder } from "../src/utils/indexing.ts";
import { readingSeries, alternativeChapters } from "../src/utils/readingSeries.ts";

const require = createRequire(import.meta.url);
const astro = createRequire(require.resolve("astro/package.json"));
const { load } = astro("js-yaml");
const { slug: slugify } = astro("github-slugger");
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const root = new URL("../src/content/posts/", import.meta.url);
const template = read("../src/pages/posts/[...slug].astro");
const patterns = Array.from(template.matchAll(/"\.\.\/\.\.\/content\/posts\/([^"]+\.mdx)"/g), m => m[1]);
const sources = {};
const bodies = new Map();
const posts = [];
const now = new Date();
for (const path of readdirSync(root, { recursive: true })) {
	const file = path.replaceAll("\\", "/");
	if (!file.endsWith(".mdx")) continue;
	const text = readFileSync(new URL(file, root), "utf8");
	const front = text.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n/);
	assert.ok(front, file);
	const data = load(front[1]);
	const id = file.slice(0, -4);
	const slug = data.slug ?? id.split("/").map(part => slugify(part)).join("/").replace(/\/index$/, "");
	if (data.draft || new Date(data.date) > now || isPlaceholder(slug)) continue;
	assert.ok(!bodies.has(slug), slug);
	bodies.set(slug, text.slice(front[0].length));
	posts.push({ slug, data });
	if (patterns.some(pattern => posix.matchesGlob(file, pattern))) sources[id] = text;
}
const entry = (slug) => ({ slug, data: { title: slug } });
const guides = createReadingGuides(posts, sources, read("../tag-system.md"));

test("tag links resolve to unique single-segment Astro routes", () => {
	const tags = new Set(posts.flatMap(post => post.data.tags));
	tags.add("Lilith / Majin Evelyn");
	tags.add("Lilith ~2f Majin Evelyn");
	const routes = new Set();
	for (const tag of tags) {
		const segment = tagSegment(tag);
		assert.match(segment, /^[^/\\?#%]+$/, tag);
		assert.equal(decodeURIComponent(tagPath(tag)), "/tags/" + segment + "/");
		assert.ok(!routes.has(segment), tag);
		routes.add(segment);
	}
	assert.equal(tagPath("D&D 5e"), "/tags/D&D%205e/");
});

test("series follow published reading order, with reciprocal steps and no loops", () => {
	const groups = new Map();
	for (const [slug, { series }] of guides) {
		if (!series || series.alternativeOf) continue;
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

test("Little Lore lists only standalone issues in numerical order", () => {
	const issues = ["ed-greenwood-little-lore-10", "little-lore-4", "ed-greenwood-little-lore-1", "lost-lore-of-the-realms-8"]
		.map((id) => entry("forgotten-realms/" + id));
	const map = createReadingGuides(issues, {});
	const series = map.get(issues[1].slug).series;
	assert.equal(series.current, "Выпуск № 4");
	assert.equal(series.previous.label, "Выпуск № 1");
	assert.equal(series.next.label, "Выпуск № 10");
	assert.deepEqual(series.chapters.map(c => c.href), [2, 1, 0].map(i => "/posts/" + issues[i].slug));
});

test("Realmslore episodes have their own numerical order and exclude related articles", () => {
	const issues = ["realmslore-episode-10", "ed-greenwood-realmslore-episode-2", "realmslore-episode-1",
		"ed-greenwood-realmslore-nuggets"].map(id => entry("forgotten-realms/" + id));
	const map = createReadingGuides(issues, {});
	const series = map.get(issues[1].slug).series;
	assert.equal(series.name, "Предания Королевств");
	assert.equal(series.previous.label, "Выпуск № 1");
	assert.equal(series.next.label, "Выпуск № 10");
	assert.deepEqual(series.chapters.map(c => c.href), [2, 1, 0].map(i => "/posts/" + issues[i].slug));
	assert.equal(map.get(issues[3].slug)?.series, undefined);
});

test("all public articles lead to a relevant existing index or a shared topic", () => {
	const tags = new Map();
	for (const { data } of posts) for (const tag of new Set(data.tags)) tags.set(tag, (tags.get(tag) ?? 0) + 1);
	const hex = "articles/index-hexcrawl";
	let hexCount = 0;
	let indexes = 0;
	for (const { slug, data } of posts) {
		const links = guides.get(slug)?.collections ?? [];
		assert.ok(links.length, slug);
		assert.equal(new Set(links.map(l => l.href)).size, links.length, slug);
		for (const { href, label } of links) {
			assert.ok(label && href !== "/posts/" + slug, slug);
			if (href.startsWith("/tags/")) {
				assert.ok(data.tags.includes(label) && tags.get(label) > 1, slug);
				assert.equal(href, tagPath(label));
			} else if (href === "/srd/1") {
				assert.ok(posts.some(post => post.slug.startsWith("srd/")));
				assert.match(read("../src/consts.ts"), /path: "srd"/);
			} else {
				assert.ok(href.startsWith("/posts/") && bodies.has(href.slice(7)), slug + " → " + href);
			}
		}
		if (links.some(l => !l.href.startsWith("/tags/"))) indexes++;
		if (slug !== hex && (data.tags.includes("Гекскраул") || /гекскраул|hexcrawl/iu.test(data.title))) {
			hexCount++;
			assert.ok(links.some(l => l.href === "/posts/" + hex), slug);
		}
	}
	const series = [...guides.values()].flatMap(g => g.series ? [g.series] : []);
	console.log({ public: posts.length, indexes, tagsOnly: posts.length - indexes, hexCount,
		series: new Set(series.map(s => s.name)).size, chapters: series.length,
		alternatives: series.filter(s => s.alternativeOf).length,
		localContents: series.filter(s => s.chapters).length,
		steps: series.filter(s => !s.alternativeOf && s.next).length });
});

test("every series has a working table of contents with the right members", async () => {
	const mdx = createRequire(require.resolve("@astrojs/mdx"));
	const { createProcessor } = mdx("@mdx-js/mdx");
	const checked = new Map();
	for (const [slug, { series }] of guides) {
		if (!series) continue;
		const current = series.alternativeOf ?? slug;
		if (series.chapters) {
			const slugs = series.chapters.map(c => c.href.slice(7));
			assert.ok(slugs.includes(current) && slugs.length >= 2, slug);
			assert.equal(new Set(slugs).size, slugs.length);
			for (const id of slugs) assert.equal(guides.get(id)?.series?.name, series.name, id);
			continue;
		}
		if (series.contents === "/forgotten-realms/1#lost-lore") {
			assert.ok(lostLore(posts).some(issue => issue.slug === current));
			assert.match(read("../src/pages/[category]/[page].astro"), /id="lost-lore"/);
			continue;
		}
		const [path, anchor] = series.contents.split("#");
		const body = bodies.get(path.slice(7));
		assert.ok(body && path !== "/posts/" + slug, path);
		assert.ok(body.toLowerCase().includes("/posts/" + current), slug + " missing in " + path);
		if (anchor && !checked.has(path)) {
			const ids = new Set();
			function walk(n) {
				if (/^h[1-6]$/.test(n.tagName)) ids.add(n.properties.id);
				for (const child of n.children ?? []) walk(child);
			}
			const processor = createProcessor({ remarkPlugins: [mdx("remark-gfm").default],
				rehypePlugins: [require("rehype-slug").default, () => walk] });
			await processor.run(processor.parse(body));
			checked.set(path, ids);
		}
		if (anchor) assert.ok(checked.get(path).has(anchor), series.contents);
	}
});

test("curated chapters, alternative editions and long lists retain their order", () => {
	for (const def of readingSeries) {
		if (def.labels) assert.equal(def.labels.length, def.chapters.length);
		for (const slug of def.chapters) assert.equal(guides.get(slug)?.series?.name, def.name, slug);
	}
	for (const [slug, main] of Object.entries(alternativeChapters)) {
		assert.deepEqual(guides.get(slug)?.series, { ...guides.get(main)?.series, alternativeOf: main }, slug);
	}
	const series = slug => guides.get("translations/" + slug).series;
	assert.equal(series("alexandrian-small-hexcrawls").current, "Выпуск № 24");
	assert.equal(series("tribality-dark-sun-psionics").current, "Часть 4");
	assert.equal(series("alexandrian-dragon-heist-remix-part-2-gralhund-villa").next.label, "Часть 7");
	assert.equal(series("alexandrian-hexcrawl-5e-design-1").next.href,
		"/posts/translations/alexandrian-hexcrwal-5e-design-2-choice-of-hexes");
	assert.equal(series("batintheattic-fantasy-sandbox-in-detail-part-ix").next.label, "Часть 10");
	assert.ok([...guides.values()].filter(g => g.series?.name === "Толус. В тени Шпиля").length >= 181);
});

test("missing chapters and hubs are omitted without dead ends or renumbering", () => {
	const { chapters } = readingSeries.find(s => s.name === "История блока параметров");
	const visible = [chapters[0], chapters[2]].map(entry);
	const map = createReadingGuides(visible, {});
	assert.equal(map.get(chapters[0]).series.next.label, "Часть 3");
	assert.equal(map.get(chapters[2]).series.previous.href, "/posts/" + chapters[0]);
	assert.equal(map.get(chapters[0]).series.chapters.length, 2);
});

test("Astro renders accessible navigation and real links for every article", async () => {
	const { transform } = astro("@astrojs/compiler");
	const ts = astro("typescript");
	const { experimental_AstroContainer } = await import("astro/container");
	const container = await experimental_AstroContainer.create();
	const { code, diagnostics } = await transform(read("../src/components/SeriesNavigation.astro"), {
		filename: "SeriesNavigation.astro", internalURL: import.meta.resolve("astro/compiler-runtime"),
		resolvePath: async specifier => specifier
	});
	assert.deepEqual(diagnostics, []);
	// The test imports a data URL outside Vite, so resolve the component's runtime alias here.
	const helper = new URL("../src/utils/pageHref.ts", import.meta.url).href;
	const js = ts.transpileModule(code.replaceAll("~utils/pageHref", helper), {
		compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext }
	}).outputText;
	const component = (await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"))).default;
	for (const { slug } of posts) {
		const guide = guides.get(slug);
		const html = await container.renderToString(component, { props: { guide, slug } });
		const { series } = guide;
		const urls = Array.from(html.matchAll(/href="([^"]+)"/g), m => m[1].replace(/&(?:amp|#38);/g, "&"));
		assert.ok(!urls.includes("/posts/" + slug + "/"), slug);
		for (const url of urls) assert.ok(url.split("#")[0].endsWith("/"), url);
		for (const { href } of guide.collections) assert.ok(urls.includes(pageHref(href)), slug + " → " + href);
		assert.equal(html.includes("Оглавление"), !!series, slug);
		if (series?.contents) assert.ok(urls.includes(pageHref(series.contents)), slug);
		if (series?.chapters) assert.ok(html.includes("<details") && html.includes('aria-current="step"'), slug);
		for (const [rel, link] of [["prev", series?.previous], ["next", series?.next]]) {
			assert.equal(html.includes('rel="' + rel + '"'), !!link, slug);
			if (link) assert.ok(urls.includes(pageHref(link.href)), slug);
		}
	}
});
