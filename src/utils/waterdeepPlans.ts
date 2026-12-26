import type { Grade } from "./waterdeepBuildings";

type House = { grade: Grade; floors: number; cellar: boolean; use: number };

// The indices follow the die results in the article. A repeated result keeps its weight.
const purposes = {
	A: ["villa", "temple", "palace", "council"],
	B: ["warehouse", "warehouse", "office", "office", "inn", "inn", "flatsShop", "officeHome", "villa", "villa"],
	C: ["warehouse", "shopOffice", "flatsShop", "shopStore", "inn", "inn", "mixed", "mixed", "flats", "flats"],
	D: ["warehouse", "warehouse", "warehouse", "warehouse", "home", "inn", "shop", "office", "flats", "rentalStore"]
} as const;

export function footprint(house: House, seed: number) {
	const kind = purposes[house.grade][house.use - 1];
	const [span, step] = { A: [50, 10], B: [30, 5], C: [20, 5], D: [15, 3] }[house.grade];
	const wide = kind === "warehouse" || kind === "temple";
	return {
		width: span + step * ((seed % 3) + Number(wide)),
		depth: span + step * (1 + (Math.floor(seed / 3) % 4) + Number(wide))
	};
}

const sets = {
	storage: ["Основной склад", "Приёмка", "Кладовая", "Весовая", "Счётная", "Инвентарь"],
	shop: ["Торговый зал", "Запас товара", "Касса", "Мастерская", "Упаковка", "Кабинет хозяина"],
	office: ["Приёмная", "Кабинет", "Архив", "Писцы", "Переговорная", "Касса"],
	home: ["Общая комната", "Спальня", "Кухня", "Кладовая", "Детская", "Умывальня"],
	inn: ["Обеденный зал", "Кухня", "Комната хозяина", "Буфет", "Моечная", "Кладовая"],
	rooms: ["Комната постояльца", "Комната постояльца", "Умывальня", "Бельевая"],
	flats: ["Квартира", "Квартира", "Кухня", "Квартира", "Умывальня"],
	villa: [
		"Парадная гостиная",
		"Столовая",
		"Кухня",
		"Кабинет",
		"Гардеробная",
		"Комната прислуги",
		"Галерея",
		"Музыкальный салон",
		"Буфетная"
	],
	suite: [
		"Покои хозяев",
		"Спальня",
		"Гардеробная",
		"Купальня",
		"Библиотека",
		"Спальня",
		"Игровая",
		"Гостевая спальня",
		"Будуар"
	],
	palace: [
		"Зал аудиенций",
		"Зал совета",
		"Караульная",
		"Канцелярия",
		"Оружейная",
		"Приёмная",
		"Зал послов",
		"Картографическая"
	],
	temple: ["Зал молитв", "Святилище", "Ризница", "Часовня", "Комната жреца", "Хранилище", "Алтарная", "Архив"],
	clergy: ["Скрипторий", "Келья", "Библиотека", "Келья", "Трапезная"],
	council: ["Зал собраний", "Канцелярия", "Гардеробная", "Архив", "Караульная"],
	cellar: ["Погреб", "Припасы", "Дровяная", "Кладовая", "Мастерская"],
	vault: ["Сокровищница", "Караульная", "Хранилище", "Запасы", "Кладовая"],
	crypt: ["Крипта", "Усыпальница", "Хранилище реликвий", "Часовня"],
	lease: ["Жилая комната", "Кладовая внаём", "Кухня", "Спальня"]
};

function program({ grade, use, floors }: House, floor: number): keyof typeof sets {
	const kind = purposes[grade][use - 1];
	if (!floor) {
		if (kind === "temple") return "crypt";
		if (grade === "A" || kind === "villa") return "vault";
		if (kind === "warehouse" || kind === "shopStore") return "storage";
		return "cellar";
	}
	switch (kind) {
		case "warehouse":
			return "storage";
		case "villa":
			return floor === 1 ? "villa" : "suite";
		case "palace":
			return floor === 1 ? "palace" : "suite";
		case "temple":
			return floor === 1 ? "temple" : "clergy";
		case "council":
			return floor === 1 ? "council" : "office";
		case "inn":
			return floor === 1 && floors > 1 ? "inn" : "rooms";
		case "flatsShop":
			return floor === 1 ? "shop" : "flats";
		case "officeHome":
			return floor === 1 ? "office" : "home";
		case "shopOffice":
			return floor === 1 ? "shop" : "office";
		case "shopStore":
			return floor === 1 ? "shop" : "storage";
		case "mixed":
			return floor === 1 ? "shop" : floor === floors ? "home" : "office";
		case "rentalStore":
			return "lease";
		default:
			return kind;
	}
}

export type Room = {
	x: number;
	y: number;
	w: number;
	h: number;
	name: string;
	right: boolean;
	door: number;
	furniture: string;
};

function furniture(name: string) {
	if (/склад|[Кк]ладовая|товара|Припасы|Запасы|Приёмка|Хранилище|Дровяная|Инвентарь/.test(name)) return "crates";
	if (/Спальня|Квартира|постояльца|Покои|Келья|Детская/.test(name)) return "bed";
	if (/Архив|Библиотека|Гардероб|Ризница|Бельевая/.test(name)) return "shelves";
	if (/Торговый|Касса|Буфет|Кухня|Весовая/.test(name)) return "counter";
	if (/Крипта|Усыпальница|молитв|Часовня|Святилище/.test(name)) return "altar";
	return "table";
}

// A full-depth passage connects the street to one fixed stair core. Every room
// opens to the passage below the stair landing, including on the cellar level.
export function floorPlan(house: House, width: number, depth: number, floor: number, seed: number) {
	const kind = program(house, floor);
	const names = [...sets[kind]];
	const grand = house.grade === "A";
	const mainHall = ["storage", "temple", "council", "palace", "shop", "inn", "villa"].includes(kind);
	const hall = Math.min(width * 0.32, grand ? 10 : house.grade === "D" ? 5 : 7);
	const stair = house.cellar || house.floors > 1 ? Math.min(depth * 0.42, hall * 1.65) : 0;
	const free = width - hall;
	const twoSides = free >= (house.grade === "D" ? 17 : 21);
	const left = twoSides ? Math.round(free * (0.52 + (Math.floor(seed / 2) % 4) * 0.04)) : free;
	const mirrored = seed % 2 === 1;
	const rooms: Room[] = [];
	const doorSize = Math.min(3.5, depth * 0.15, hall * 0.65);
	const passage = depth - stair;
	const split = (right: boolean) => {
		const w = right ? free - left : left;
		const x = right ? left + hall : 0;
		const spacing = right ? 10 : mainHall ? 18 : house.grade === "D" ? 9 : 12;
		const limit = !right && mainHall ? (kind === "storage" ? 1 : 2) : grand ? 5 : 6;
		const count = Math.min(limit, Math.max(1, Math.floor((passage + 3) / spacing)));
		const stride = passage / count;
		let bottom = depth;
		for (let j = 0; j < count; j++) {
			const wobble = (((seed + 3 * floor + 2 * j + Number(right)) % 5) - 2) * 0.055;
			const y = j === count - 1 ? 0 : depth - (j + 1 + wobble) * stride;
			const h = bottom - y;
			const door = (Math.max(y, stair) + bottom) / 2;
			rooms.push({ x, y, w, h, right, door, name: "", furniture: "" });
			bottom = y;
		}
	};
	split(false);
	if (twoSides) split(true);
	// In a shallow single-storey building different uses can share the main room.
	if (kind === "shop" && house.floors === 1 && purposes[house.grade][house.use - 1] !== "shop") {
		names[1] = purposes[house.grade][house.use - 1] === "shopOffice" ? "Контора" : "Жилая комната";
	}
	if (kind === "home" && house.floors === 2 && purposes[house.grade][house.use - 1] === "mixed") names[1] = "Контора";
	if (kind === "office" && house.floors === 1 && purposes[house.grade][house.use - 1] === "officeHome")
		names[1] = "Жилая комната";
	if (kind === "storage" && house.grade === "B" && house.use <= 2)
		names[0] = house.use === 1 ? "Склад с подъёмником" : "Склад с лебёдкой";
	if (rooms.length === 1) {
		if (kind === "lease") names[0] = "Жильё с кладовой";
		if (kind === "shop" && house.floors === 1 && house.grade !== "D") names[0] = "Лавка и " + names[1].toLowerCase();
		if (kind === "office" && house.floors === 1 && purposes[house.grade][house.use - 1] === "officeHome")
			names[0] = "Контора с жильём";
		if (kind === "home" && house.floors === 2 && purposes[house.grade][house.use - 1] === "mixed")
			names[0] = "Контора и квартира";
	}
	const extra =
		kind === "rooms"
			? "Комната постояльца"
			: kind === "flats"
				? "Квартира"
				: kind === "office"
					? "Рабочий кабинет"
					: kind === "clergy"
						? "Келья"
						: kind === "crypt"
							? "Усыпальница"
							: kind === "suite" || kind === "home"
								? "Гостевая спальня"
								: kind === "council"
									? "Комната совещаний"
									: "Кладовая";
	rooms.forEach((room, i) => {
		room.name = names[i] ?? extra;
		room.furniture = furniture(room.name);
	});
	return { width, depth, rooms, hall, left, stair, doorSize, mirrored, kind };
}
