import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { copyFile, mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

// Bump the version when changing widths or encoder settings.
const version = "v1";
const prefix = "/article-images/";
const cache = "node_modules/.astro/article-images";

async function convert(bytes, key, directory) {
	const manifest = join(directory, key + ".json");
	try {
		const result = JSON.parse(await readFile(manifest, "utf8"));
		if ((await Promise.all(result.variants.map(async v =>
			(await stat(join(directory, v.name))).size === v.bytes))).every(Boolean)) return result;
	} catch (error) {
		if (error.code !== "ENOENT" && !(error instanceof SyntaxError)) throw error;
	}

	const image = sharp(bytes);
	const meta = await image.metadata();
	if (meta.pages > 1 || !["jpeg", "png", "webp"].includes(meta.format)) return null;
	const rotated = meta.orientation >= 5;
	const width = rotated ? meta.height : meta.width;
	const height = rotated ? meta.width : meta.height;
	const variants = [];
	if (bytes.length >= 32 * 1024 && width >= 320) {
		const large = Math.min(width, 1440);
		const widths = large >= 960 ? [640, large] : [large];
		for (const w of widths) {
			if (meta.format === "webp" && w === width) continue;
			const data = await image.clone().rotate().resize({ width: w, withoutEnlargement: true })
				.webp({ quality: 82, effort: 2 }).toBuffer();
			if (data.length >= bytes.length * 0.95) continue;
			const name = key + "-" + w + ".webp";
			await writeFile(join(directory, name), data);
			variants.push({ name, width: w, bytes: data.length });
		}
	}
	const result = { width, height, variants };
	await writeFile(manifest, JSON.stringify(result));
	return result;
}

export async function prepareImages(source = "public/images", directory = cache, logger = console) {
	await mkdir(directory, { recursive: true });
	const files = (await readdir(source, { recursive: true })).filter(path => /\.(png|jpe?g|webp)$/i.test(path));
	const pending = new Map();
	const images = new Map();
	let original = 0, desktop = 0;
	async function work() {
		while (files.length) {
			const file = files.pop();
			const bytes = await readFile(join(source, file));
			const key = version + "-" + createHash("sha256").update(bytes).digest("hex").slice(0, 32);
			if (!pending.has(key)) pending.set(key, convert(bytes, key, directory).catch(error => {
				if (error.code) throw error;
				logger.warn("Using original " + file + ": " + error.message);
				return null;
			}));
			const image = await pending.get(key);
			if (!image) continue;
			images.set("/images/" + file.replaceAll("\\", "/"), image);
			original += bytes.length;
			desktop += image.variants.find(v => v.width === Math.min(1440, image.width))?.bytes ?? bytes.length;
		}
	}
	await Promise.all([work(), work()]);
	logger.info("Article images: " + JSON.stringify({ files: images.size, unique: pending.size, original, desktop }));
	return images;
}

export function articleImages() {
	let images = new Map();
	const used = new Set();
	function rehype() {
		return tree => visit(tree, false);
		function visit(node, linked) {
			if (!node.children) return;
			for (const [index, child] of node.children.entries()) {
				if (child.tagName !== "img") {
					visit(child, linked || child.tagName === "a" || child.name === "a" || child.name === "Link");
					continue;
				}
				const props = child.properties;
				const src = props.src;
				if (!src?.startsWith("/images/")) continue;
				// Some archived posts reference unavailable files. Leave the MDX intact so
				// restoring the file is enough. Never drop alt text, links or a Sharp fallback.
				if (!linked && node.tagName === "p" && node.children.length === 1 &&
					props.alt === "" && Object.keys(props).length === 2 &&
					/^\/images\/[\w.-]+\.(?:jpg|jpeg|png|webp)$/i.test(src) &&
					!images.has(src) && !existsSync(join("public", src))) {
					console.warn(`[article-images] Missing illustration: ${src}`);
					node.children = [];
					return;
				}
				props.loading ??= "lazy";
				props.decoding ??= "async";
				let image = images.get(src);
				if (!image) {
					try { image = images.get(decodeURI(src)); } catch { continue; }
				}
				if (!image || props.srcSet || props.srcset) continue;
				const { width, height, variants } = image;
				if (!props.width && !props.height) Object.assign(props, { width, height });
				if (!variants.length) continue;
				const sizes = variants.map(v => {
					used.add(v.name);
					return prefix + v.name + " " + v.width + "w";
				});
				const largest = variants.at(-1);
				if (largest.width < Math.min(1440, width)) sizes.push(src + " " + width + "w");
				else props.src = prefix + largest.name;
				props.srcSet = sizes.join(", ");
				props.sizes = "(max-width: 960px) 100vw, 896px";
				if (!linked) {
					node.children[index] = {
						type: "element", tagName: "a",
						properties: { href: src, title: "Открыть оригинал изображения" }, children: [child]
					};
				}
			}
		}
	}
	return {
		rehype,
		integration: {
			name: "article-images",
			hooks: {
				async "astro:build:start"({ logger }) {
					used.clear();
					images = await prepareImages(undefined, cache, logger);
				},
				async "astro:build:generated"({ dir, logger }) {
					const target = join(fileURLToPath(dir), "article-images");
					await mkdir(target, { recursive: true });
					const files = [...used];
					async function copy() {
						while (files.length) {
							const file = files.pop();
							await copyFile(join(cache, file), join(target, file));
						}
					}
					await Promise.all([copy(), copy(), copy(), copy()]);
					logger.info("Published " + used.size + " unique image variants");
				}
			}
		}
	};
}
