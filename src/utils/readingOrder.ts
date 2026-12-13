// The order is editorial. The first and seventh chapters have non-numeric or irregular slugs.
const hexcrawl = "articles/index-hexcrawl";
const cycles = [
	{
		name: "Игровые структуры",
		index: "translations/alexandrian-index",
		anchor: "цикл-игровые-структуры",
		chapters: [
			"alexandrian-game-structures",
			"alexandrian-game-structures-part-2-game-structure-basics",
			"alexandrian-game-structures-part-3-dungeoncrawl",
			"alexandrian-game-structures-part-4-combat",
			"alexandrian-game-structures-part-5-mysteries",
			"alexandrian-game-structures-part-6-hexcrawls",
			"alexandrian-game-structures-7",
			"alexandrian-game-structures-part-8-importance-of-clean-structures",
			"alexandrian-game-structures-part-9-archaic-game-structures",
			"alexandrian-game-structures-part-10-incomplete-game-structures",
			"alexandrian-game-structures-part-11-complete-game-structures",
			"alexandrian-game-structures-part-12-using-scenario-structures",
			"alexandrian-game-structures-part-13-custom-structures",
			"alexandrian-game-structures-part-14-between-the-stars",
			"alexandrian-game-structures-part-15-generic-scenario-structures",
			"alexandrian-game-structures-part-16-known-and-unknown"
		]
	},
	{
		name: "Гекскраул в D&D 5e",
		index: hexcrawl,
		anchor: "гекскраул-в-dd-5e",
		chapters: [
			"alexandrian-hexcrawl-5e-1",
			"alexandrian-hexcrawl-5e-2",
			"alexandrian-hexcrawl-5e-3-watch-actions",
			"alexandrian-hexcrawl-5e-4-navigation",
			"alexandrian-hexcrawl-5e-5-encounters",
			"alexandrian-hexcrawl-5e-6-watch",
			"alexandrian-hexcrawl-5e-7-hexploration"
		]
	},
	{
		name: "Гекскраул в D&D 3.x",
		index: hexcrawl,
		anchor: "классический-цикл-александера-для-dd-3x",
		chapters: Array.from({ length: 12 }, (_, i) => "alexandrian-hexcrawl-" + (i + 1))
	},
	{
		name: "Чек-лист гекскраула",
		index: hexcrawl,
		anchor: "инструменты-мастера",
		chapters: ["prismaticwasteland-hexcrawl-checklist-part-one", "prismaticwasteland-hexcrawl-checklist-part-two"]
	}
];

export function readingOrder(slug: string) {
	if (!slug.startsWith("translations/")) return;
	const id = slug.slice("translations/".length);
	for (const { name, index, anchor, chapters } of cycles) {
		const i = chapters.indexOf(id);
		if (i < 0) continue;
		const link = (n: number) => chapters[n] ? "/posts/translations/" + chapters[n] : undefined;
		return {
			name,
			number: i + 1,
			total: chapters.length,
			contents: "/posts/" + index + "#" + anchor,
			first: i > 1 ? link(0) : undefined,
			previous: link(i - 1),
			next: link(i + 1)
		};
	}
}
