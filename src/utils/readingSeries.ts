// Editorial order for series without a machine-readable list in an index.
// Slugs are stable across date changes. Labels refer to the original chapter, even across gaps.
export type SeriesDefinition = {
	name: string;
	chapters: string[];
	labels?: string[];
	contents?: string;
	unnumbered?: boolean;
	issues?: boolean;
};

export const readingSeries: SeriesDefinition[] = [
	{
		name: "Как ковались Королевства",
		unnumbered: true,
		chapters: [
			"forgotten-realms/forging-the-realms-mirt-strides-out-of-the-mists",
			"forgotten-realms/forging-the-realms-ham-acting-across-a-table",
			"forgotten-realms/forging-the-realms-just-a-typical-night-in-an-inn",
			"forgotten-realms/forging-the-realms-ends-better-left-loose",
			"forgotten-realms/forging-the-realms-a-dark-and-stormy-knight",
			"forgotten-realms/forging-the-realms-only-my",
			"translations/greenwood-ozhivlenie-goroda",
			"forgotten-realms/forging-the-realms-the-player-pack",
			"forgotten-realms/forging-the-realms-the-surprise-adventure",
			"forgotten-realms/forging-the-realms-the-friendly-monster",
			"forgotten-realms/forging-the-realms-making-the-trains-run-on-time",
			"forgotten-realms/forging-the-realms-so-what-do-ye-do-for-a-living",
			"forgotten-realms/forging-the-realms-all-the-news-and-then-some",
			"forgotten-realms/forging-the-realms-the-mushroom-man",
			"forgotten-realms/forging-the-realms-whats-he-got-in-his-wagons",
			"forgotten-realms/forging-the-realms-quelzard-patron-of-adventurers",
			"forgotten-realms/forging-the-realms-when-stuff-happens-whats-a-dm-to-do",
			"forgotten-realms/forging-the-realms-when-stuff-happens-leaving-a-legacy",
			"forgotten-realms/forging-the-realms-foundation-stones",
			"forgotten-realms/forging-the-realms-lord-crakehall",
			"forgotten-realms/forging-the-realms-how-many-hidden-cults-is-too-many",
			"forgotten-realms/forging-the-realms-the-new-underways",
			"forgotten-realms/forging-the-realms-melves-plan",
			"forgotten-realms/forging-the-realms-new-ships-of-the-air",
			"forgotten-realms/forging-the-realms-horl-breeder-of-mules",
			"forgotten-realms/forging-the-realms-elkaskyn-horncastle",
			"forgotten-realms/forging-the-realms-the-wizards-did-it",
			"forgotten-realms/forging-the-realms-the-lone-wizard",
			"forgotten-realms/forging-the-realms-noble-investments",
			"forgotten-realms/forging-the-realms-imroad-gaskulyn",
			"forgotten-realms/forging-the-realms-the-stench-carts",
			"forgotten-realms/forging-the-realms-the-talkative-tavernmaster",
			"forgotten-realms/forging-the-realms-the-cargo-that-bites-back",
			"forgotten-realms/forging-the-realms-the-lost-crown-of-athalantar",
			"forgotten-realms/forging-the-realms-the-haunted-armor-of-lornalar",
			"forgotten-realms/forging-the-realms-the-mistnetters-of-the-swamps",
			"forgotten-realms/forging-the-realms-how-to-haunt-a-castle",
			"forgotten-realms/forging-the-realms-sedition-and-eskryns-hot-bestseller",
			"forgotten-realms/forging-the-realms-the-feather-guilds",
			"forgotten-realms/forging-the-realms-blades-of-the-unicorn",
			"forgotten-realms/forging-the-realms-vraunt-of-the-masked-princess",
			"forgotten-realms/forging-the-realms-the-halarkenblood-mystery",
			"forgotten-realms/forging-the-realms-lord-mantlepards-homecoming",
			"forgotten-realms/forging-the-realms-the-solution",
			"forgotten-realms/forging-the-realms-the-moondark-mystery",
			"forgotten-realms/forging-the-realms-the-sly-blade",
			"forgotten-realms/forging-the-realms-the-dream-of-empire",
			"forgotten-realms/forging-the-realms-the-library-code",
			"forgotten-realms/forging-the-realms-lost-lavandril",
			"forgotten-realms/forging-the-realms-stealing-a-crown",
			"forgotten-realms/forging-the-realms-tharamralar-blood-of-beholders",
			"forgotten-realms/forging-the-realms-the-slaying-fever",
			"forgotten-realms/forging-the-realms-a-handful-of-hauntings",
			"forgotten-realms/forging-the-realms-the-hunt-for-the-lost-spell",
			"forgotten-realms/forging-the-realms-just-in-time",
			"forgotten-realms/forging-the-realms-i-gloat-in-your-general-direction",
			"forgotten-realms/forging-the-realms-monster-breeding-for-fun-and-profit",
			"forgotten-realms/forging-the-realms-flask-of-dreams",
			"forgotten-realms/forging-the-realms-thaelon-morgyrs-map",
			"forgotten-realms/forging-the-realms-lord-of-the-sewers",
			"forgotten-realms/forging-the-realms-the-four-quests-of-radiance",
			"forgotten-realms/forging-the-realms-the-gem-in-the-wall",
			"forgotten-realms/forging-the-realms-the-teleporting-oddity",
			"forgotten-realms/forging-the-realms-jarasson-founder-of-guilds",
			"forgotten-realms/forging-the-realms-outcast-house",
			"forgotten-realms/forging-the-realms-tales-hanging-by-threads",
			"forgotten-realms/forging-the-realms-the-eye-tyrants-predicament",
			"forgotten-realms/forging-the-realms-the-house-of-the-falling-axe",
			"forgotten-realms/forging-the-realms-the-rhauligans",
			"forgotten-realms/forging-the-realms-curse-of-the-dread-throne",
			"forgotten-realms/forging-the-realms-so-many-reaching-hands",
			"forgotten-realms/forging-the-realms-the-skalantur-scandal",
			"forgotten-realms/forging-the-realms-and-on-the-way-he-lost-it",
			"forgotten-realms/forging-the-realms-where-bloody-knives-see-the-sun",
			"forgotten-realms/forging-the-realms-the-lost-triarchy-of-scorune",
			"forgotten-realms/forging-the-realms-hulthers-mimics",
			"forgotten-realms/forging-the-realms-sinister-citizens-of-kormul",
			"forgotten-realms/forging-the-realms-hidden-holds-of-the-realms",
			"forgotten-realms/forging-the-realms-prunchaerls-matchless-blade",
			"forgotten-realms/forging-the-realms-the-lost-tharkul-of-thar",
			"forgotten-realms/forging-the-realms-the-cauldron-of-monsters",
			"forgotten-realms/forging-the-realms-ommurks-sly-disaster",
			"forgotten-realms/forging-the-realms-the-thralls-of-xaerogleth",
			"forgotten-realms/forging-the-realms-the-cleft-coin",
			"forgotten-realms/forging-the-realms-the-traitors-mill",
			"forgotten-realms/forging-the-realms-the-horned-skull",
			"forgotten-realms/masks-of-the-dragons",
			"forgotten-realms/cult-marauding",
			"forgotten-realms/the-sardolphyn-gambit",
			"forgotten-realms/forging-the-realms-firebraces-of-selgaunt",
			"forgotten-realms/forging-the-realms-the-spellwyrms-search",
			"forgotten-realms/forging-the-realms-the-wooden-nose-war",
			"forgotten-realms/forging-the-realms-a-statuesque-affair",
			"forgotten-realms/forging-the-realms-the-vellurith-part-one",
			"forgotten-realms/forging-the-realms-the-vellurith-part-two",
			"forgotten-realms/forging-the-realms-the-subterfuge-of-art",
			"forgotten-realms/forging-the-realms-after-the-fall",
			"forgotten-realms/forging-the-realms-newly-fashionable-curses-of-the-realms",
			"forgotten-realms/forging-the-realms-manshoon-the-manyfaced"
		]
	},
	{
		name: "Создание магических предметов",
		chapters: [
			"articles/about-permanency-spell-and-crafting-magic-items",
			"articles/about-craft-magic-items-2"
		]
	},
	{
		name: "Роли существ и классы",
		chapters: [
			"articles/about-creatures-roles-classes",
			"articles/about-creatures-roles-classes-2"
		]
	},
	{
		name: "Лидерство в пятой редакции",
		chapters: [
			"articles/about-leadership-in-5e-1",
			"articles/about-leadership-in-5e-2"
		]
	},
	{
		name: "Социальные механики",
		chapters: [
			"articles/about-social-mechanics",
			"articles/about-social-mechanics-2"
		]
	},
	{
		name: "Социальные взаимодействия в D&D 5e",
		labels: ["Основы", "Дополнение"],
		chapters: [
			"articles/social-encounters",
			"articles/social-encounters-2"
		]
	},
	{
		name: "Искусство войны для D&D",
		unnumbered: true,
		chapters: [
			"articles/art-of-war-making-plans",
			"articles/art-of-war-campaigns",
			"articles/art-of-war-for-dnd-strategy-of-combat"
		]
	},
	{
		name: "Ещё 101 ловушка Темноклыка",
		labels: ["2", "3"],
		chapters: [
			"articles/grimtooth-traps-too-part2",
			"articles/grimtooth-traps-too-3"
		]
	},
	{
		name: "Кампания викингов",
		labels: ["Глава 5", "Глава 6"],
		chapters: [
			"articles/vikings-5",
			"articles/vikings-6"
		]
	},
	{
		name: "Core d20 RPG · Описание существа",
		chapters: [
			"core-d20/cored20rpg-bestiary-creature-entry-part-1",
			"core-d20/cored20rpg-bestiary-roles-of-creatures"
		]
	},
	{
		name: "Core d20 RPG · Бестиарий",
		chapters: [
			"core-d20/cored20rpg-bestiary-npc-part-1",
			"core-d20/cored20rpg-bestiary-soldiers-part-2",
			"core-d20/cored20rpg-bestiary-soldiers-part-3",
			"core-d20/cored20rpg-bestiary-drow-part-4",
			"core-d20/cored20rpg-bestiary-hobgoblins-part-5",
			"core-d20/cored20rpg-bestiary-horses-part-6",
			"core-d20/cored20rpg-bestiary-goblins-part-7"
		]
	},
	{
		name: "Core d20 RPG · Шаблоны ролей существ",
		chapters: [
			"core-d20/cored20rpg-bestiary-templates-of-creature-roles-part-1",
			"core-d20/cored20rpg-bestiary-templates-of-creature-roles-part-2",
			"core-d20/cored20rpg-bestiary-templates-of-creature-roles-part-3",
			"core-d20/cored20rpg-bestiary-role-legendary-actions"
		]
	},
	{
		name: "Дневник разработки · Снаряжение",
		chapters: [
			"core-d20/design-diary-equipment-1",
			"core-d20/design-diary-equipment-2"
		]
	},
	{
		name: "Дневник разработки · Снаряжение авантюриста",
		chapters: [
			"core-d20/design-diary-equipment-adventurers-gear-1",
			"core-d20/design-diary-equipment-adventurers-gear-2"
		]
	},
	{
		name: "Дневник разработки · Доспехи",
		chapters: [
			"core-d20/design-diary-equipment-armor-1",
			"core-d20/design-diary-equipment-armor-2",
			"core-d20/design-diary-equipment-armor-3-30102023"
		]
	},
	{
		name: "Дневник разработки · Оружие и боеприпасы",
		chapters: [
			"core-d20/design-diary-equipment-weapons-1",
			"core-d20/design-diary-equipment-weapons-2-30102023"
		]
	},
	{
		name: "Core d20 RPG · Черты",
		chapters: [
			"core-d20/feats-1",
			"core-d20/feats-2"
		]
	},
	{
		name: "Дневник разработки · Сражение",
		chapters: [
			"core-d20/mysli-vsluh-dnevnik-razrabotchika-srazhenie-1",
			"core-d20/mysli-vsluh-dnevnik-razrabotchika-srazhenie-2"
		]
	},
	{
		name: "Стишки из Забытых Королевств",
		chapters: [
			"forgotten-realms/ed-greenwood-doggerel-from-the-forgotten-realms-1",
			"forgotten-realms/ed-greenwood-doggerel-from-the-forgotten-realms-2"
		]
	},
	{
		name: "Тэй. Новый взгляд",
		chapters: [
			"forgotten-realms/ed-greenwood-thay-revisited-1",
			"forgotten-realms/ed-greenwood-thay-revisited-2"
		]
	},
	{
		name: "Глаза дракона",
		chapters: [
			"forgotten-realms/eyes-of-the-dragon-part-1",
			"forgotten-realms/eyes-of-the-dragon-part-2",
			"forgotten-realms/eyes-of-the-dragon-part-3"
		]
	},
	{
		name: "Вопросы и ответы Эда Гринвуда · Ноябрь 2018",
		chapters: [
			"translations/ed-greenwood-questions-11-2018-1",
			"translations/ed-greenwood-questions-11-2018-2"
		]
	},
	{
		name: "Социальное взаимодействие",
		chapters: [
			"translations/arbrethil-social-interactions-1",
			"translations/arbrethil-social-interactions-2",
			"translations/arbrethil-social-interactions-3"
		]
	},
	{
		name: "Доспехи по порядку",
		chapters: [
			"translations/acoup-armor-in-order-part-i",
			"translations/acoup-armor-in-order-part-ii"
		]
	},
	{
		name: "Битва за Хельмову Падь",
		chapters: [
			"translations/acoup-battle-of-helms-deep-part-i-helms-gate",
			"translations/acoup-battle-of-helms-deep-part-ii-total-warg",
			"translations/acoup-battle-of-helms-deep-part-iii-host-of-saruman",
			"translations/acoup-battle-of-helms-deep-part-iv-men-of-rohan",
			"translations/acoup-battle-of-helms-deep-part-v-ladders-are-chaos",
			"translations/acoup-battle-of-helms-deep-part-vi-is-this-a-good-sword",
			"translations/acoup-battle-of-helms-deep-part-vii-hanging-by-a-thread",
			"translations/acoup-battle-of-helms-deep-part-viii-the-mind-of-saruman"
		]
	},
	{
		name: "Хлеб. Как его делали?",
		labels: ["1", "2", "3", "4", "Дополнение"],
		chapters: [
			"translations/acoup-bread-1-farmers",
			"translations/acoup-bread-2-big-farms",
			"translations/acoup-bread-3-actually-farming",
			"translations/acoup-bread-4-markets-merchants-tax-man",
			"translations/acoup-bread-addendum-rice"
		]
	},
	{
		name: "Одежда. Как её делали?",
		labels: ["1", "2", "3", "4a", "4b"],
		chapters: [
			"translations/acoup-clothing-1-high-fiber",
			"translations/acoup-clothing-2-scouring-in-the-shire",
			"translations/acoup-clothing-3-spin-me-right-round",
			"translations/acoup-clothing-4a-dyed-in-the-wool",
			"translations/acoup-clothing-4b-cloth-money"
		]
	},
	{
		name: "Фортификация",
		chapters: [
			"translations/acoup-fortification-part-i-besiegers-playbook",
			"translations/acoup-fortification-part-ii-roman-playing-cards",
			"translations/acoup-fortification-part-iii-castling",
			"translations/acoup-fortification-part-iv-french-guns-and-italian-lines",
			"translations/acoup-fortification-part-v-age-of-industrial-firepower"
		]
	},
	{
		name: "Фременский мираж",
		labels: ["1", "2", "3a", "3b", "4"],
		chapters: [
			"translations/acoup-fremen-mirage-part-i",
			"translations/acoup-fremen-mirage-part-ii",
			"translations/acoup-fremen-mirage-part-iiia",
			"translations/acoup-fremen-mirage-part-iiib",
			"translations/acoup-fremen-mirage-part-iv"
		]
	},
	{
		name: "Как всё было не так. Средневековье и «Игра престолов»",
		chapters: [
			"translations/acoup-how-it-wasnt-game-of-thrones-middle-ages-part-i",
			"translations/acoup-how-it-wasnt-game-of-thrones-middle-ages-part-ii",
			"translations/acoup-how-it-wasnt-game-of-thrones-middle-ages-part-iii"
		]
	},
	{
		name: "Железо. Как его делали?",
		labels: ["1", "2", "3", "4a", "4b", "Дополнение"],
		chapters: [
			"translations/acoup-iron-1-mining",
			"translations/acoup-iron-2-trees-for-blooms",
			"translations/acoup-iron-3-hammer-time",
			"translations/acoup-iron-4a-steel-yourself",
			"translations/acoup-iron-4b-work-hardening",
			"translations/acoup-iron-addendum-crucible-steel-and-cast-iron"
		]
	},
	{
		name: "Логистика",
		chapters: [
			"translations/acoup-logistics-part-i-the-problem",
			"translations/acoup-logistics-part-ii-foraging",
			"translations/acoup-logistics-part-iii-on-the-move"
		]
	},
	{
		name: "Одинокий город",
		chapters: [
			"translations/acoup-lonely-city-part-i-ideal-city",
			"translations/acoup-lonely-city-part-ii-real-cities-have-curves"
		]
	},
	{
		name: "Осада Гондора",
		chapters: [
			"translations/acoup-siege-of-gondor-part-i-logistics",
			"translations/acoup-siege-of-gondor-part-ii-beacons",
			"translations/acoup-siege-of-gondor-part-iii-storming-the-city",
			"translations/acoup-siege-of-gondor-part-iv-cavalry-arrives",
			"translations/acoup-siege-of-gondor-part-v-flails",
			"translations/acoup-siege-of-gondor-part-vi-black-sails"
		]
	},
	{
		name: "Та самая дотракийская орда",
		chapters: [
			"translations/acoup-that-dothraki-horde-part-i-barbarian-couture",
			"translations/acoup-that-dothraki-horde-part-ii-subsistence-on-the-hoof",
			"translations/acoup-that-dothraki-horde-part-iii-horse-fiddles",
			"translations/acoup-that-dothraki-horde-part-iv-screamers-and-howlers"
		]
	},
	{
		name: "Это не Спарта",
		chapters: [
			"translations/acoup-this-isnt-sparta-part-i-spartan-school",
			"translations/acoup-this-isnt-sparta-part-ii-spartan-equality",
			"translations/acoup-this-isnt-sparta-part-iii-spartan-women",
			"translations/acoup-this-isnt-sparta-part-iv-spartan-wealth",
			"translations/acoup-this-isnt-sparta-part-v-spartan-government",
			"translations/acoup-this-isnt-sparta-part-vi-spartan-battle",
			"translations/acoup-this-isnt-sparta-part-vii-spartan-ends"
		]
	},
	{
		name: "Универсальный воин",
		labels: ["1", "2a", "2b", "3"],
		chapters: [
			"translations/acoup-universal-warrior-part-i",
			"translations/acoup-universal-warrior-part-iia",
			"translations/acoup-universal-warrior-part-iib",
			"translations/acoup-universal-warrior-part-iii"
		]
	},
	{
		name: "Боевые слоны",
		chapters: [
			"translations/acoup-war-elephants-part-i-battle-pachyderms",
			"translations/acoup-war-elephants-part-ii-elephants-against-wolves",
			"translations/acoup-war-elephants-part-iii-elephant-memories"
		]
	},
	{
		name: "Расширенные шаблоны отыгрыша NPC",
		chapters: [
			"translations/alexandrian-advanced-npc-roleplaying-templates",
			"translations/alexandrian-advanced-npc-roleplaying-templates-part-2-activity-logs"
		]
	},
	{
		name: "Спроси Александриана",
		issues: true,
		chapters: [
			"translations/alexandrian-ask-1-dejected-in-dragon-heist",
			"translations/alexandrian-ask-2-invested-in-dragon-heist",
			"translations/alexandrian-ask-3-hangover-cruise",
			"translations/alexandrian-ask-4-plague-of-patrons",
			"translations/alexandrian-ask-5-ordering-from-gms-menu",
			"translations/alexandrian-ask-6-revelation-for-another-day",
			"translations/alexandrian-ask-7-classic-quests-railroads",
			"translations/alexandrian-ask-8-distracted-at-table",
			"translations/alexandrian-ask-9-advanced-rulings-5e",
			"translations/alexandrian-ask10",
			"translations/alexandrian-ask-11-taking-a-break",
			"translations/alexandrian-ask-12-improvising-data-trails",
			"translations/alexandrian-ask-13-military-campaigns",
			"translations/alexandrian-ask-14-god-fights",
			"translations/alexandrian-ask-15-speedrunning-dragon-heist",
			"translations/alexandrian-ask-16-unfinished-adventures",
			"translations/alexandrian-ask-17-dilemma-design",
			"translations/alexandrian-ask-18-players-with-spoilers",
			"translations/alexandrian-ask-19-structures-scene-framing",
			"translations/alexandrian-ask-20-transferable-techniques",
			"translations/alexandrian-ask-21-open-table-tracking",
			"translations/alexandrian-ask-22-why-pbta",
			"translations/alexandrian-ask-23-macro-to-micro",
			"translations/alexandrian-small-hexcrawls",
			"translations/alexandrian-ask-25-feral-weirdos",
			"translations/alexandrian-ask-26-not-so-lost"
		]
	},
	{
		name: "Ремикс «Драконьего куша»",
		labels: ["1", "2", "7"],
		chapters: [
			"translations/alexandrian-dragon-heist-remix-part-1-villains",
			"translations/alexandrian-dragon-heist-remix-part-2-gralhund-villa",
			"translations/alexandrian-dragon-heist-remix-part-7-how-the-remix-works"
		]
	},
	{
		name: "Дизайн исследования гексов",
		contents: "translations/alexandrian-index#дополнения-и-инструменты",
		chapters: [
			"translations/alexandrian-hexcrawl-5e-design-1",
			"translations/alexandrian-hexcrwal-5e-design-2-choice-of-hexes",
			"translations/alexandrian-hexcrawl-5e-design-3-additional-inspiration"
		]
	},
	{
		name: "История блока параметров",
		chapters: [
			"translations/alexandrian-history-of-the-stat-block",
			"translations/alexandrian-history-stat-block-part-2",
			"translations/alexandrian-history-stat-block-part-3"
		]
	},
	{
		name: "Как готовить модуль",
		chapters: [
			"translations/alexandrian-how-to-prepare-module-1",
			"translations/alexandrian-how-to-prepare-module-2"
		]
	},
	{
		name: "Как собирать приключение заново",
		chapters: [
			"translations/alexandrian-how-to-remix-adventure",
			"translations/alexandrian-how-to-remix-adventure-2"
		]
	},
	{
		name: "Манифест о рельсоводстве",
		labels: ["1", "3", "5"],
		chapters: [
			"translations/alexandrian-railroading-manifesto",
			"translations/alexandrian-the-railroading-manifesto-part-3-penumbra-of-problems",
			"translations/alexandrian-the-railroading-manifesto-part-5-more-chokers"
		]
	},
	{
		name: "Создание улик",
		chapters: [
			"translations/alexandrian-random-gm-tip-clue-creating-1",
			"translations/alexandrian-random-gm-tip-clue-creating-2"
		]
	},
	{
		name: "Ремикс «Авернуса»",
		labels: ["5B-B", "5C-A", "Эльтурель", "Стриткраул", "Зариэль I", "Зариэль II"],
		chapters: [
			"translations/alexandrian-remixing-avernus-part-5b-b-streetcrawl-in-elturel",
			"translations/alexandrian-remixing-avernus-5c-a-pointcrawl-elturel",
			"translations/alexandrian-textual-history-of-elturel",
			"translations/remixing-avernus-streetcrawling-tools",
			"translations/alexandrian-textual-history-of-zariel",
			"translations/alexandrian-textual-history-zariel-part-2"
		]
	},
	{
		name: "Рулинги на практике · Восприятие",
		chapters: [
			"translations/alexandrian-rulings-practice-perception-1",
			"translations/alexandrian-rulings-practice-perception-2",
			"translations/alexandrian-rulings-practice-perception-3"
		]
	},
	{
		name: "Рулинги на практике · Ловушки",
		chapters: [
			"translations/alexandrian-rulings-practice-traps",
			"translations/alexandrian-rulings-practice-traps-2",
			"translations/alexandrian-rulings-practice-traps-3"
		]
	},
	{
		name: "Как вести игру в городе",
		chapters: [
			"translations/alexandrian-running-the-city",
			"translations/alexandrian-running-the-city-part-2-life-in-the-city"
		]
	},
	{
		name: "Испытание структуры сценария",
		contents: "translations/alexandrian-gamemastery-101#испытание-по-созданию-структуры-сценария",
		issues: true,
		chapters: [
			"translations/alexandrian-scenario-structure-challenge-1-raiding-death-star",
			"translations/alexandrian-scenario-structure-challenge-2-race-to-prize",
			"translations/alexandrian-scenario-structure-challenge-3-mcguffin-keep-away",
			"translations/alexandrian-scenario-structure-challenge-4-heists",
			"translations/alexandrian-scenario-structure-challenge-5-rpg-montage",
			"translations/alexandrian-scenario-structure-challenge-6-innkeepers"
		]
	},
	{
		name: "Разведай и уничтожь",
		chapters: [
			"translations/alexandrian-scry-and-die-1-optional-teleport",
			"translations/alexandrian-scry-and-die-2-advanced-scrying"
		]
	},
	{
		name: "Ремикс «Грома штормового короля»",
		contents: "translations/alexandrian-storm-kings-thunder-remix#содержание-серии",
		labels: ["1", "1Б", "2", "2Б", "3А", "3Б", "3В", "3Г", "3Д", "4", "4Б", "4В", "4Г", "5", "5Б", "5В", "5Г", "5Д", "Общество Кракена", "Справочник", "Посредники", "Великаны"],
		chapters: [
			"translations/alexandrian-storm-kings-remix-part-1-strong-beginning",
			"translations/alexandrian-storm-kings-remix-part-1b-nightstone-conclusions",
			"translations/alexandrian-storm-kings-remix-part-2-revelation-lists",
			"translations/alexandrian-storm-kings-remix-part-2b-revising-revelations",
			"translations/alexandrian-storm-kings-remix-part-3a-three-cities",
			"translations/alexandrian-storm-kings-remix-part-3b-giant-lairs",
			"translations/alexandrian-storm-kings-remix-part-3c-eye-all-father",
			"translations/alexandrian-storm-kings-remix-part-3d-concept-revelations",
			"translations/alexandrian-storm-kings-remix-part-3e-implementing-revelations",
			"translations/alexandrian-storm-kings-remix-part-4a-hekaton-missing",
			"translations/alexandrian-storm-kings-remix-part-4b-path-hekaton",
			"translations/alexandrian-storm-kings-remix-part-4c-expanding-path",
			"translations/alexandrian-storm-kings-remix-part-4d-hekaton-revelations",
			"translations/alexandrian-storm-kings-remix-part-5-final-act",
			"translations/alexandrian-storm-kings-remix-part-5b-solutions",
			"translations/alexandrian-storm-kings-remix-part-5c-running-final-act",
			"translations/alexandrian-storm-kings-remix-part-5d-making-alliances",
			"translations/alexandrian-storm-kings-remix-part-5e-waging-war",
			"translations/alexandrian-forgotten-realms-kraken-society",
			"translations/alexandrian-storm-kings-thunder-faction-reference",
			"translations/alexandrian-storm-kings-remix-addendum-three-cities-proxies",
			"translations/alexandrian-storm-kings-remix-addendum-where-giants-roam"
		]
	},
	{
		name: "Размышления о городском исследовании",
		labels: ["1", "7"],
		chapters: [
			"translations/alexandrian-thinking-about-urbancrawls",
			"translations/alexandrian-thinking-about-urbancrawls-part-7-city-states-of-the-judges-guild"
		]
	},
	{
		name: "Размышления о путешествиях по дикой местности",
		chapters: [
			"translations/alexandrian-thinking-wilderness-travel",
			"translations/alexandrian-thinking-wilderness-travel-2"
		]
	},
	{
		name: "Открытый мир по-Злому",
		labels: ["Введение", "Как вести игру", "Урок 1", "Урок 2", "Урок 3.1", "Урок 3.2", "Урок 4"],
		chapters: [
			"translations/angrygm-angry-open-world",
			"translations/angrygm-how-to-run-an-open-world-part-i",
			"translations/angrygm-angry-open-world-lesson-one",
			"translations/angrygm-angry-open-world-lesson-two",
			"translations/angrygm-angry-open-world-lesson-three-part-one",
			"translations/angrygm-angry-open-world-lesson-three-part-two",
			"translations/angrygm-angry-open-world-lesson-four"
		]
	},
	{
		name: "Система травничества",
		chapters: [
			"translations/angrygm-crafting-herbcraft-part-1",
			"translations/angrygm-crafting-herbcraft-part-2"
		]
	},
	{
		name: "Тонем в системах доспехов",
		chapters: [
			"translations/angrygm-drowning-in-armor-systems-part-1",
			"translations/angrygm-drowning-in-armor-systems-part-2"
		]
	},
	{
		name: "К чёрту CR",
		labels: ["1", "2", "Практический пример"],
		chapters: [
			"translations/angrygm-f-cr-theres-a-better-way-part-1",
			"translations/angrygm-f-cr-theres-a-better-way-part-2",
			"translations/angrygm-how-to-f-cr-practical-example-1"
		]
	},
	{
		name: "Исправляем инициативу",
		chapters: [
			"translations/angrygm-fixing-initiative-part-i",
			"translations/angrygm-recovery-time-initiative-system"
		]
	},
	{
		name: "Мои игроки разговаривают с вещами",
		chapters: [
			"translations/angrygm-help-my-players-are-talking-to-things-1",
			"translations/angrygm-help-my-players-are-talking-to-things-2"
		]
	},
	{
		name: "Как задавать параметры друзьям",
		chapters: [
			"translations/angrygm-how-to-stat-friends-part-1",
			"translations/angrygm-how-to-stat-friends-part-2"
		]
	},
	{
		name: "Серебро и золото",
		labels: ["Введение", "1", "2"],
		chapters: [
			"translations/angrygm-how-i-handle-treasure",
			"translations/angrygm-how-you-should-handle-treasure-1",
			"translations/angrygm-how-you-should-handle-treasure-2"
		]
	},
	{
		name: "Злое управление информацией",
		chapters: [
			"translations/angrygm-managing-information-part-1",
			"translations/angrygm-managing-information-part-2"
		]
	},
	{
		name: "Создание чудовищ",
		labels: ["Курс 101", "Курс 201", "Курс 202", "Дополнение"],
		chapters: [
			"translations/angrygm-monster-building-101-its-alive",
			"translations/angrygm-monster-building-201",
			"translations/angrygm-monster-building-202",
			"translations/angrygm-monster-building-202-supplement"
		]
	},
	{
		name: "Новый подход к случайным столкновениям",
		chapters: [
			"translations/angrygm-redesigning-random-encounters-1",
			"translations/angrygm-redesigning-random-encounters-2"
		]
	},
	{
		name: "Простая авторская кампания",
		unnumbered: true,
		chapters: [
			"translations/angrygm-start-a-campaign-1-introduction",
			"translations/angrygm-whats-really-in-a-campaign",
			"translations/angrygm-start-a-campaign-2-premise",
			"translations/angrygm-simple-campaign-first-adventure",
			"translations/angrygm-simple-campaign-characters",
			"translations/angrygm-simple-campaign-starter-town",
			"translations/angrygm-simple-campaign-region",
			"translations/angrygm-simple-campaign-next-adventure",
			"translations/angrygm-simple-campaign-keeping-it-going"
		]
	},
	{
		name: "Как улучшить предыстории в D&D 2024",
		chapters: [
			"translations/brandes-improving-backgrounds-dd-2024",
			"translations/brandes-improving-backgrounds-dd-2024-part-two"
		]
	},
	{
		name: "Развитие предыстории персонажа",
		chapters: [
			"translations/brandes-leveling-up-your-background",
			"translations/brandes-leveling-up-your-background-part-two",
			"translations/brandes-leveling-up-your-background-part-three"
		]
	},
	{
		name: "Системы создания предметов в настольных играх",
		labels: ["1", "2", "AD&D 2e"],
		chapters: [
			"translations/brandesstoddard-crafting-systems-part-one",
			"translations/brandesstoddard-crafting-systems-part-two",
			"translations/brandesstoddard-crafting-systems-add-second-edition"
		]
	},
	{
		name: "Выбор, вводные и последствия",
		chapters: [
			"translations/choices-context-and-consequence-part-1",
			"translations/choices-context-and-consequence-part-2",
			"translations/choices-context-and-consequence-part-3"
		]
	},
	{
		name: "Быстрое картографирование",
		chapters: [
			"translations/coinsandscrolls-fast-mapping-part-1",
			"translations/coinsandscrolls-fast-mapping-part-2",
			"translations/coinsandscrolls-fast-mapping-part-3"
		]
	},
	{
		name: "Глубокое погружение · Именные заклинания",
		chapters: [
			"translations/deep-dive-the-named-spells",
			"translations/deep-dive-the-named-spells-ii"
		]
	},
	{
		name: "Глубокое погружение · Красный дракон",
		chapters: [
			"translations/deep-dive-the-red-dragon-pt-1",
			"translations/deep-dive-the-red-dragon-pt-2"
		]
	},
	{
		name: "Гиперпространство Азимова",
		chapters: [
			"translations/delta-scifi-saturday-asimov-hyperspace-part-1",
			"translations/delta-scifi-saturday-asimov-hyperspace-part-2",
			"translations/delta-scifi-saturday-asimov-hyperspace-part-3",
			"translations/delta-scifi-saturday-asimov-hyperspace-part-4"
		]
	},
	{
		name: "Занятия во время простоя",
		unnumbered: true,
		chapters: [
			"translations/downtime-activities-building-an-institution",
			"translations/downtime-activities-martial-training",
			"translations/downtime-activities-magical-research"
		]
	},
	{
		name: "Основные принципы успешных приключений",
		chapters: [
			"translations/dumpstat-basic-principles-successful-adventuring",
			"translations/dumpstat-basic-principles-successful-adventuring-part-2",
			"translations/dumpstat-basic-principles-successful-adventuring-part-3"
		]
	},
	{
		name: "Фолиант войны",
		labels: ["Глава 2", "Глава 3", "Мечи", "Топоры"],
		chapters: [
			"translations/foliant-of-war-part-2",
			"translations/tome-of-warfare-part-3-simple-weapons",
			"translations/tome-of-warfare-3-martial-weapons",
			"translations/tome-of-warfare-4-martial-weapons"
		]
	},
	{
		name: "Как стать лучшим игроком",
		unnumbered: true,
		chapters: [
			"translations/gnomestew-be-a-better-player-know-yourself",
			"translations/gnomestew-be-a-better-player-share-the-spotlight"
		]
	},
	{
		name: "Руководство по гекскраулу",
		chapters: [
			"translations/guide-to-hexcrawling-part-1",
			"translations/guide-to-hexcrawling-part-2-new-hexcrawling-mechanic"
		]
	},
	{
		name: "Ремикс «Клада Королевы Драконов»",
		labels: ["Эпизод I.1", "Эпизод I.2", "Эпизод I.3", "Эпизод II.1", "Эпизод II.2", "Эпизод III.1", "Эпизод III.2", "Эпизод IV.1", "Эпизод IV.2", "Эпизод V", "Эпизод VI.1", "Эпизод VI.2", "Эпизод VII", "Эпизод VIII"],
		chapters: [
			"translations/hackslashmaster-hoard-dragon-queen-episode-1-part-1",
			"translations/hackslashmaster-hoard-dragon-queen-episode-1-part-2",
			"translations/hackslashmaster-hoard-dragon-queen-episode-1-part-3",
			"translations/hackslashmaster-hoard-dragon-queen-episode-2-part-1",
			"translations/hackslashmaster-hoard-dragon-queen-episode-2-part-2",
			"translations/hackslashmaster-hoard-dragon-queen-episode-3-part-1",
			"translations/hackslashmaster-hoard-dragon-queen-episode-3-part-2",
			"translations/hackslashmaster-hoard-dragon-queen-episode-4-part-1",
			"translations/hackslashmaster-hoard-dragon-queen-episode-4-part-2",
			"translations/hackslashmaster-hoard-dragon-queen-episode-5",
			"translations/hackslashmaster-hoard-dragon-queen-episode-6-part-1",
			"translations/hackslashmaster-hoard-dragon-queen-episode-6-part-2",
			"translations/hackslashmaster-hoard-dragon-queen-episode-7",
			"translations/hackslashmaster-hoard-dragon-queen-episode-8"
		]
	},
	{
		name: "Основы гекскраула",
		chapters: [
			"translations/hex-basics-1-why-hex-maps",
			"translations/hex-basics-2-getting-started",
			"translations/hex-basics-3-generating-outposts-and-sites",
			"translations/hex-basics-4-detailing-outposts-and-adventure-sites",
			"translations/hex-basics-5-completing-your-region"
		]
	},
	{
		name: "Тайны и легенды в кампании-песочнице",
		chapters: [
			"translations/hillcantons-introducing-mystery-and-legend-into-sandbox",
			"translations/hillcantons-introducing-mystery-and-legend-into-sandbox-part-2"
		]
	},
	{
		name: "Шпионы Маротийской империи",
		chapters: [
			"translations/kobold-press-about-spies-1",
			"translations/kobold-press-about-spies-2"
		]
	},
	{
		name: "Образцовые эльфы",
		chapters: [
			"translations/ludusludorum-exemplary-elves-1",
			"translations/ludusludorum-exemplary-elves-2-einolar"
		]
	},
	{
		name: "Сценарии с минимальной подготовкой",
		chapters: [
			"translations/ludusludorum-low-prep-1-nostalgia-crawl",
			"translations/ludusludorum-low-prep-2-tarterian-highway",
			"translations/ludusludorum-low-prep-3-sandbox-campaign",
			"translations/ludusludorum-glen-cooks-goblin-recon",
			"translations/ludusludorum-low-prep-5-arena",
			"translations/ludusludorum-low-prep-6-blending-scenarios"
		]
	},
	{
		name: "Практический политеизм",
		chapters: [
			"translations/practical-polytheism-part-i-knowledge",
			"translations/practical-polytheism-part-ii-practice",
			"translations/practical-polytheism-part-iii-polling-the-gods",
			"translations/practical-polytheism-part-iv-little-gods-and-big-people"
		]
	},
	{
		name: "Удовольствия OSR",
		unnumbered: true,
		chapters: [
			"translations/pleasures-of-osr-emergent-story-and-open-worlds",
			"translations/pleasures-of-osr-secrecy-and-discovery"
		]
	},
	{
		name: "Романтическое фэнтези заново",
		chapters: [
			"translations/romantic-fantasy-revisited-1",
			"translations/romantic-fantasy-revisited-2",
			"translations/romantic-fantasy-revisited-3",
			"translations/romantic-fantasy-revisited-4"
		]
	},
	{
		name: "Как играть драконорождённым в Забытых Королевствах",
		chapters: [
			"translations/slushlush-playing-a-dragonborn-forgotten-realms-part-1",
			"translations/slushlush-playing-a-dragonborn-forgotten-realms-part-2",
			"translations/slushlush-playing-a-dragonborn-realms-part-3-next-generation"
		]
	},
	{
		name: "Сферы влияния",
		unnumbered: true,
		chapters: [
			"translations/sphere-of-influence-introduction",
			"translations/sphere-of-influence-neverwinter",
			"translations/sphere-of-influence-silverymoon",
			"translations/sphere-of-influence-waterdeep",
			"translations/sphere-of-influence-misty-forest"
		]
	},
	{
		name: "Тотальное полководчество",
		labels: ["1", "2", "3a", "3b", "3c"],
		chapters: [
			"translations/total-generalship-part-i-reports",
			"translations/total-generalship-part-ii-commands",
			"translations/total-generalship-part-iiia-discipline",
			"translations/total-generalship-part-iiib-officers",
			"translations/total-generalship-part-iiic-morale-and-cohesion"
		]
	},
	{
		name: "Класс искусника",
		labels: ["0", "1", "2", "3", "4", "5", "6", "7"],
		chapters: [
			"translations/tribality-artificer-class-part-zero",
			"translations/tribality-artificer-class-part-one",
			"translations/tribality-artificer-class-part-two",
			"translations/tribality-artificer-class-part-three",
			"translations/tribality-artificer-class-part-four",
			"translations/tribality-artificer-class-part-five",
			"translations/tribality-artificer-class-part-six",
			"translations/tribality-artificer-class-part-seven"
		]
	},
	{
		name: "Класс варвара",
		chapters: [
			"translations/tribality-barbarian-class-part-one",
			"translations/tribality-barbarian-class-part-two",
			"translations/tribality-barbarian-class-part-three"
		]
	},
	{
		name: "Класс барда",
		chapters: [
			"translations/tribality-bard-class-part-one",
			"translations/tribality-bard-class-part-two",
			"translations/tribality-bard-class-part-three",
			"translations/tribality-bard-class-part-four",
			"translations/tribality-bard-class-part-five",
			"translations/tribality-bard-class-part-six",
			"translations/tribality-bard-class-part-seven"
		]
	},
	{
		name: "Класс друида",
		chapters: [
			"translations/tribality-druid-class-part-one",
			"translations/tribality-druid-class-part-two",
			"translations/tribality-druid-class-part-three",
			"translations/tribality-druid-class-part-four",
			"translations/tribality-druid-class-part-five",
			"translations/tribality-druid-class-part-six"
		]
	},
	{
		name: "Класс воина",
		chapters: [
			"translations/tribality-fighter-class-part-one",
			"translations/tribality-fighter-class-part-two",
			"translations/tribality-fighter-class-part-three",
			"translations/tribality-fighter-class-part-four",
			"translations/tribality-fighter-class-part-five",
			"translations/tribality-fighter-class-part-six",
			"translations/tribality-fighter-class-part-seven",
			"translations/tribality-fighter-class-part-eight",
			"translations/tribality-fighter-class-part-nine",
			"translations/tribality-fighter-class-part-ten",
			"translations/tribality-fighter-class-part-eleven",
			"translations/tribality-fighter-class-part-twelve",
			"translations/tribality-fighter-class-part-thirteenth-age",
			"translations/tribality-fighter-class-part-fourteen"
		]
	},
	{
		name: "Класс монаха",
		chapters: [
			"translations/tribality-monk-class-part-one",
			"translations/tribality-monk-class-part-two",
			"translations/tribality-monk-class-part-three",
			"translations/tribality-monk-class-part-four",
			"translations/tribality-monk-class-part-five",
			"translations/tribality-monk-class-part-six",
			"translations/tribality-monk-class-part-seven",
			"translations/tribality-monk-class-part-eight",
			"translations/tribality-monk-class-part-nine"
		]
	},
	{
		name: "Класс паладина",
		chapters: [
			"translations/tribality-paladin-class-part-one",
			"translations/tribality-paladin-class-part-two",
			"translations/tribality-paladin-class-part-three",
			"translations/tribality-paladin-class-part-four",
			"translations/tribality-paladin-class-part-five",
			"translations/tribality-paladin-class-part-six",
			"translations/tribality-paladin-class-part-seven"
		]
	},
	{
		name: "Псионика",
		chapters: [
			"translations/tribality-psionics-part-one",
			"translations/tribality-psionics-part-two",
			"translations/tribality-psionics-part-three",
			"translations/tribality-dark-sun-psionics",
			"translations/tribality-psionics-part-five",
			"translations/tribality-psionics-part-six",
			"translations/tribality-psionics-part-seven",
			"translations/tribality-psionics-part-eight"
		]
	},
	{
		name: "Класс рейнджера",
		chapters: [
			"translations/tribality-ranger-class-part-one",
			"translations/tribality-ranger-class-part-two",
			"translations/tribality-ranger-class-part-three",
			"translations/tribality-ranger-class-part-four",
			"translations/tribality-ranger-class-part-five",
			"translations/tribality-ranger-class-part-six",
			"translations/tribality-ranger-class-part-seven",
			"translations/tribality-ranger-class-part-eight"
		]
	},
	{
		name: "Класс плута",
		chapters: [
			"translations/tribality-rogue-class-part-one",
			"translations/tribality-rogue-class-part-two",
			"translations/tribality-rogue-class-part-three",
			"translations/tribality-rogue-class-part-four",
			"translations/tribality-rogue-class-part-five",
			"translations/tribality-rogue-class-part-six"
		]
	},
	{
		name: "Класс ша’ира",
		chapters: [
			"translations/tribality-shair-part-one-and-only",
			"translations/tribality-shair-class-part-two"
		]
	},
	{
		name: "Unearthed Arcana · Разбор искусника",
		chapters: [
			"translations/tribality-unearthed-arcana-artificer-breakdown",
			"translations/tribality-unearthed-arcana-artificer-breakdown-part-two"
		]
	},
	{
		name: "Класс колдуна",
		labels: ["0", "1", "2", "3"],
		chapters: [
			"translations/tribality-warlock-class-part-zero",
			"translations/tribality-warlock-class-part-one",
			"translations/tribality-warlock-class-part-two",
			"translations/tribality-warlock-class-part-three"
		]
	},
	{
		name: "Класс военачальника",
		chapters: [
			"translations/tribality-warlord-class-part-one",
			"translations/tribality-warlord-class-part-two",
			"translations/tribality-warlord-class-part-three",
			"translations/tribality-warlord-class-part-four",
			"translations/tribality-warlord-class-part-five",
			"translations/tribality-warlord-class-part-six"
		]
	},
	{
		name: "Гексовое проектирование кампании",
		chapters: [
			"translations/welsh-piper-hex-based-campaign-design-1",
			"translations/welsh-piper-hex-based-campaign-design-2"
		]
	},
	{
		name: "Киноимпульсы",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-film-banging-agendas-and-bangs",
			"translations/alexandrian-film-banging-alien",
			"translations/alexandrian-film-banging-the-matrix"
		]
	},
	{
		name: "Не готовьте сюжеты",
		contents: "translations/alexandrian-gamemastery-101#проектирование-приключений",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-dont-prep-plots",
			"translations/alexandrian-principles-of-rpg-villainy",
			"translations/alexandrian-dont-prep-plots-tools-not-contingencies",
			"translations/alexandrian-scenario-timelines"
		]
	},
	{
		name: "Eternal Lies",
		contents: "translations/alexandrian-eternal-lies-remix",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-ucla-lot",
			"translations/alexandrian-eternal-lies-books-of-the-los-angeles-cult-cults-library-part-1",
			"translations/alexandrian-eternal-lies-bangkok",
			"translations/alexandrian-eternal-lies-savitrees-research",
			"translations/alexandrian-eternal-lies-severn-valley",
			"translations/alexandrian-eternal-lies-ethiopia",
			"translations/alexandrian-eternal-lies-malta",
			"translations/alexandrian-eternal-lies-addendum-hotels",
			"translations/alexandrian-eternal-lies-addendum-local-newspapers"
		]
	},
	{
		name: "Модули состояния кампании",
		contents: "translations/alexandrian-smart-prep-4-campaign-status-documents#модули-состояния-кампании",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-campaign-status-dungeon-status",
			"translations/alexandrian-campaign-status-restocking-checklists",
			"translations/alexandrian-campaign-status-event-fallout",
			"translations/alexandrian-campaign-status-correspondence",
			"translations/alexandrian-campaign-status-trackers",
			"translations/alexandrian-campaign-status-continuity-notes",
			"translations/alexandrian-campaign-status-supporting-cast",
			"translations/alexandrian-campaign-status-trinity-toolbox"
		]
	},
	{
		name: "Расследование тайн",
		contents: "translations/alexandrian-gamemastery-101#проведение-детективных-сценариев",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-running-detectives-zero-result",
			"translations/alexandrian-running-mysteries-returning-to-scene-crime",
			"translations/alexandrian-running-mysteries-enigma",
			"translations/alexandrian-running-mysteries-two-types-leads",
			"translations/alexandrian-running-mysteries-hints",
			"translations/alexandrian-running-mysteries-proactive-nodes",
			"translations/alexandrian-running-mysteries-background-revelations"
		]
	},
	{
		name: "Настоящее управление кампанией",
		contents: "translations/angry-gm-true-campaign-managery",
		labels: ["Введение", "Опыт I", "Опыт II", "Смерть II"],
		chapters: [
			"translations/angrygm-true-mechanical-managery",
			"translations/angrygm-true-mechanical-managery-experience-and-advancement-systems",
			"translations/angrygm-true-mechanical-managery-experience-and-advancement-systems-ii",
			"translations/angrygm-true-mechanical-managery-when-death-comes-calling-ii"
		]
	},
	{
		name: "Игра на выживание",
		chapters: [
			"translations/ravenswing-the-survival-game",
			"translations/ravenswing-survival-game-fantasy"
		]
	},
	{
		name: "Core d20 RPG · Обновления правил",
		unnumbered: true,
		chapters: [
			"core-d20/cored20rpg-v0015-25052023",
			"core-d20/cored20rpg-v0016-02062023",
			"core-d20/cored20rpg-v0017-07072023",
			"core-d20/cored20rpg-v0020-18092023",
			"core-d20/cored20rpg-v0024-30102023",
			"core-d20/cored20rpg-v0026-01032024"
		]
	},
	{
		name: "Мастер-архитектор",
		unnumbered: true,
		chapters: [
			"translations/critical-hits-the-architect-dm-give-it-some-structure",
			"translations/critical-hits-the-architect-dm-open-spaces-design-toolbox",
			"translations/critical-hits-architect-dm-negative-space-in-dungeons",
			"translations/critical-hits-architect-dm-how-to-improvise-fantasy-buildings",
			"translations/critical-hits-architect-dm-structural-dungeon-design"
		]
	},
	{
		name: "Гексоследование",
		unnumbered: true,
		chapters: [
			"translations/inkwell-hexplorations-settlements",
			"translations/inkwell-hexplorations-village-basics",
			"translations/inkwell-hexplorations-village",
			"translations/inkwell-hexplorations-village-secrets",
			"translations/inkwell-hexplorations-city-town-attractions",
			"translations/inkwell-hexplorations-commoner-house",
			"translations/inkwell-hexplorations-church",
			"translations/inkwell-hexplorations-shrine",
			"translations/inkwell-hexplorations-wizards-tower",
			"translations/inkwell-hexplorations-fort-stronghold",
			"translations/inkwell-hexplorations-frontier-fort",
			"translations/inkwell-hexplorations-great-wall",
			"translations/inkwell-hexplorations-lighthouses",
			"translations/inkwell-hexplorations-logging-camp",
			"translations/inkwell-hexplorations-mines",
			"translations/inkwell-hexplorations-observatory",
			"translations/inkwell-hexplorations-magic-gates",
			"translations/inkwell-hexplorations-floating-castles",
			"translations/inkwell-hexplorations-shipwrecks",
			"translations/inkwell-hexplorations-tomb",
			"translations/inkwell-hexplorations-tombs-redux"
		]
	},
	{
		name: "Глубокое погружение",
		unnumbered: true,
		chapters: [
			"translations/dumpstat-deep-dive-the-gnoll",
			"translations/dump-stat-deep-dive-fireball-spell",
			"translations/dumpstat-deep-dive-history-of-bigby",
			"translations/deep-dive-the-quaggoth",
			"translations/dump-stat-deep-dive-barbarian-class",
			"translations/dumpstat-deep-dive-wizard-class",
			"translations/dumpstat-deep-dive-druid-class",
			"translations/deep-dive-cleric-class",
			"translations/dumpstat-deep-dive-warlock-class",
			"translations/dumpstat-deep-dive-rogue-class",
			"translations/dumpstat-deep-dive-ranger-class",
			"translations/dump-stat-deep-dive-the-kobold",
			"translations/deep-dive-the-warforged",
			"translations/deep-dive-red-wizards-of-thay",
			"translations/dumpstat-deep-dive-the-lich",
			"translations/dumpstat-deep-dive-orcus",
			"translations/dumpstat-deep-dive-the-mind-flayer",
			"translations/deep-dive-the-tressym",
			"translations/deep-dive-the-wight",
			"translations/dumpstat-deep-dive-the-shield-guardian"
		]
	},
	{
		name: "Поговорим о тактике",
		unnumbered: true,
		chapters: [
			"translations/dumpstat-tactics-surprise",
			"translations/dumpstat-tactics-utilizing-cover",
			"translations/dumpstat-tactics-outside-the-box"
		]
	},
	{
		name: "Заклинания сквозь эпохи",
		unnumbered: true,
		chapters: [
			"translations/delta-spells-through-ages-fireball",
			"translations/delta-spells-through-ages-polymorph",
			"translations/delta-spells-through-the-ages-contact-other-plane",
			"translations/delta-spells-through-ages-teleport",
			"translations/delta-spells-through-ages-invisible-stalker",
			"translations/delta-spells-through-ages-project-image",
			"translations/delta-spells-through-ages-wizard-eye",
			"translations/delta-spells-through-ages-protection-from-evil",
			"translations/delta-spells-through-ages-remove-curse"
		]
	},
	{
		name: "Впечатления от OD&D",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-reactions-to-odd",
			"translations/alexandrian-reactions-to-odd-the-ur-game",
			"translations/alexandrian-reactions-to-odd-prime-requisites",
			"translations/alexandrian-reactions-to-odd-encounter-probability",
			"translations/alexandrian-check-this-out-turn-undead-in-blackmoor",
			"translations/alexandrian-reactions-to-odd-arnesons-machines",
			"translations/reactions-to-odd-gods-clerics-alexandrian-translate"
		]
	},
	{
		name: "Случайное миростроение",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-creating-noble-titles",
			"translations/alexandrian-nation-in-history",
			"translations/alexandrian-cultural-penumbra",
			"translations/alexandrian-historical-tidbits",
			"translations/alexandrian-coins-currency",
			"translations/alexandrian-keeping-faith",
			"translations/alexandrian-random-worldbuilding-tournaments",
			"translations/alexandrian-random-worldbuilding-fast-furious-homebrewing",
			"translations/alexandrian-random-worldbuilding-fantastical-nations",
			"translations/alexandrian-random-worldbuilding-fantastical-scars",
			"translations/alexandrian-random-worldbuilding-magical-domestication",
			"translations/alexandrian-use-beyond-use"
		]
	},
	{
		name: "Случайный совет по D&D",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-random-dd-tip-party-size",
			"translations/alexandrian-random-dd-tip-npc-spell-lists",
			"translations/alexandrian-random-dd-tip-inverting-challenge",
			"translations/alexandrian-random-dd-tip-reactions-relationships",
			"translations/alexandrian-random-dd-tip-better-passive-perception",
			"translations/alexandrian-random-dd-tip-rolling-treasure-2024",
			"translations/alexandrian-random-dd-tip-acrobatics-vs-athletics"
		]
	},
	{
		name: "Непроверенные правила 5e",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-5e-situational-advantage",
			"translations/alexandrian-untested-5e-hydroid-monsters",
			"translations/alexandrian-untested-5e-called-shots",
			"translations/alexandrian-untested-5e-streamlined-skills",
			"translations/alexandrian-untested-5e-fighting-kaiju",
			"translations/alexandrian-untested-5e-advanced-resting",
			"translations/alexandrian-untested-5e-dynamic-save-responses"
		]
	},
	{
		name: "Непроверенные правила",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-untested-the-local-magic-market",
			"translations/alexandrian-untested-super-simple-ability-score-damage",
			"translations/alexandrian-untested-surprise-damage-threshold",
			"translations/alexandrian-untested-d20-piggybacking",
			"translations/alexandrian-untested-loot-damage",
			"translations/alexandrian-untested-hardcore-opportunity-attacks",
			"translations/alexandrian-untested-open-table-headlines"
		]
	},
	{
		name: "Мысль дня",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-ivory-tower-design",
			"translations/alexandrian-thought-of-the-day-the-design-history-of-saving-throws",
			"translations/alexandrian-thought-of-the-day-history-of-rpg-mechanical-design",
			"translations/alexandrian-thought-of-the-day-blue-doors-of-ptolus",
			"translations/alexandrian-quarterbacking-in-co-op-games",
			"translations/alexandrian-why-dd",
			"translations/alexandrian-campaigns-adventures-modules"
		]
	},
	{
		name: "Игровые структуры · Дополнения",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-game-structures-addendum-katanas-trenchcoats",
			"translations/alexandrian-game-structures-addendum-system-matters"
		]
	},
	{
		name: "Ксандрирование подземелья · Дополнения",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-xandering-the-dungeon-addendum-dungeon-level-connections",
			"translations/alexandrian-xandering-the-dungeon-addendum-xandering-on-the-small-scale",
			"translations/alexandrian-how-to-use-melan-diagram"
		]
	},
	{
		name: "Искусство темпа · Дополнения",
		contents: "translations/alexandrian-index#искусство-темпа",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-art-of-pacing-how-not-to-frame-a-scene",
			"translations/alexandrian-art-of-pacing-prepping-bangs",
			"translations/alexandrian-art-of-pacing-running-awesome-scenes"
		]
	},
	{
		name: "Инструменты гекскраула в D&D 5e",
		contents: "translations/alexandrian-index#дополнения-и-инструменты",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-hexcrawl-5e-tools",
			"translations/alexandrian-hexcrawl-5e-specialised-tables-of-encounters",
			"translations/alexandrian-hexcrawl-5e-rumor-tables",
			"translations/alexandrian-hexcrawl-5e-tools-distance",
			"translations/alexandrian-hexcrawl-5e-link-hexes",
			"translations/alexandrian-hexcrawl-5e-errata-random-encounters"
		]
	},
	{
		name: "Мегаподземелья",
		contents: "translations/alexandrian-index#цикл-мегаподземелья",
		unnumbered: true,
		chapters: [
			"translations/alexandrian-opening-your-game-table",
			"translations/alexandrian-re-running-the-megadungeon",
			"translations/alexandrian-treasure-maps-the-unknown",
			"translations/alexandrian-keep-on-the-borderlands-factions"
		]
	}
];

// Another version of the same chapter must never become the next step.
export const alternativeChapters: Record<string, string> = {
	"core-d20/mysli-vsluh-dnevnik-razrabotchka-srazhenie-1": "core-d20/mysli-vsluh-dnevnik-razrabotchika-srazhenie-1",
	"core-d20/mysli-vsluh-dnevnik-razrabotki-snaryazhenie-chast-1": "core-d20/design-diary-equipment-1",
	"translations/art-of-war-making-plans": "articles/art-of-war-making-plans",
	"forgotten-realms/voprosy-i-otvety-eda-grinvuda-noyabr-2018-22": "translations/ed-greenwood-questions-11-2018-2",
	"translations/alexandrian-hexcrawl": "translations/alexandrian-hexcrawl-1",
	"translations/alexandrian-dont-13": "translations/alexandrian-gm-dont-list-13-boxed-text-pitfalls",
	"translations/alexandrian-dont-15": "translations/alexandrian-gm-dont-list-15-railroaders-fallacy",
	"translations/translate-how-to-play-open-world-angry-gm": "translations/angrygm-angry-open-world",
	"translations/alexandrian-campaign-status-module-correspondence": "translations/alexandrian-campaign-status-correspondence",
	"translations/alexandrian-campaign-status-module-dungeon-status": "translations/alexandrian-campaign-status-dungeon-status",
	"translations/alexandrian-campaign-status-module-event-fallout": "translations/alexandrian-campaign-status-event-fallout",
	"translations/alexandrian-campaign-status-module-restocking-checklists": "translations/alexandrian-campaign-status-restocking-checklists",
	"translations/iskusstvo-rulingov-chast-i": "translations/alexandrian-art-of-rulings-1",
	"translations/iskusstvo-rulingov-chast-ii": "translations/alexandrian-art-of-rulings-2",
	"translations/iskusstvo-rulingov-chast-iii": "translations/alexandrian-art-of-rulings-3",
	"translations/iskusstvo-rulingov-chast-iv": "translations/alexandrian-art-of-rulings-4",
	"translations/iskusstvo-rulingov-chast-v": "translations/alexandrian-art-of-rulings-5",
	"translations/iskusstvo-rulingov-chast-vi": "translations/alexandrian-art-of-rulings-6",
	"translations/iskusstvo-rulingov-chast-vii": "translations/alexandrian-art-of-rulings-7",
	"translations/iskusstvo-rulingov-chast-ix": "translations/alexandrian-art-of-rulings-part-9-narrating-outcome",
	"translations/iskusstvo-rulingov-chast-x": "translations/alexandrian-art-of-rulings-10-fortune-positioning",
	"translations/alexandrian-ask9": "translations/alexandrian-ask-9-advanced-rulings-5e",
	"translations/iskusstvo-rulingov-chast-xiv": "translations/alexandrian-art-of-rulings-14-group-actions",
	"translations/alexandrian-random-worldbuilding-creating-noble-titles": "translations/alexandrian-creating-noble-titles",
	"translations/alexandrian-random-tips-distance-of-encounters": "translations/alexandrian-encounter-distance",
	"translations/alexandrian-random-gm-advice-not-expected-plot-hooks": "translations/alexandrian-surprising-scenario-hooks",
	"translations/alexandrian-5e-dynamic-responses-for-saving-throws": "translations/alexandrian-untested-5e-dynamic-save-responses",
	"translations/alexandrian-5e-improved-rest": "translations/alexandrian-untested-5e-advanced-resting",
	"translations/always-tell-me-about-chances": "translations/angrygm-redesigning-random-encounters-1",
	"translations/anfgrygm-no-random-no-encouhter-changing-the-core-angry-gm": "translations/angrygm-redesigning-random-encounters-2",
	"translations/alexandrian-game-structures-system-matter": "translations/alexandrian-game-structures-addendum-system-matters",
	"translations/alexandrian-hexcrawl-tool-tracks": "translations/alexandrian-hexcrawl-5e-tools"
};
