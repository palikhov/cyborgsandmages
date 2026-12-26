// node --experimental-strip-types --test scripts/first-load.test.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { setImmediate } from "node:timers/promises";
import summaryOnSubmit from "../src/utils/summaryOnSubmit.ts";

function setup() {
	const form = new EventTarget();
	const button = { disabled: false };
	form.querySelector = () => button;
	form.requestSubmit = () => form.dispatchEvent(new Event("submit", { cancelable: true }));
	const island = { isConnected: true, querySelector: () => form };
	const events = [];
	summaryOnSubmit(async () => {
		events.push("load");
		return async () => {
			events.push("hydrate");
			form.addEventListener("submit", event => {
				event.preventDefault();
				events.push("submit");
			});
		};
	}, {}, island);
	return { form, button, island, events };
}

test("summary loads on demand and forwards the first submit only once", async () => {
	const { form, button, events } = setup();
	assert.deepEqual(events, []);
	assert.equal(form.requestSubmit(), false);
	assert.equal(button.disabled, true);
	assert.equal(form.requestSubmit(), false);
	await setImmediate();
	assert.equal(button.disabled, false);
	assert.deepEqual(events, ["load", "hydrate", "submit"]);
	form.requestSubmit();
	assert.deepEqual(events, ["load", "hydrate", "submit", "submit"]);
});

test("leaving the article during module loading cancels the pending submit", async () => {
	const { form, island, events } = setup();
	form.requestSubmit();
	island.isConnected = false;
	await setImmediate();
	assert.deepEqual(events, ["load"]);
});
