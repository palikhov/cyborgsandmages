// Directory pages are served with and without a final slash. Match the
// canonical URL and sitemap without changing files, API routes or fragments.
export function pageHref(href: string, singlePages?: ReadonlySet<string>) {
	const end = href.search(/[?#]/);
	const path = end < 0 ? href : href.slice(0, end);
	const local = path.replace(/^https:\/\/cyborgsandmages\.com\//, "/");
	// Link straight to the archive. /cored20rpg/ is a separate landing page.
	if (/^\/(articles|translations|core-d20|forgotten-realms|sage-advice|srd)\/?$/.test(local)) {
		return path.replace(/\/$/, "") + "/1/" + href.slice(path.length);
	}
	if (path.endsWith("/")) return href;
	if (
		!/^\/posts\/[\w-]+\/[\p{L}\p{N}_%-]+$/u.test(local) &&
		!/^\/(articles|translations|forgotten-realms|core-d20|cored20rpg|srd|sage-advice|marwang)\/[1-9]\d*$/.test(local) &&
		!/^\/tags\/[^/]+$/.test(local) &&
		!/^\/(tags|resources|cored20rpg|seven-hexes|undermountain-rooms|search)$/.test(local) &&
		!singlePages?.has(local)
	) return href;
	return path + "/" + href.slice(path.length);
}
