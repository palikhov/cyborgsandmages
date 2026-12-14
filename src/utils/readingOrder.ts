import { alternativeChapters, readingSeries } from "./readingSeries.ts";
import { tagPath } from "./tagPath.ts";

type Entry = { slug: string; data: { title: string; tags?: string[] } };
type Link = { href: string; label: string };
type Chapter = { slug: string; number: number; label?: string };

export type ReadingGuide = {
	series?: {
		name: string;
		current: string;
		contents: string;
		chapters?: Link[];
		alternativeOf?: string;
		first?: Link;
		previous?: Link;
		next?: Link;
	};
	collections: Link[];
};

// Only editorial selections participate. A recommendation list isn't necessarily a series.
const collections: Record<string, string> = {
	"translations/translations-index": "Все переводы",
	"articles/bestiary-tactics-index": "Тактика существ",
	"articles/docs-index": "Работа с сайтом",
	"articles/index-complete-books-adnd2": "Руководства AD&D 2e",
	"articles/index-complete-book-of-elves": "Руководство по эльфам",
	"articles/index-complete-druid-handbook": "Руководство по друидам",
	"core-d20/archetypes-index": "Архетипы Core d20",
	"core-d20/backgrounds-index": "Предыстории Core d20",
	"cored20rpg/bestiary-1": "Бестиарий Core d20",
	"cored20rpg/spells": "Заклинания Core d20",
	"translations/alexandrian-gamemastery-101": "Основы мастерства ведущего",
	"translations/alexandrian-in-the-shadow-of-the-spire": "Толус. В тени Шпиля",
	"translations/angrygm-true-game-mastery": "Настоящее мастерство ведения игры",
	"translations/angrygm-true-scenario-designery": "Настоящее сценарное мастерство",
	"translations/batintheattic-how-to-make-fantasy-sandbox": "Фэнтезийная песочница",
	"translations/alexandrian-eternal-lies-remix": "Eternal Lies",
	"translations/alexandrian-storm-kings-thunder-remix": "Гром штормового короля",
	"translations/angry-gm-true-campaign-managery": "Настоящее управление кампанией",
	"articles/index-hexcrawl": "Гекскраул",
	"articles/index-economy": "Экономика D&D",
	"articles/index-downtime": "Простой",
	"articles/index-hirelings": "Наёмники",
	"articles/index-skill-checks": "Проверки характеристик",
	"articles/index-stronghold": "Твердыни",
	"articles/index-mass-combat": "Массовые сражения",
	"articles/index-social-encounters": "Социальные столкновения",
	"articles/index-player-advice": "Советы игроку",
	"articles/index-city-campaigns": "Городские кампании",
	"articles/index-recomendations": "Подготовка приключения",
	"articles/index-dmg": "Руководства Мастера",
	"translations/angrygm-pretty-good-dungeon-series-index": "Строим подземелье",
	"translations/angrygm-index": "Злой Мастер",
	"translations/alexandrian-index": "Джастин Александер"
};

// Numbered Markdown links under these headings are the source of chapter order.
// A second link on the same line is an alternate translation, not another chapter.
const seriesNames: Record<string, string> = {
	"Цикл «Игровые структуры»": "Игровые структуры",
	"Цикл «Подземелья в стиле Жако»": "Ксандрирование подземелья",
	"Узелки сюжета": "Узловое проектирование сценариев",
	"Продвинутое узловое проектирование": "Продвинутое узловое проектирование",
	"Цикл Тайная жизнь узлов": "Тайная жизнь узлов",
	"Цикл Искусство рулингов": "Искусство рулингов",
	"Искусство темпа": "Искусство темпа",
	"Искусство ключа": "Искусство ключа",
	"Грамотная подготовка": "Грамотная подготовка",
	"Разумная подготовка": "Разумная подготовка",
	"Список «Нет» для Мастера": "Мастеру нельзя",
	"Гекскраул в D&D 5e": "Гекскраул в D&D 5e",
	"Классический цикл Александера для D&D 3.x": "Гекскраул в D&D 3.x",
	"Чек-лист гекскраула от Prismatic Wasteland": "Чек-лист гекскраула",
	"Экономическая модель пятой редакции": "Экономика D&D 5e",
	"Про солдат, наёмных и не только": "Про солдат, наёмных и не только",
	"Управление владениями — цикл Брандеса Стоддарда": "Управление владениями",
	"Нарративная структура для чайников": "Нарративная структура для чайников",
	"Строим вполне неплохое подземелье": "Строим вполне неплохое подземелье"
};

function numberedIssues(posts: Entry[], pattern: RegExp) {
	return posts.flatMap(({ slug, data }) => {
		const match = pattern.exec(slug);
		return match ? [{ slug, number: Number(match[1]), title: data.title }] : [];
	}).sort((a, b) => a.number - b.number);
}

export function lostLore(posts: Entry[]) {
	return numberedIssues(posts, /^forgotten-realms\/(?:ed-greenwood-)?lost-lore-of-the-realms-(\d+)$/);
}

// A tagged article may be relevant even when it isn't in the short introductory list.
const topics: Record<string, string> = {
	"Гекскраул": "articles/index-hexcrawl",
	"Экономика": "articles/index-economy",
	"Деньги и цены": "articles/index-economy",
	"Простой": "articles/index-downtime",
	"Управление владениями": "articles/index-stronghold",
	"Проверки и сложность": "articles/index-skill-checks",
	"Массовые сражения": "articles/index-mass-combat",
	"Социальные взаимодействия": "articles/index-social-encounters",
	"Реакции и переговоры": "articles/index-social-encounters",
	"Советы игроку": "articles/index-player-advice",
	"Город": "articles/index-city-campaigns",
	"Городское исследование": "articles/index-city-campaigns",
	"Подготовка к игре": "articles/index-recomendations",
	"Тактика монстров": "articles/bestiary-tactics-index",
	"Alexandrian": "translations/alexandrian-index",
	"Angry GM": "translations/angrygm-index"
};

const orderedIndexes = new Set([
	"translations/alexandrian-in-the-shadow-of-the-spire",
	"translations/angrygm-true-game-mastery",
	"translations/angrygm-true-scenario-designery",
	"translations/batintheattic-how-to-make-fantasy-sandbox"
]);

function postLinks(text: string) {
	return [...new Set(Array.from(text.matchAll(/\]\(<?\/posts\/([\w/-]+)/g), m => m[1].replace(/\/$/, "")))];
}

export function createReadingGuides(posts: Entry[], sources: Record<string, string>, registry = "") {
	const titles = new Map(posts.map(({ slug, data }) => [slug, data.title]));
	const guides = new Map<string, ReadingGuide>();
	function guide(slug: string) {
		if (!guides.has(slug)) guides.set(slug, { collections: [] });
		return guides.get(slug)!;
	}

	function addCollection(slug: string, index: string) {
		if (slug === index || !titles.has(index) || !titles.has(slug)) return;
		const href = "/posts/" + index;
		const links = guide(slug).collections;
		if (!links.some(link => link.href === href)) links.push({ href, label: collections[index] });
	}

	function addSeries(name: string, contents: string, members: Chapter[], issues = false, unnumbered = false) {
		const chapters = members.filter(({ slug }) => titles.has(slug));
		if (!chapters.length) return;
		const label = (c: Chapter) => c.label ?? (issues ? "Выпуск № " : "Часть ") + c.number;
		const link = (chapter?: Chapter) => chapter && ({
			label: unnumbered ? titles.get(chapter.slug)! : label(chapter),
			href: "/posts/" + chapter.slug
		});
		// Compact local table of contents for cycles without a separate index.
		const local = contents ? undefined : chapters.map(c => ({
			href: "/posts/" + c.slug, label: titles.get(c.slug)!
		}));
		chapters.forEach(({ slug }, i) => {
			guide(slug).series = {
				name, contents, chapters: local,
				current: unnumbered ? (i + 1) + " из " + chapters.length : label(chapters[i]),
				first: i > 1 ? link(chapters[0]) : undefined,
				previous: link(chapters[i - 1]),
				next: link(chapters[i + 1])
			};
		});
	}

	for (const [index, label] of Object.entries(collections)) {
		const source = sources[index];
		if (!titles.has(index) || !source) continue;
		const selection = source.replace(/\r/g, "").split(/^## Другие подборки\s*$/m)[0];
		const targets = postLinks(selection);
		for (const target of targets) {
			if (!(target in collections) && target !== "translations/translations-index") addCollection(target, index);
		}
		if (orderedIndexes.has(index)) {
			// Keep the original step numbers of the sandbox tutorial.
			const numbered = index === "translations/batintheattic-how-to-make-fantasy-sandbox";
			const steps = targets.filter(slug => slug !== index &&
				(!numbered || slug.startsWith("translations/batintheattic-fantasy-sandbox-in-detail-part-")));
			addSeries(label, "/posts/" + index, steps.map((slug, i) => ({ slug, number: i + 1 })), false, !numbered);
		}
		for (const section of selection.split(/^#{2,3} /m).slice(1)) {
			const heading = section.split("\n", 1)[0].trim();
			if (index === "translations/alexandrian-gamemastery-101" && heading === "Случайные советы ведущему") {
				addSeries(heading, "/posts/" + index + "#случайные-советы-ведущему",
					postLinks(section).map((slug, i) => ({ slug, number: i + 1 })), false, true);
			}
			if (!Object.hasOwn(seriesNames, heading)) continue;
			const anchor = heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-");
			const members = Array.from(section.matchAll(/^(\d+)\. \[.+?\]\(<?\/posts\/([\w/-]+)/gm),
				([, n, slug]) => ({ number: Number(n), slug: slug.replace(/\/$/, "") }));
			addSeries(seriesNames[heading], "/posts/" + index + "#" + anchor, members);
		}
	}

	for (const def of readingSeries) {
		const hub = def.contents?.split("#")[0];
		const contents = hub && titles.has(hub) ? "/posts/" + def.contents : "";
		const members = def.chapters.map((slug, i) => {
			const custom = def.labels?.[i];
			return { slug, number: i + 1, label: custom && /^\d/.test(custom) ? "Часть " + custom : custom };
		});
		addSeries(def.name, contents, members, def.issues, def.unnumbered);
		if (hub && collections[hub]) for (const slug of def.chapters) addCollection(slug, hub);
	}
	addSeries("Утраченные предания Королевств", "/forgotten-realms/1#lost-lore", lostLore(posts), true);
	// Some Little Lore issues are included in Lost Lore instead of having separate posts.
	const littleLore = numberedIssues(posts, /^forgotten-realms\/(?:ed-greenwood-)?little-lore-(\d+)$/);
	if (littleLore.length > 1) addSeries("Короткие предания Королевств", "", littleLore, true);
	const realmslore = numberedIssues(posts, /^forgotten-realms\/(?:ed-greenwood-)?realmslore-episode-(\d+)$/);
	if (realmslore.length > 1) addSeries("Предания Королевств", "", realmslore, true);

	for (const [alt, main] of Object.entries(alternativeChapters)) {
		const primary = guides.get(main);
		if (!titles.has(alt) || !primary?.series) continue;
		guide(alt).series = { ...primary.series, alternativeOf: main };
		for (const link of primary.collections) addCollection(alt, link.href.slice("/posts/".length));
	}

	// Numbered entries are topics, while author aliases are listed separately.
	const registered = new Set(Array.from(registry.matchAll(/^\d+\. `([^`]+)`/gm), m => m[1]));
	const general = new Set(["Перевод", "Обзор", "Ресурсы", "Новости", "Мысли вслух", "Руководство",
		"D&D 5e", "D&D 3.x", "D&D 2024", "AD&D и BECMI", "Советы Мастеру", "Правила"]);
	const counts = new Map<string, number>();
	for (const { data } of posts) {
		for (const tag of new Set(data.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}
	for (const { slug, data } of posts) {
		const tags = data.tags ?? [];
		for (const tag of tags) if (Object.hasOwn(topics, tag)) addCollection(slug, topics[tag]);
		if (slug.startsWith("srd/") || slug === "articles/legal-information-srd-51")
			guide(slug).collections.unshift({ href: "/srd/1", label: "SRD 5.1" });
		if (slug === "articles/index-complete-book-of-elves" || slug === "articles/index-complete-druid-handbook")
			addCollection(slug, "articles/index-complete-books-adnd2");
		if (/\[Cityscape\] ПРОСТОЙ:/i.test(data.title)) addCollection(slug, "articles/index-downtime");
		if (/самоцветные камни|ценообразовани|^цены на|^стоимость /iu.test(data.title))
			addCollection(slug, "articles/index-economy");
		if (slug === "translations/inkwell-hexplorations-fort-stronghold") addCollection(slug, "articles/index-stronghold");
		if (/гекскраул|гекс(?:ов|ах|ами)(?![а-яё])|hexcrawl/iu.test(data.title) || /hex(?:crawl|-crawl)/.test(slug))
			addCollection(slug, "articles/index-hexcrawl");
		if (/на[её]мн(?:ик|иц)|на[её]мн(?:ые|ых) солдат/iu.test(data.title))
			addCollection(slug, "articles/index-hirelings");
		if (/твердын|управление владениями/iu.test(data.title)) addCollection(slug, "articles/index-stronghold");
		if (/провер(?:ки|ка|ку|ок) (?:навык|характеристик)/iu.test(data.title))
			addCollection(slug, "articles/index-skill-checks");

		const result = guides.get(slug);
		// An index link and a link to a specific chapter list are different destinations.
		const contents = result?.series?.contents;
		if (result && contents) {
			result.collections = result.collections.filter(link => link.href !== contents);
		}
		const hasTopic = result?.collections.some(link => !/\/(angrygm|alexandrian)-index$/.test(link.href));
		if (!hasTopic && tags.length) {
			// Prefer a specific topic with other public posts to a generic edition or author.
			const candidates = tags.filter(t => counts.get(t)! > 1 && registered.has(t) &&
				(t !== "Перевод" || slug === "translations/translations-index"));
			const tag = candidates.sort((a, b) =>
				Number(general.has(a)) - Number(general.has(b)) || counts.get(a)! - counts.get(b)!
			)[0];
			if (tag) guide(slug).collections.unshift({ href: tagPath(tag), label: tag });
			else if (tags.includes("Перевод")) addCollection(slug, "translations/translations-index");
		}
	}
	return guides;
}
