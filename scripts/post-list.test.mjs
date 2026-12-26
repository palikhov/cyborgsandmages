// node --test scripts/post-list.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";

const component = readFileSync(new URL("../src/components/PostList.astro", import.meta.url), "utf8");
const script = component.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];

function setup(connection = { effectiveType: "4g" }) {
	const images = Array.from({ length: 8 }, (_, i) => ({
		src: "/_astro/card-" + i + ".webp",
		dataset: {},
		hasAttribute(key) { return key in this; },
		removeAttribute(key) { delete this[key]; }
	}));
	images[3].dataset.placeholderCover = "true";
	images[4].complete = true;
	images[5].srcset = "/custom.webp 2x";
	const list = Object.assign(new EventTarget(), { querySelectorAll: () => images });
	const document = Object.assign(new EventTarget(), { querySelector: () => list });
	const observed = new Set();
	let notify;
	class IntersectionObserver {
		constructor(callback) { notify = callback; }
		observe(image) { observed.add(image); }
		unobserve(image) { observed.delete(image); }
		disconnect() { observed.clear(); }
	}
	const window = Object.assign(new EventTarget(), { IntersectionObserver, matchMedia: () => ({ matches: false }) });
	runInNewContext(script, { document, window, navigator: { connection }, IntersectionObserver });
	return { images, observed, notify, window, document };
}

test("only distant ordinary covers are deferred and the original URLs survive", () => {
	const { images, observed, notify, window } = setup();
	assert.deepEqual([...observed], [images[2], images[6], images[7]]);
	assert.equal(images[5].srcset, "/custom.webp 2x");
	assert.match(images[2].srcset, /^data:image\//);
	notify([{ target: images[2], isIntersecting: false }]);
	assert.ok(observed.has(images[2]));
	notify([{ target: images[2], isIntersecting: true }]);
	assert.equal(images[2].srcset, undefined);
	assert.equal(images[2].src, "/_astro/card-2.webp");
	window.dispatchEvent(new Event("beforeprint"));
	assert.equal(observed.size, 0);
	assert.equal(images[6].srcset, undefined);
	assert.equal(images[5].srcset, "/custom.webp 2x");
});

test("slow connections use native loading and pagination detaches the old observer", () => {
	for (const connection of [{ saveData: true }, { effectiveType: "3g" }, { effectiveType: "slow-2g" }]) {
		const { observed, images } = setup(connection);
		assert.equal(observed.size, 0);
		assert.equal(images[2].srcset, undefined);
	}
	const { document, observed } = setup();
	document.dispatchEvent(new Event("astro:before-swap"));
	assert.equal(observed.size, 0);
});
