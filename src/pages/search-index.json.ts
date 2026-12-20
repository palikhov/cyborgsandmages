import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getPublicPosts } from "~utils/publicPosts";
import { plainText, type SearchDocument } from "../utils/search";

export const prerender = true;

export async function GET() {
	const posts = await getPublicPosts();
	const encoder = new TextEncoder();
	let index = 0;

	// MDX entries may lack a body. Read one source at a time during prerendering
	// so Vite doesn't bundle a second copy of every article as a raw module.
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
