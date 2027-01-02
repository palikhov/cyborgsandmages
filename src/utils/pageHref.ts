import { archiveRedirects } from "./indexing.ts";
import { tagPath } from "./tagPath.ts";

const tagAliases = new Map(Object.entries(archiveRedirects));
// Some old URLs contain a literal HTML entity in the tag name.
tagAliases.set("D&amp;D 5e 2024", "D&D 2024");
tagAliases.set("D&amp;D Adventurers League", "D&D Adventurers League");

// Directory pages are served with and without a final slash. Match the
// canonical URL and sitemap without changing files, API routes or fragments.
export function pageHref(href: string, singlePages?: ReadonlySet<string>) {
	const end = href.search(/[?#]/);
	const path = end < 0 ? href : href.slice(0, end);
	const local = path.replace(/^https:\/\/cyborgsandmages\.com\//, "/");
	const tag = local.match(/^\/tags\/([^/]+)\/?$/);
	if (tag) {
		try {
			const target = tagAliases.get(decodeURIComponent(tag[1]));
			if (target) return path.slice(0, -local.length) + tagPath(target) + href.slice(path.length);
		} catch {
			return href;
		}
	}
	// Link straight to the archive. /cored20rpg/ is a separate landing page.
	if (/^\/(articles|translations|core-d20|forgotten-realms|eberron|sage-advice|srd)\/?$/.test(local)) {
		return path.replace(/\/$/, "") + "/1/" + href.slice(path.length);
	}
	if (path.endsWith("/")) return href;
	if (
		!/^\/posts\/[\w-]+\/[\p{L}\p{N}_%-]+$/u.test(local) &&
		!/^\/(articles|translations|forgotten-realms|eberron|core-d20|cored20rpg|srd|sage-advice|marwang)\/[1-9]\d*$/.test(local) &&
		!/^\/tags\/[^/]+$/.test(local) &&
		!/^\/(tags|resources|cored20rpg|seven-hexes|undermountain-rooms|search)$/.test(local) &&
		!singlePages?.has(local)
	) return href;
	return path + "/" + href.slice(path.length);
}
