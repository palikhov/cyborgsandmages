// Astro decodes paths before matching [tag]. Keep separators escaped even after decoding.
export function tagSegment(tag: string) {
	return tag.replace(/[~\/\\%?#]/g, (char) => "~" + char.charCodeAt(0).toString(16));
}

export function tagPath(tag: string) {
	// tagSegment already escapes path separators. Match Astro's URLs for D&D, commas and spaces.
	return "/tags/" + encodeURI(tagSegment(tag)) + "/";
}
