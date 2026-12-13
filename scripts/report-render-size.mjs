import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

// Measure the adapter's output, without following pnpm symlinks or modifying it.
export async function reportRenderSize(logger, partCount, root = ".vercel/output/functions/_render.func") {
	const mb = bytes => (bytes / 1024 ** 2).toFixed(2);
	let bytes = 0, sources = 0, sharp = 0, parts = 0;
	async function visit(dir) {
		for (const file of await readdir(join(root, dir), { withFileTypes: true })) {
			const path = dir + file.name;
			if (file.isDirectory()) await visit(path + "/");
			if (!file.isFile()) continue;
			const { size } = await stat(join(root, path));
			bytes += size;
			if (path.startsWith("src/content/posts/")) sources += size;
			if (/node_modules\/(?:\.pnpm\/)?(?:@img[+/])?sharp(?:@|-|\/)/.test(path)) sharp += size;
			if (/^dist\/client\/random-articles\/\d+\.json$/.test(path)) parts++;
		}
	}
	try {
		await visit("");
	} catch (error) {
		logger.warn(`Could not measure _render: ${error.message}`);
		return;
	}
	const report = `_render: ${mb(bytes)} MiB, posts: ${mb(sources)} MiB, Sharp: ${mb(sharp)} MiB, previews: ${parts}/${partCount}`;
	if (sources || sharp || parts !== partCount || bytes >= 100 * 1024 ** 2) logger.warn(report);
	else logger.info(report);
}
