// node --experimental-strip-types --test scripts/seven-hexes.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { adventures, arrange, layouts, notes, readMap } from "../src/utils/sevenHexes.ts";

test("all layouts restore from links, preserve leads and reach every site", () => {
	for (const adventure of adventures) {
		const seen = new Set();
		for (let layout = 0; layout < layouts; layout++) {
			const sites = arrange(adventure, layout);
			seen.add(sites.map(({ place }) => place).join("/"));
			assert.equal(sites[0].place, "village");
			assert.equal(new Set(sites.map(({ place }) => place)).size, 7);
			const reachable = new Set([0]);
			for (const i of reachable) {
				const { place, leads } = sites[i];
				assert.ok(!leads.includes(i));
				assert.deepEqual(leads.map((id) => sites[id].place), adventure.scenes[place].leads);
				for (const id of leads) reachable.add(id);
				const state = readMap(`#${adventure.id}-${layout}-${i + 1}`);
				assert.equal(state.adventure, adventure);
				assert.equal(state.layout, layout);
				assert.equal(state.selected, i);
			}
			assert.equal(reachable.size, 7, adventure.title);
			const text = notes(adventure, layout);
			for (const [i, site] of sites.entries()) {
				assert.ok(text.includes(`## ${i + 1}. ${site.title}`));
				assert.ok(text.includes(site.secret));
			}
		}
		assert.equal(seen.size, 720);
	}
});

test("invalid links fall back to the opening scene", () => {
	for (const hash of ["#hunt-720-1", "#hunt-1-8", "#hunt-1-0", "#gone-2-1", "#star-0-1x"]) {
		assert.deepEqual(readMap(hash), readMap(""));
	}
});
