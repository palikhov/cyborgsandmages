// node --experimental-strip-types --test scripts/waterdeep-buildings.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { floorPlan, footprint } from "../src/utils/waterdeepPlans.ts";
import {
	conditions,
	defaults,
	estimate,
	example,
	generate,
	repairRate,
	uses,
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

test("each plan covers its footprint and every room opens onto the same stair hall", () => {
	for (const grade of Object.keys(uses)) {
		for (let use = 1; use <= uses[grade].length; use++) {
			for (let seed = 0; seed < 12; seed++) {
				const house = { grade, use, cellar: true, floors: 3 };
				const { width, depth } = footprint(house, seed);
				const base = floorPlan(house, width, depth, 0, seed);
				for (let level = 0; level <= house.floors; level++) {
					const p = floorPlan(house, width, depth, level, seed);
					for (const key of ["hall", "left", "stair", "mirrored"]) assert.equal(p[key], base[key]);
					let area = p.hall * depth;
					for (const r of p.rooms) {
						assert.ok(r.name && r.w > 0 && r.h > 0);
						assert.ok(r.door - p.doorSize / 2 >= Math.max(r.y, p.stair));
						assert.ok(r.door + p.doorSize / 2 <= r.y + r.h);
						assert.equal(r.right ? r.x : r.x + r.w, r.right ? p.left + p.hall : p.left);
						area += r.w * r.h;
					}
					assert.ok(Math.abs(area - width * depth) < 1e-7);
				}
			}
		}
	}
});

test("the article shop has storage, retail, business and residential levels, independent of its price", () => {
	const plan = (floor, seed = 6) => floorPlan(shop, 30, 30, floor, seed);
	assert.deepEqual(
		[0, 1, 2, 3].map((level) => plan(level).kind),
		["cellar", "shop", "office", "home"]
	);
	assert.deepEqual(plan(2), floorPlan({ ...shop, tax: 4, wear: 1 }, 30, 30, 2, 6));
	assert.notDeepEqual(plan(2), plan(2, 7));
	assert.ok(floorPlan(shop, 30, 50, 2, 6).rooms.length > plan(2).rooms.length);
	assert.equal(floorPlan({ ...shop, cellar: false, floors: 1 }, 30, 30, 1, 6).stair, 0);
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
