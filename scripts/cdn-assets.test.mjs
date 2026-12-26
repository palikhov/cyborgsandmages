// Run from the repository root with node --test scripts/cdn-assets.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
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

test("only bare missing illustrations are omitted, without losing linked images or alt text", async t => {
	const transform = articleImages().rehype();
	const warning = t.mock.method(console, "warn", () => {});
	const missing = "/images/nonexistent-archive-test.jpg";
	async function render(properties, linked = false) {
		const img = { type: "element", tagName: "img", properties: { src: missing, alt: "", ...properties } };
		const container = { type: "element", tagName: linked ? "a" : "p", children: [img] };
		await transform({ type: "root", children: [container] });
		return container.children[0]?.properties;
	}
	assert.equal(await render({}), undefined);
	assert.equal(warning.mock.callCount(), 1);
	assert.ok(warning.mock.calls[0].arguments[0].includes(missing));
	assert.equal((await render({ alt: "Map" })).alt, "Map");
	assert.equal((await render({ title: "Map" })).title, "Map");
	assert.equal((await render({}, true)).src, missing);
	assert.equal((await render({ src: "/images/archery-distance-and-kiting-7.png" })).loading, "lazy");
	assert.equal(warning.mock.callCount(), 1);
});

test("originals are versioned by bytes and only a matching lightweight cover is shared", async t => {
	const cwd = process.cwd();
	const dir = await mkdtemp(join(tmpdir(), "article-images-"));
	t.after(async () => {
		process.chdir(cwd);
		await rm(dir, { recursive: true, force: true });
	});
	process.chdir(dir);
	await mkdir("public/images", { recursive: true });
	await mkdir("src/assets/covers", { recursive: true });
	const cover = "src/assets/covers/test.png";
	const src = "/images/test.png";
	const png = background => sharp({ create: { width: 120, height: 80, channels: 3, background } }).png().toBuffer();
	const bytes = await png("red");
	await writeFile(cover, bytes);
	const plugin = articleImages();
	async function render(image, extra = {}) {
		await writeFile("public" + src, image);
		await plugin.integration.hooks["astro:build:start"]({ logger: { info() {} } });
		const properties = { src, alt: "Map", ...extra };
		const frontmatter = { cover: "~assets/covers/test.png" };
		await plugin.rehype()({ children: [{ tagName: "img", properties }] }, { data: { astro: { frontmatter } } });
		return { ...properties, shared: frontmatter.sharedCover };
	}
	const first = await render(bytes);
	assert.equal(first.src, src);
	assert.equal(first.alt, "Map");
	assert.equal(first.loading, "lazy");
	assert.match(first.srcSet, /^\/images\/test\.png\?img=[a-f0-9]{32}$/);
	assert.equal(first.shared, first.srcSet);
	assert.deepEqual(await render(bytes), first);
	const changed = await render(await png("blue"));
	assert.notEqual(changed.srcSet, first.srcSet);
	assert.equal(changed.shared, undefined);
	const custom = await render(bytes, { srcSet: "/custom.png 2x" });
	assert.equal(custom.srcSet, "/custom.png 2x");
	assert.equal(custom.shared, undefined);
	const large = await sharp(bytes).png({ compressionLevel: 0 }).toBuffer();
	await writeFile(cover, large);
	assert.equal((await render(large)).shared, undefined);

	const gif = await sharp(bytes).gif().toBuffer();
	await writeFile("public/images/original.gif", gif);
	await writeFile("public/images/duplicate.gif", gif);
	await plugin.integration.hooks["astro:build:start"]({ logger: { info() {} } });
	const children = ["original", "duplicate"].map(name => ({
		tagName: "img", properties: { src: "/images/" + name + ".gif", alt: name }
	}));
	await plugin.rehype()({ children });
	assert.match(children[0].properties.srcSet, /^\/images\/original\.gif\?img=[a-f0-9]{32}$/);
	assert.equal(children[1].properties.srcSet, children[0].properties.srcSet);
	assert.equal(children[1].properties.src, "/images/duplicate.gif");
	assert.equal(children[1].properties.alt, "duplicate");
});
