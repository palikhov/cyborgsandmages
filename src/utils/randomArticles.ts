// Keep the browser download small. The adapter also includes these same files
// for the legacy redirect and preview API, without importing astro:content.
export const partCount = 64;
export const previewPath = (part: number) => `/random-articles/${part}.json`;

export interface ArticlePreview {
	slug: string;
	title: string;
	author: string;
	description: string;
	cover: string;
	isPlaceholderCover: boolean;
	href: string;
}

export interface PreviewPart {
	total: number;
	articles: ArticlePreview[];
}

export function splitPreviews(articles: ArticlePreview[]): PreviewPart[] {
	const parts = Array.from({ length: partCount }, (): PreviewPart => ({ total: articles.length, articles: [] }));
	articles.forEach((article, index) => parts[index % partCount].articles.push(article));
	return parts;
}

export async function pickPreview(
	total: number,
	current: string | null,
	load: (part: number) => Promise<PreviewPart>,
	random = Math.random
) {
	if (!total) return null;
	const at = async (index: number) => {
		const part = await load(index % partCount);
		const article = part.articles[Math.floor(index / partCount)];
		if (!article) throw new Error("Article preview unavailable");
		return article;
	};
	const index = Math.floor(random() * total);
	const article = await at(index);
	if (total === 1 || article.slug !== current) return article;
	// Uniform second draw excluding just the current index, even in the last partial row.
	const other = Math.floor(random() * (total - 1));
	return at(other >= index ? other + 1 : other);
}
