// node --test scripts/redirects.test.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { legacyTags } from "../src/utils/indexing.ts";
import { pageHref } from "../src/utils/pageHref.ts";
import { tagPath } from "../src/utils/tagPath.ts";

const { redirects } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const origin = "https://cyborgsandmages.com";
const alias = "cyborgsandmages.vercel.app";
const fallback = redirects.findIndex(rule => rule.source === "/:path(.*)");
const local = redirects.slice(fallback + 1);

test("legacy host goes directly to the same final destinations as local redirects", () => {
	assert.ok(fallback > 0);
	assert.equal(redirects[fallback].destination, origin + "/:path*");
	assert.equal(redirects[fallback].permanent, true);
	for (const rule of redirects.slice(0, fallback + 1)) {
		assert.deepEqual(rule.has, [{ type: "host", value: alias }]);
	}
	for (const rule of local) {
		assert.ok(!rule.has && /^\/(?!\/)/.test(rule.destination), rule.source);
		const direct = redirects.slice(0, fallback).filter(candidate => candidate.source === rule.source);
		assert.equal(direct.length, 1, rule.source);
		assert.equal(direct[0].destination, origin + rule.destination);
		assert.equal(direct[0].permanent, rule.permanent);
	}
});

test("archive shortcuts and generated links agree, keeping query and fragment", () => {
	const rule = local.find(r => r.source.startsWith("/:section("));
	assert.equal(rule.destination, "/:section/1/");
	assert.equal(rule.permanent, true);
	const sections = rule.source.match(/^\/:section\(([a-z0-9|-]+)\)\{\/\}\?$/)[1].split("|");
	assert.deepEqual(sections.sort(), ["articles", "core-d20", "eberron", "forgotten-realms", "sage-advice", "srd", "translations"]);
	for (const section of sections) {
		for (const host of ["", origin]) {
			for (const slash of ["", "/"]) {
				const base = host + "/" + section;
				assert.equal(pageHref(base + slash + "?x=1#part"), base + "/1/?x=1#part");
				assert.equal(pageHref(base + "/2"), base + "/2/");
				assert.equal(pageHref(base + "/2/"), base + "/2/");
			}
		}
	}
	for (const url of ["/cored20rpg/", "/srd-translate/", "/api/qa", "https://example.org/articles/"]) {
		assert.equal(pageHref(url), url);
	}
});

test("legacy tag links match Astro targets and the retired tool stays temporary", () => {
	const rules = local.filter(rule => rule.source.startsWith("/tags/"));
	const matching = path => rules.filter(rule => new RegExp("^" + rule.source.replace("{/}?", "/?") + "$").test(path));
	for (const [old, current] of Object.entries({
		...legacyTags,
		"D&amp;D 5e 2024": "D&D 2024",
		"D&amp;D Adventurers League": "D&D Adventurers League"
	})) {
		const target = tagPath(current);
		assert.deepEqual(matching(target), []);
		for (const segment of new Set([old, encodeURI(old), encodeURIComponent(old)])) {
			for (const slash of ["", "/"]) {
				const path = "/tags/" + segment + slash;
				const matches = matching(path);
				assert.equal(matches.length, 1, path);
				assert.equal(matches[0].destination, target);
				assert.equal(matches[0].permanent, true);
				assert.equal(pageHref(path), target);
				assert.equal(pageHref(origin + path + "?ref=1#p"), origin + target + "?ref=1#p");
			}
		}
	}
	for (const path of ["/tags/Cypher/", "/tags/Basheer/2/", "/tags/D&amp;D/", "/tags/%ZZ/"]) {
		assert.deepEqual(matching(path), []);
		assert.equal(pageHref(path), path);
	}
	assert.equal(pageHref("https://example.com/tags/Basheer/"), "https://example.com/tags/Basheer/");
	const tool = local.find(rule => rule.source === "/seven-hexes{/}?");
	assert.equal(tool.destination, "/posts/articles/index-hexcrawl/");
	assert.equal(tool.permanent, false);
});
