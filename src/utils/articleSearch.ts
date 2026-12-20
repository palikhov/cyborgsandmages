export interface Match {
	data(): Promise<{ url: string; meta: { title: string }; excerpt: string }>;
}

interface Pagefind {
	search(query: string, options?: { filters: { category: string } }): Promise<{ results: Match[] }>;
}

let pagefind: Promise<Pagefind> | undefined;
const bundle = "/pagefind/pagefind.js";

export async function searchArticles(query: string, category: string): Promise<Match[]> {
	if (import.meta.env.DEV) {
		const { searchLocal } = await import("../dev/search");
		return searchLocal(query, category);
	}
	pagefind ??= import(/* @vite-ignore */ bundle).catch(error => {
		pagefind = undefined;
		throw error;
	});
	const api = await pagefind;
	const options = category ? { filters: { category } } : undefined;
	return (await api.search(query, options)).results;
}

// Pagefind encodes the text and surrounds matching terms with <mark>.
// Only recreate those marks. Never insert an article's markup into the page.
export function renderExcerpt(target: HTMLElement, value: string) {
	const decoder = document.createElement("textarea");
	for (const [index, part] of value.split(/<\/?mark>/g).entries()) {
		decoder.innerHTML = part.replaceAll("<", "&lt;");
		if (index % 2) {
			const mark = document.createElement("mark");
			mark.textContent = decoder.value;
			target.append(mark);
		} else target.append(decoder.value);
	}
}
