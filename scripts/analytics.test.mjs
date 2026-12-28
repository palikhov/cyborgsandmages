// node --test scripts/analytics.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const component = read("../src/components/Analytics.astro");
const source = component.match(/<script is:inline data-insights=[^>]+>([\s\S]+?)<\/script>/)[1];

test("Contabo records Google pageviews without queuing Vercel events", () => {
	const window = {};
	const document = Object.assign(new EventTarget(), { currentScript: { dataset: { insights: "off" } } });
	const location = new URL("https://site.test/");
	runInNewContext(source, { window, document, location });
	location.pathname = "/search/";
	document.dispatchEvent(new Event("astro:after-swap"));
	assert.equal(window.va, undefined);
	assert.equal(window.vaq, undefined);
	assert.equal(window.dataLayer.filter(([, name]) => name === "page_view").length, 2);
});

test("only the shared head loads the counters and automatic pageviews are disabled", () => {
	const layout = read("../src/layouts/BaseLayout.astro");
	assert.match(layout, /<BaseHead[\s\S]*<Analytics \/>[\s\S]*<ViewTransitions/);
	assert.doesNotMatch(read("../astro.config.js"), /webAnalytics\s*:/);
	assert.doesNotMatch(read("../src/components/Header.astro"), /gtag|googletagmanager/);
	assert.match(component, /data-disable-auto-track="true" src=\{insights\}/);
	assert.equal(component.match(/googletagmanager\.com\/gtag\/js/g)?.length, 1);
});

for (const delayed of [false, true]) {
	test(`one view per committed path with ${delayed ? "queued" : "ready"} Vercel analytics`, () => {
		const document = Object.assign(new EventTarget(), { title: "Start", referrer: "https://example.org/" });
		document.currentScript = { dataset: { insights: "on" } };
		const location = new URL("https://site.test/?utm_source=test#intro");
		const views = [];
		let beforeSend;
		const va = (op, arg) => {
			if (op === "beforeSend") beforeSend = arg;
			if (op === "pageview") {
				assert.ok(arg);
				views.push(beforeSend({ type: "pageview", url: location.href }).url);
			}
		};
		const window = delayed ? {} : { va };
		const init = () => runInNewContext(source, { window, document, location });
		const emit = name => document.dispatchEvent(new Event(name));
		const expected = [];
		function record() {
			expected.push({ url: location.href, title: document.title });
		}
		function swap(path, title) {
			location.href = new URL(path, location);
			document.title = title;
			record();
			emit("astro:after-swap");
			emit("astro:page-load");
		}

		record();
		init();
		init();
		emit("astro:page-load");
		emit("astro:before-preparation"); // cancelled
		swap("/articles/1", "List");
		swap("/articles/2", "List");
		swap("/search/", "Search");
		location.search = "?q=test";
		location.hash = "results";
		emit("astro:after-swap");
		swap("/resources", "Resources");
		swap("/search/?q=test", "Search");
		swap("/resources", "Resources");

		if (delayed) {
			window.va = va;
			for (const args of window.vaq) va(...args);
		}
		swap("/", "Start");
		assert.deepEqual(views, expected.map(item => item.url));
		const custom = { type: "event", url: "https://site.test/", payload: { name: "custom" } };
		assert.equal(beforeSend(custom), custom);

		const commands = Array.from(window.dataLayer);
		const config = commands.filter(([op]) => op === "config");
		assert.equal(config.length, 1);
		assert.equal(config[0][2].send_page_view, false);
		const ga = commands.filter(([op, name]) => op === "event" && name === "page_view");
		assert.equal(ga.length, expected.length);
		for (const [i, [, , event]] of ga.entries()) {
			assert.equal(event.page_location, expected[i].url.split("#")[0]);
			assert.equal(event.page_title, expected[i].title);
			assert.equal(event.page_referrer, i ? expected[i - 1].url.split("#")[0] : document.referrer);
		}
	});
}
