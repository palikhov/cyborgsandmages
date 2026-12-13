// Keep existing URLs accessible. Remove an entry when its article gets a body.
const placeholders = new Set([
	"cored20rpg/combat-maneuvers",
	"cored20rpg/combat-techniques",
	"cored20rpg/gm-screen",
	"cored20rpg/tactical-maneuvers",
	"cored20rpg/weapon-maneuvers",
	"cored20rpg/weapon-techniques"
]);

export function isPlaceholder(slug: string) {
	return placeholders.has(slug);
}

export function isIndexablePath(pathname: string) {
	const path = pathname.replace(/\/$/, "");
	if (path === "/search") return false;
	return !path.startsWith("/posts/") || !isPlaceholder(path.slice("/posts/".length));
}
