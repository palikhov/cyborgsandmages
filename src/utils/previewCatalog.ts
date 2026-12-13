import { getImage } from "astro:assets";
import placeholder from "~assets/branding/placeholder.webp";
import { getPublicPosts } from "./publicPosts";
import { splitPreviews } from "./randomArticles";

// Build only. Reuse the exact transform already generated for PostCard.
export async function previewCatalog() {
	const posts = await getPublicPosts();
	const articles = await Promise.all(posts.map(async ({ slug, data }) => {
		const cover = await getImage({ src: data.cover ?? placeholder, height: 512, quality: "mid" });
		return {
			slug,
			title: data.title,
			author: data.author,
			description: data.description,
			cover: cover.src,
			isPlaceholderCover: !data.cover,
			href: `/posts/${slug}/`
		};
	}));
	return splitPreviews(articles);
}
