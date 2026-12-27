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

export const legacyTags = {
	"Forgotten Realms": "Забытые Королевства",
	Cormyr: "Кормир",
	Waterdeep: "Глубоководье",
	Basheer: "Basheer Ghouse",
	Переводы: "Перевод",
	"D&D 5e 2024": "D&D 2024"
};

const redirectPaths = new Set(Object.keys(legacyTags).map(tag => "/tags/" + encodeURI(tag)));

export function isIndexablePath(pathname: string) {
	const path = pathname.replace(/\/$/, "");
	if (path === "/404" || path === "/404.html") return false;
	if (path === "/search" || path === "/seven-hexes" || redirectPaths.has(path)) return false;
	return !path.startsWith("/posts/") || !isPlaceholder(path.slice("/posts/".length));
}
