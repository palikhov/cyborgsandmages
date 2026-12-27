// node --experimental-strip-types --test scripts/waterdeep-buildings.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";

import {
	conditions,
	defaults,
	estimate,
	footprint,
	example,
	garahPlan,
	generate,
	monthlyRooms,
	repairRate,
	roomGroup,
	roomRental,
	uses,
	validRental,
	wards
} from "../src/utils/waterdeepBuildings.ts";

const shop = { ...defaults, ...example(), ward: 2, street: 2, plot: 900, space: 2700, repair: 20, idle: 1 };

test("every class can be requested without rolling a district class", () => {
	for (const grade of Object.keys(uses)) {
		const h = generate(6, (sides) => sides, grade);
		assert.equal(h.grade, grade);
		assert.equal(h.rolls.length, 3);
		assert.equal(h.title, uses[grade].at(-1));
	}
});

test("class and use still determine the dimensions used for valuation", () => {
	for (const grade of Object.keys(uses)) {
		const normal = { grade, use: grade === "A" ? 1 : 5 };
		const wide = { grade, use: grade === "A" ? 2 : 1 };
		for (let seed = 0; seed < 12; seed++) {
			const { width, depth } = footprint(normal, seed);
			const larger = footprint(wide, seed);
			assert.ok(width > 0 && depth > 0 && larger.width > width && larger.depth > depth);
			const plot = width * depth;
			const p = { ...shop, grade, plot, space: plot * shop.floors };
			assert.ok(estimate(p).purchase > 0);
		}
	}
});

test("district rolls, including 3 and 4 in Southern Ward", () => {
	const expected = ["BCCCCCDDDD", "BBBBCCCDDD", "BBBCCCCDDD", "BBBBCCCCDD", "BBBBCCCCDD", "BBBBBBCCCC", "BBBBBBBCCC"];
	for (const ward of wards.keys()) {
		const results = Array.from({ length: 10 }, (_, i) => {
			const rolls = [i + 1, 1, 1, 1];
			return generate(ward, () => rolls.shift()).grade;
		});
		assert.equal(results.join(""), expected[ward]);
	}
});

test("height, basement, condition shifts and night watch", () => {
	const roll = (ward, ...values) => generate(ward, () => values.shift());
	assert.equal(roll(5, 1, 8, 8, 1).floors, 4);
	assert.equal(roll(5, 1, 8, 8, 1).wear, 5);
	assert.equal(roll(0, 8, 3, 1, 1).wear, 0);
	assert.equal(roll(0, 8, 3, 1, 1).cellar, true);
	assert.ok(roll(0, 8, 4, 1, 1).tower);
	assert.match(roll(2, 6, 3, 2, 4, 3).note, /сторож/);
	assert.match(roll(2, 6, 3, 2, 4, 2).note, /Хозяин/);
});

test("the article's example and full-precision operating budget", () => {
	assert.deepEqual(shop.rolls, [5, 3, 4, 7]);
	assert.equal(shop.cellar, true);
	assert.equal(shop.floors, 3);
	const result = estimate(shop);
	for (const [key, value] of Object.entries({
		lot: 2310,
		building: 2772,
		fee: 161.7,
		purchase: 5243.7,
		construction: 7669.2,
		repair: 1039.5,
		tax: 38.115,
		upkeep: 103.95,
		net: 487.179,
		after: 570.339,
		first: -528.528
	}))
		assert.ok(Math.abs(result[key] - value) < 1e-8, key);
});

test("land, existing floors and new work have different bases", () => {
	const plain = { ...shop, commercial: false, ward: 0, street: 0, plot: 1200, space: 1500, wear: 3 };
	const { lot, building, works } = estimate(plain);
	assert.equal(lot.toFixed(2), "2666.67");
	assert.equal(building.toFixed(2), "1666.67");
	assert.equal(works, 2500);
	for (const [wear, state] of conditions.entries()) {
		const r = estimate({ ...plain, wear, repair: repairRate(wear), idle: state.idle, fixedTax: 0 });
		assert.equal(r.lot, lot);
		assert.equal(r.works, works);
		assert.equal(r.tax, 0);
		assert.equal(r.repair, [2000, 1250, 500, 0, 1000, 0][wear]);
		assert.equal(r.current > 0, state.rentable);
	}
});

test("empty and partially rented buildings still incur full expenses", () => {
	const p = { ...shop, other: 15, fixedTax: 80, idle: 12 };
	const empty = estimate({ ...p, share: 0 });
	const half = estimate({ ...p, share: 50 });
	assert.equal(empty.net, -empty.upkeep - 180 - 80);
	assert.equal(half.expenses, empty.expenses);
	assert.equal(half.current, estimate(p).current / 2);
	assert.equal(half.first, -half.expenses - half.repair);
});

const inn = {
	...shop,
	grade: "C",
	ward: 1,
	street: 0,
	floors: 2,
	plot: garahPlan.floorArea,
	space: 2 * garahPlan.floorArea,
	wear: 3,
	repair: 0,
	idle: 0
};

test("Garah's two pentagonal floors are valued by their mapped area", () => {
	assert.equal(inn.plot, 4000);
	assert.equal(inn.space, 8000);
	const result = estimate(inn);
	assert.equal(result.lot.toFixed(2), "9066.67");
	assert.equal(result.building, result.lot);
	assert.equal(result.upkeep, 272);
	assert.equal(result.tax, 136);
});

test("Garah charges for rooms with board, while ingredients are per guest", () => {
	const rooms = roomRental(true);
	assert.deepEqual(monthlyRooms(rooms), { count: 8, occupied: 8, lodging: 64.8, board: 24, food: 14.4, gross: 88.8 });
	const full = estimate({ ...inn, rooms });
	assert.equal(full.net.toFixed(2), "484.80");
	assert.equal(full.expenses, 408);
	assert.equal(full.first, full.net);
	rooms.guests = 2;
	const pairs = estimate({ ...inn, rooms });
	assert.equal(pairs.current, full.current);
	assert.equal(pairs.currentFood, 28.8);
	assert.equal(pairs.net, 312);
});

test("occupancy scales revenue and food only, not fixed costs", () => {
	const rooms = roomRental(true);
	rooms.occupancy = 75;
	const partial = estimate({ ...inn, rooms, share: 0, rate: 0 });
	assert.equal(partial.current, 66.6);
	assert.equal(partial.currentFood, 10.8);
	assert.equal((partial.net / 12).toFixed(2), "21.80");
	rooms.occupancy = 0;
	const vacant = estimate({ ...inn, rooms });
	assert.equal(vacant.net, -408);
	assert.equal(vacant.currentFood, 0);
});

test("board is optional and room tariffs can be combined and overridden", () => {
	const rooms = roomRental();
	rooms.groups = [roomGroup(0, 2), roomGroup(5)];
	assert.equal(monthlyRooms(rooms).gross, 45);
	rooms.groups[1].price = 70;
	assert.equal(monthlyRooms(rooms).gross, 30);
	rooms.meals = 1;
	rooms.guests = 1.5;
	assert.equal(monthlyRooms(rooms).gross, 34.5);
	assert.equal(monthlyRooms(rooms).food, 4.05);
});

test("boarding house pays for meals only in months open after repairs", () => {
	const rooms = roomRental(true);
	const closed = estimate({ ...inn, rooms, wear: 0, repair: 80, idle: 6 });
	assert.equal(closed.current, 0);
	assert.equal(closed.currentFood, 0);
	assert.equal(closed.net, -closed.expenses);
	assert.equal(closed.restoredFood, 14.4);
	assert.equal(closed.first, (88.8 - 14.4) * 6 - closed.expenses - closed.repair);
});

test("reject invalid occupancy, room counts, rates and portions", () => {
	const rooms = roomRental(true);
	assert.ok(validRental(rooms));
	for (const change of [
		{ groups: [] },
		{ groups: [roomGroup(1, 0.5)] },
		{ groups: [roomGroup(1, 0)] },
		{ occupancy: 101 },
		{ occupancy: -1 },
		{ meals: 4 },
		{ guests: 0 },
		{ portionCost: -1 },
		{ mealCharge: NaN }
	]) {
		assert.equal(validRental({ ...rooms, ...change }), false);
	}
});
