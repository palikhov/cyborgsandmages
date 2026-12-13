type Entry = { slug: string; data: { title: string } };
type Link = { href: string; label: string };
type Chapter = { slug: string; number: number };

export type ReadingGuide = {
	series?: {
		name: string;
		current: string;
		contents: string;
		first?: Link;
		previous?: Link;
		next?: Link;
	};
	collections: Link[];
};

// Only editorial selections participate. A recommendation list isn't necessarily a series.
const collections: Record<string, string> = {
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

export function lostLore(posts: Entry[]) {
	return posts.flatMap(({ slug, data }) => {
		const match = /^forgotten-realms\/(?:ed-greenwood-)?lost-lore-of-the-realms-(\d+)$/.exec(slug);
		return match ? [{ slug, number: Number(match[1]), title: data.title }] : [];
	}).sort((a, b) => a.number - b.number);
}

export function createReadingGuides(posts: Entry[], sources: Record<string, string>) {
	const visible = new Set(posts.map(({ slug }) => slug));
	const guides = new Map<string, ReadingGuide>();
	function guide(slug: string) {
		if (!guides.has(slug)) guides.set(slug, { collections: [] });
		return guides.get(slug)!;
	}

	function addSeries(name: string, contents: string, members: Chapter[], issues = false) {
		const chapters = members.filter(({ slug }) => visible.has(slug));
		const label = (n: number) => issues ? "Выпуск № " + n : "Часть " + n;
		const link = (chapter?: Chapter) => chapter && ({ label: label(chapter.number), href: "/posts/" + chapter.slug });
		chapters.forEach(({ slug, number }, i) => {
			guide(slug).series = {
				name, contents,
				current: label(number),
				first: i > 1 ? link(chapters[0]) : undefined,
				previous: link(chapters[i - 1]),
				next: link(chapters[i + 1])
			};
		});
	}

	for (const [index, label] of Object.entries(collections)) {
		const source = sources[index];
		if (!visible.has(index) || !source) continue;
		const selection = source.split(/^## Другие подборки\s*$/m)[0];
		const targets = new Set(Array.from(selection.matchAll(/\]\(<?\/posts\/([\w/-]+)/g), (m) => m[1].replace(/\/$/, "")));
		for (const target of targets) {
			if (visible.has(target) && !(target in collections) && target !== "translations/translations-index") {
				guide(target).collections.push({ href: "/posts/" + index, label });
			}
		}

		for (const section of selection.replace(/\r/g, "").split(/^#{2,3} /m).slice(1)) {
			const heading = section.split("\n", 1)[0].trim();
			if (!Object.hasOwn(seriesNames, heading)) continue;
			const anchor = heading.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-");
			const members = Array.from(section.matchAll(/^(\d+)\. \[.+?\]\(<?\/posts\/([\w/-]+)/gm),
				([, n, slug]) => ({ number: Number(n), slug: slug.replace(/\/$/, "") }));
			addSeries(seriesNames[heading], "/posts/" + index + "#" + anchor, members);
		}
	}

	addSeries("Утраченные предания Королевств", "/forgotten-realms/1#lost-lore", lostLore(posts), true);
	for (const { series, collections: links } of guides.values()) {
		const own = links.findIndex(({ href }) => href === series?.contents.split("#")[0]);
		if (own >= 0) links.splice(own, 1);
	}
	return guides;
}
