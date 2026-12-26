// Run from the repository root with node --test scripts/cdn-assets.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import sharp from "sharp";
import { articleImages } from "./article-images.mjs";

test("public assets referenced outside article bodies survive media cleanup", async () => {
	for (const [file, format] of [
		["favicon.png", "png"],
		["og.jpg", "jpeg"],
		["images/decoration/logo-small.webp", "webp"],
		["images/decoration/ua.svg", "svg"],
		["images/decoration/orb.svg", "svg"]
	]) {
		const info = await sharp("public/" + file).metadata();
		assert.equal(info.format, format, file);
	}
	assert.ok(readFileSync("public/images/decoration/ag.ico").length > 0);
	assert.match(readFileSync("public/robots.txt", "utf8"), /^Sitemap: https:\/\/cyborgsandmages\.com\/sitemap-index\.xml$/m);
});

test("only bare missing illustrations are omitted, without losing linked images or alt text", t => {
	const transform = articleImages().rehype();
	const warning = t.mock.method(console, "warn", () => {});
	const missing = "/images/nonexistent-archive-test.jpg";
	function render(properties, linked = false) {
		const img = { type: "element", tagName: "img", properties: { src: missing, alt: "", ...properties } };
		const container = { type: "element", tagName: linked ? "a" : "p", children: [img] };
		transform({ type: "root", children: [container] });
		return container.children[0]?.properties;
	}
	assert.equal(render({}), undefined);
	assert.equal(warning.mock.callCount(), 1);
	assert.ok(warning.mock.calls[0].arguments[0].includes(missing));
	assert.equal(render({ alt: "Map" }).alt, "Map");
	assert.equal(render({ title: "Map" }).title, "Map");
	assert.equal(render({}, true).src, missing);
	assert.equal(render({ src: "/images/archery-distance-and-kiting-7.png" }).loading, "lazy");
	assert.equal(warning.mock.callCount(), 1);
});
