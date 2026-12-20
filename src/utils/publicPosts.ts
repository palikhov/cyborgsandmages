import { isPlaceholder } from "./indexing";
import { getCollection, type CollectionEntry } from "astro:content";

export function isPublicPost({ data }: CollectionEntry<"posts">, now: Date) {
	return !data.draft && data.date <= now;
}

type Post = CollectionEntry<"posts">;

function groupBy(posts: Post[], keys: (post: Post) => Iterable<string>) {
	const groups = new Map<string, Post[]>();
	for (const post of posts) {
		for (const key of keys(post)) {
			const group = groups.get(key);
			if (group) group.push(post);
			else groups.set(key, [post]);
		}
	}
	return groups;
}

async function collectPosts(now: Date) {
	const routable = await getCollection("posts", (post) => isPublicPost(post, now));
	const listed = routable.filter((post) => !isPlaceholder(post.slug));
	const recent = [...listed].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
	const byTag = groupBy(recent, post => new Set(post.data.tags));
	return {
		routable, listed, recent, latest: recent.slice(0, 6), byTag,
		byCategory: groupBy(recent, post => [post.id.split("/")[0]]),
		tagCounts: new Map([...byTag].map(([tag, entries]) => [tag, entries.length]))
	};
}

// Cache only during static generation. Explicit dates and dev requests always get fresh content.
let catalog: ReturnType<typeof collectPosts> | undefined;
export function getPostCatalog(now?: Date) {
	if (import.meta.env.DEV || now) return collectPosts(now ?? new Date());
	return catalog ??= collectPosts(new Date());
}

export async function getRoutablePosts(now?: Date) {
	return (await getPostCatalog(now)).routable;
}

export async function getPublicPosts(now?: Date) {
	return (await getPostCatalog(now)).listed;
}
