// node --experimental-strip-types --test scripts/random-articles.test.mjs
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import * as catalog from "../src/utils/randomArticles.ts";

const astro = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const { transformSync } = astro("esbuild");
const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const articles = Array.from({ length: 2 * catalog.partCount + 1 }, (_, n) => ({
	slug: `test/${n}`, title: `Title ${n}`, description: "Text", author: "Author",
	cover: `/_astro/${n}.webp`, isPlaceholderCover: false, href: `/posts/test/${n}/`
}));
const parts = catalog.splitPreviews(articles);

test("every preview is reachable, including the uneven last row", async () => {
	assert.equal(parts.length, catalog.partCount);
	for (const [index, post] of articles.entries()) {
		const draw = () => (index + 0.5) / articles.length;
		const load = async i => parts[i];
		assert.equal(await catalog.pickPreview(articles.length, null, load, draw), post);
		assert.notEqual(await catalog.pickPreview(articles.length, post.slug, load, draw), post);
	}
	assert.equal(await catalog.pickPreview(0, null, () => assert.fail()), null);
	assert.equal(await catalog.pickPreview(1, articles[0].slug, async () => parts[0]), articles[0]);
});

// Execute the production handler with only its declared JSON files available.
function run(source, globals = {}, random = Math.random) {
	const { code } = transformSync(source, {
		loader: "ts", format: "cjs", target: "node22", define: { "import.meta.env.DEV": "false" }
	});
	assert.doesNotMatch(code, /utils\/previewCatalog|astro:content|publicPosts|astro:assets/);
	const module = { exports: {} };
	runInNewContext(code, {
		module, Response, AbortSignal, URL,
		window: { setTimeout, clearTimeout, addEventListener() {}, removeEventListener() {} },
		...globals,
		require(name) {
			if (name === "../utils/randomArticles") return {
				...catalog,
				pickPreview: (total, current, load) => catalog.pickPreview(total, current, load, random)
			};
			if (name === "node:fs/promises") return { readFile: async path => {
				const match = path.match(/^dist\/client\/random-articles\/(\d+)\.json$/);
				assert.ok(match);
				return JSON.stringify(parts[Number(match[1])]);
			} };
			assert.fail(name);
		}
	});
	return module.exports;
}

test("the old address still redirects and supports uncached JSON previews", async () => {
	const { GET } = run(read("../src/pages/random-article.ts"));
	const url = new URL("https://example.org/random-article");
	const response = await GET({ url });
	assert.equal(response.status, 302);
	assert.equal(response.headers.get("cache-control"), "no-store");
	const post = articles.find(p => p.href === response.headers.get("location"));
	assert.ok(post);
	url.searchParams.set("current", post.slug);
	url.searchParams.set("preview", "1");
	const preview = await GET({ url });
	assert.equal(preview.status, 200);
	assert.equal(preview.headers.get("cache-control"), "no-store");
	const next = await preview.json();
	assert.notEqual(next.slug, post.slug);
	assert.deepEqual(next, articles.find(a => a.slug === next.slug));
});

test("homepage card initializes again after navigation and keeps its link on network failure", async () => {
	const source = read("../src/components/RandomArticle.astro").split("<script>")[1].split("</script>")[0];
	let init, click, card, elements, offline = false, index = 0;
	run(source, {
		document: {
			addEventListener(event, fn) { assert.equal(event, "astro:page-load"); init = fn; },
			querySelector: () => card
		},
		fetch: async path => {
			if (offline) throw Error("offline");
			assert.match(path, /^\/random-articles\/\d+\.json$/);
			return Response.json(parts[Number(path.split("/").pop().split(".")[0])]);
		}
	}, () => (++index + 0.5) / articles.length);
	for (let visit = 0; visit < 2; visit++) {
		elements = {
			"img": { dataset: {}, removeAttribute() {} },
			"[data-title]": {}, "[data-description]": {}, "[data-author]": {},
			"[data-error]": {}, "[data-read]": {},
			"[data-reroll]": { hidden: true, addEventListener(_, fn) { click = fn; } }
		};
		card = { isConnected: true, dataset: { total: String(articles.length), randomArticle: "test/0" }, querySelector: key => elements[key] };
		init();
		await new Promise(resolve => setImmediate(resolve));
		const first = elements["[data-read]"].href;
		assert.ok(first && first !== articles[0].href);
		click();
		await new Promise(resolve => setImmediate(resolve));
		const second = elements["[data-read]"].href;
		assert.equal(second, `/posts/${card.dataset.randomArticle}/`);
		assert.notEqual(first, second);
		offline = true;
		click();
		await new Promise(resolve => setImmediate(resolve));
		assert.equal(elements["[data-read]"].href, second);
		assert.ok(elements["[data-error]"].textContent);
		assert.equal(elements["[data-reroll]"].disabled, false);
		offline = false;
	}
});

test("random card waits for proximity, reuses one part and cancels pending draws on click or swap", async () => {
	const source = read("../src/components/RandomArticle.astro").split("<script>")[1].split("</script>")[0];
	const events = {}, requests = [];
	let notify, click, disconnected, index = 1;
	const button = { hidden: true, addEventListener(_, fn) { click = fn; } };
	const link = {};
	const cover = { dataset: {}, src: "original", removeAttribute(key) { delete this[key]; } };
	const elements = { "img": cover, "[data-reroll]": button, "[data-read]": link };
	const card = {
		isConnected: true, dataset: { total: String(articles.length), randomArticle: "test/0" },
		querySelector: key => elements[key] ?? {}, getBoundingClientRect: () => ({ top: 3200 })
	};
	const flush = () => new Promise(resolve => setImmediate(resolve));
	run(source, {
		innerHeight: 844,
		document: {
			addEventListener(event, fn) { events[event] = fn; },
			querySelector: () => card
		},
		IntersectionObserver: class {
			constructor(fn) { notify = isIntersecting => fn([{ isIntersecting }]); }
			observe(target) { assert.equal(target, card); disconnected = false; }
			disconnect() { disconnected = true; }
		},
		fetch: async path => {
			requests.push(path);
			return Response.json(parts[Number(path.match(/(\d+)\.json$/)[1])]);
		}
	}, () => (index + 0.5) / articles.length);
	const init = events["astro:page-load"];
	init();
	notify(false);
	assert.equal(cover.src, "original");
	assert.match(cover.srcset, /^data:image/);
	assert.equal(button.hidden, false);
	assert.equal(requests.length, 0);
	events["astro:before-swap"]();
	assert.equal(disconnected, true);
	notify(true);
	assert.equal(requests.length, 0);

	button.hidden = true;
	init();
	notify(true);
	await flush();
	assert.equal(disconnected, true);
	assert.equal(link.href, articles[1].href);
	assert.equal(cover.srcset, undefined);
	assert.equal(cover.src, articles[1].cover);
	index += catalog.partCount;
	click();
	await flush();
	assert.equal(link.href, articles[index].href);
	assert.deepEqual(requests, [catalog.previewPath(1)]);

	button.hidden = true;
	init();
	index = 1;
	click();
	await flush();
	assert.equal(disconnected, true);
	index = 2;
	notify(true);
	await flush();
	assert.equal(link.href, articles[1].href);
	assert.deepEqual(requests, [catalog.previewPath(1), catalog.previewPath(1)]);
});
