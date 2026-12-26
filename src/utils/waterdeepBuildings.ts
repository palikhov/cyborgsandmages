// City System, pp. 10–11. The two Castle Ward entries differ only in price.
export const wards = [
	{ name: "Портовый", b: 1, c: 6, shift: -1, premium: 0 },
	{ name: "Южный", b: 4, c: 7, shift: -1, premium: 2 },
	{ name: "Торговый", b: 3, c: 7, shift: 0, premium: 5 },
	{ name: "Замковый, южнее замка", b: 4, c: 8, shift: 0, premium: 10 },
	{ name: "Замковый, севернее замка", b: 4, c: 8, shift: 0, premium: 20 },
	{ name: "Северный", b: 6, c: 10, shift: 1, premium: 25 },
	{ name: "Морской", b: 7, c: 10, shift: 1, premium: 40 }
];
export const streets = [
	{ name: "Грунтовая", premium: 0 },
	{ name: "Бревенчатый настил", premium: 5 },
	{ name: "Булыжная мостовая", premium: 10 },
	{ name: "Главная мощёная улица", premium: 25 }
];

// Steven Schend, Property Values in Waterdeep. One lot and one standard floor.
export const classes = {
	A: { name: "Уникальная постройка", side: 50, land: 10000, used: 5000, fresh: 7500 },
	B: { name: "Крупное здание", side: 30, land: 4000, used: 2000, fresh: 2400 },
	C: { name: "Рядовой дом", side: 30, land: 2000, used: 1000, fresh: 1500 },
	D: { name: "Малая постройка", side: 18, land: 1000, used: 500, fresh: 750 }
};
export type Grade = keyof typeof classes;
export const conditions = [
	{ name: "Заброшено", value: 20, idle: 6, rentable: false },
	{ name: "Ветхое", value: 50, idle: 3, rentable: true },
	{ name: "Изношено", value: 80, idle: 1, rentable: true },
	{ name: "Хорошее", value: 100, idle: 0, rentable: true },
	{ name: "Стройка или капремонт", value: 60, idle: 4, rentable: false },
	{ name: "Как новое", value: 110, idle: 0, rentable: true }
];
export const uses = {
	A: ["Дворянская вилла", "Большой храм", "Городской дворец", "Дом собраний"],
	B: [
		"Склад с подъёмником",
		"Склад с лебёдкой",
		"Конторы компании",
		"Конторы торгового дома",
		"Меблированные комнаты",
		"Меблированные комнаты",
		"Лавка с квартирами",
		"Контора с квартирой",
		"Дом дворянской семьи",
		"Дом одного из дворян"
	],
	C: [
		"Склад",
		"Лавки с конторами",
		"Лавки с квартирой",
		"Лавка со складом наверху",
		"Меблированные комнаты",
		"Меблированные комнаты",
		"Лавка, контора и квартира",
		"Лавка, контора и квартира",
		"Многоквартирный дом",
		"Многоквартирный дом"
	],
	D: [
		"Склад",
		"Склад",
		"Склад",
		"Склад",
		"Дом одной семьи",
		"Меблированные комнаты",
		"Лавка",
		"Контора",
		"Дом на несколько семей",
		"Дом с кладовой внаём"
	]
};
export function footprint({ grade, use }: { grade: Grade; use: number }, seed = Math.floor(Math.random() * 12)) {
	const [span, step] = { A: [50, 10], B: [30, 5], C: [20, 5], D: [15, 3] }[grade];
	// Temples and warehouses get an extra step in each dimension.
	const wide = grade === "A" ? use === 2 : use <= { B: 2, C: 1, D: 4 }[grade];
	return {
		width: span + step * ((seed % 3) + Number(wide)),
		depth: span + step * (1 + (Math.floor(seed / 3) % 4) + Number(wide))
	};
}

export function business(grade: Grade, use: number) {
	return grade === "A" ? false : grade === "D" ? use !== 5 && use !== 9 : use <= 8;
}

// A is a bespoke addition, available only by explicit choice. Keep district odds unchanged.
export function generate(
	ward: number,
	die = (sides: number) => 1 + Math.floor(Math.random() * sides),
	selected?: Grade
) {
	const { b, c, shift } = wards[ward];
	const roll = selected ? 0 : die(10);
	const grade: Grade = selected ?? (roll <= b ? "B" : roll <= c ? "C" : "D");
	const height = die(grade === "B" ? 8 : 4);
	const state = die(8);
	const use = die(uses[grade].length);
	const floors =
		grade === "A" ? height + 1 : grade === "B" ? ((height - 1) % 4) + 1 : grade === "C" ? [2, 3, 3, 2][height - 1] : 1;
	const cellar = grade === "A" || (grade === "B" ? height > 4 : grade === "C" ? height > 2 : height === 3);
	const tower = grade === "D" && height === 4 ? "Надстройка." : grade === "B" && height === 8 ? "Возможна башня." : "";
	const watch = grade === "C" && use === 4 ? die(4) : 0;
	const note = watch ? (watch % 2 ? "Ночью дежурит сторож." : "Хозяин живёт наверху.") : "";
	return {
		grade,
		use,
		floors,
		cellar,
		tower,
		note,
		title: uses[grade][use - 1],
		wear: [0, 0, 1, 2, 2, 3, 3, 4, 5, 5][state + shift],
		commercial: business(grade, use),
		rolls: [...(roll ? [roll] : []), height, state, use, ...(watch ? [watch] : [])]
	};
}

export function example() {
	const dice = [5, 3, 4, 7];
	return generate(2, () => dice.shift()!);
}

export const defaults = { rate: 1, share: 100, upkeep: 2, other: 0, tax: 0.75 };
export const sqm = 0.09290304;
export const repairRate = (wear: number) => Math.max(0, 100 - conditions[wear].value);

type Estimate = typeof defaults & {
	ward: number;
	street: number;
	grade: Grade;
	wear: number;
	plot: number;
	space: number;
	repair: number;
	idle: number;
	fixedTax?: number;
};

// The area, condition, repairs and operating budget are campaign rules.
// All areas are in square feet. Round only when displaying the final amounts.
export function estimate(p: Estimate & { commercial: boolean }) {
	const { side, land, used, fresh } = classes[p.grade];
	const state = conditions[p.wear];
	const k = ((100 + wards[p.ward].premium) * (100 + streets[p.street].premium)) / 10000;
	const lot = ((land * p.plot) / (side * side)) * k;
	const fee = p.commercial ? lot * 0.07 : 0;
	const units = p.space / (side * side);
	const full = used * units * k;
	const building = (full * state.value) / 100;
	const works = fresh * units * k;
	const purchase = lot + building + fee;
	const construction = lot + works + fee;
	const repair = (works * p.repair) / 100;
	const upkeep = (works * p.upkeep) / 100;
	const tax = p.fixedTax ?? ((lot + building) * p.tax) / 100;
	const expenses = upkeep + tax + 12 * p.other;
	const rent = (price: number) => (price * p.share * p.rate) / 10000;
	const current = state.rentable ? rent(purchase) : 0;
	const restored = rent(lot + Math.max(full, building) + fee);
	const net = current * 12 - expenses;
	const after = restored * 12 - expenses;
	const first = restored * (12 - p.idle) - expenses - repair;
	return {
		lot,
		fee,
		building,
		works,
		purchase,
		construction,
		repair,
		upkeep,
		tax,
		expenses,
		current,
		restored,
		net,
		after,
		first
	};
}
