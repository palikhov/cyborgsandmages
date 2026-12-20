import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPublicPosts } from "~utils/publicPosts";
import { plainText, type SearchDocument } from "./search";

// Local development has no prerendered HTML for Pagefind to index.

export async function GET() {
	const posts = await getPublicPosts();
	const encoder = new TextEncoder();
	let index = 0;

	// Read one source at a time without bundling the complete archive in Vite.
	const body = new ReadableStream<Uint8Array>({
		async pull(controller) {
			if (index === posts.length) {
				controller.enqueue(encoder.encode(index === 0 ? "[]" : "]"));
				controller.close();
				return;
			}

			const post = posts[index];
			const source = await readFile(join("src/content/posts", post.id), "utf8");
			const document: SearchDocument = {
				title: post.data.title,
				url: `/posts/${post.slug}/`,
				description: post.data.description,
				category: post.id.split("/")[0],
				tags: post.data.tags,
				text: plainText(source)
			};
			controller.enqueue(encoder.encode((index === 0 ? "[" : ",") + JSON.stringify(document)));
			index++;
		}
	});
	return new Response(body, {
		headers: { "Content-Type": "application/json; charset=utf-8" }
	});
}
