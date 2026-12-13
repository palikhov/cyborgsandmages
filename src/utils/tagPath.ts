// Astro decodes paths before matching [tag]. Keep separators escaped even after decoding.
export function tagSegment(tag: string) {
	return tag.replace(/[~\/\\%?#]/g, (char) => "~" + char.charCodeAt(0).toString(16));
}

export function tagPath(tag: string) {
	return "/tags/" + encodeURIComponent(tagSegment(tag));
}
