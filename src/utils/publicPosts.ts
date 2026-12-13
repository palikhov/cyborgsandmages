import { isPlaceholder } from "./indexing";
import { getCollection, type CollectionEntry } from "astro:content";

export function isPublicPost({ data }: CollectionEntry<"posts">, now: Date) {
	return !data.draft && data.date <= now;
}

export function getRoutablePosts(now = new Date()) {
	return getCollection("posts", (post) => isPublicPost(post, now));
}

export async function getPublicPosts(now = new Date()) {
	return (await getRoutablePosts(now)).filter((post) => !isPlaceholder(post.slug));
}
