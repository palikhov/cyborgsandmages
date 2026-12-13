import type { APIRoute } from "astro";
import { readFile } from "node:fs/promises";
import { pickPreview, type PreviewPart } from "../utils/randomArticles";

export const prerender = false;

async function loadPart(part: number): Promise<PreviewPart> {
	return JSON.parse(await readFile(`dist/client/random-articles/${part}.json`, "utf8"));
}

export const GET: APIRoute = async ({ url }) => {
	// Vite removes this development-only import from the production function.
	const local = import.meta.env.DEV ? await (await import("../utils/previewCatalog")).previewCatalog() : null;
	const first = local?.[0] ?? (await loadPart(0));
	const post = await pickPreview(
		first.total,
		url.searchParams.get("current"),
		async (part) => local?.[part] ?? (part === 0 ? first : loadPart(part))
	);

	if (url.searchParams.get("preview") === "1") {
		const headers = { "Cache-Control": "no-store" };
		if (!post) return new Response(null, { status: 404, headers });
		return Response.json(post, { headers });
	}

	return new Response(null, {
		status: 302,
		headers: {
			Location: post ? new URL(post.href, url).pathname : "/articles/1",
			"Cache-Control": "no-store"
		}
	});
};
