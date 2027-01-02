// node --test scripts/tag-system.test.mjs
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { test } from "node:test";
import { authorTagRegistry, repositoryRoot, validateArticle } from "../.agents/skills/translate-publish-article/scripts/publication-lib.mjs";
import { tagSections } from "../src/utils/tagSections.mjs";
import { archiveRedirects, emptyTagRedirects, isIndexablePath } from "../src/utils/indexing.ts";
import { tagPath } from "../src/utils/tagPath.ts";
import { pageHref } from "../src/utils/pageHref.ts";

const require = createRequire(import.meta.url);
const { parse } = createRequire(require.resolve("@astrojs/mdx"))("yaml");
const registry = readFileSync(new URL("../tag-system.md", import.meta.url), "utf8");
const sections = tagSections(registry);
const authors = authorTagRegistry(registry);
const thematic = sections.flatMap(s => s.tags);
const tags = new Set([...thematic, ...authors.authorTags]);
const restricted = new Map(sections.filter(s => s.category).flatMap(s => s.tags.map(t => [t, s.category])));
const systems = new Set(sections.find(s => s.heading === "Игровые системы").tags);
const root = new URL("../src/content/posts/", import.meta.url);
function frontmatter(file) {
	const source = readFileSync(new URL(file, root), "utf8");
	return parse(source.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)[1]);
}

test("registry has unique tags, consistent totals and unambiguous archive redirects", () => {
	assert.deepEqual(authors.errors, []);
	assert.equal(tags.size, thematic.length + authors.authorTags.size);
	assert.equal(Number(registry.match(/из (\d+) смысловых тегов/)[1]), thematic.length);
	assert.deepEqual([...registry.matchAll(/^(\d+)\. `/gm)].map(m => Number(m[1])), thematic.map((_, i) => i + 1));
	for (const [alias, target] of Object.entries(archiveRedirects)) {
		assert(!tags.has(alias), alias);
		assert(tags.has(target), target);
		assert.equal(pageHref(tagPath(alias) + "?p=1#x"), tagPath(target) + "?p=1#x");
		assert.equal(isIndexablePath(tagPath(alias)), false);
	}
	for (const [tag, target] of Object.entries(emptyTagRedirects)) {
		assert(tags.has(tag) && tags.has(target));
		assert.equal(pageHref(tagPath(tag)), tagPath(tag));
		assert.equal(isIndexablePath(tagPath(tag)), false);
		assert.equal(isIndexablePath(tagPath(target)), true);
	}
});

test("normalization targets exist and aliases do not shadow canonical tags", () => {
	const normalization = registry.split("## Алиасы для нормализации")[1].split("## Что убрать")[0];
	const fold = name => name.toLowerCase().replaceAll("ё", "е");
	const canonical = new Map([...tags].map(tag => [fold(tag), tag]));
	const normalized = new Map();
	for (const line of normalization.split(/\r?\n/).filter(line => line.includes(" -> "))) {
		const outsideRealms = line.startsWith("- Только вне категории `forgotten-realms`");
		for (const rule of line.replace(/^- Только .*?: /, "").split("; ")) {
			const [inputs, destination] = rule.split(" -> ");
			const target = destination.match(/^`([^`]+)`/)[1];
			assert(tags.has(target), target);
			for (const [, input] of inputs.matchAll(/`([^`]+)`/g)) {
				const key = fold(input);
				const original = canonical.get(key);
				if (outsideRealms) {
					assert.equal(restricted.get(original), "forgotten-realms");
					assert.equal(target, "Организации");
				} else if (original) assert.equal(target, original, input);
				if (normalized.has(key)) assert.equal(normalized.get(key), target, input);
				normalized.set(key, target);
			}
		}
	}
	assert.equal(normalized.get("кундарак"), "Дом Кундарак");
	assert.equal(normalized.get("wilderness"), "Дикая местность");
});

test("legacy sidebar links point directly to the current archives", () => {
	const { links } = frontmatter("articles/once-upon-a-time-at-inn-ua.mdx");
	assert.deepEqual(links.map(link => pageHref(link.href)), [tagPath("Core d20 RPG"), tagPath("Советы Мастеру")]);
});

test("all posts use canonical tags for their directory, system and author", () => {
	for (const path of readdirSync(root, { recursive: true })) {
		if (!path.endsWith(".mdx")) continue;
		const file = path.replaceAll("\\", "/");
		const category = file.split("/")[0];
		const { tags: used, author, draft, date } = frontmatter(file);
		assert(used.length <= 10 && used.length === new Set(used).size, file);
		assert(used.filter(t => systems.has(t)).length <= 1, file);
		for (const tag of used) {
			assert(tags.has(tag), file + " " + tag);
			if (!draft && new Date(date) <= new Date()) {
				assert(!Object.hasOwn(emptyTagRedirects, tag), `Remove ${tag} from emptyTagRedirects in indexing.ts`);
			}
			if (restricted.has(tag)) assert.equal(restricted.get(tag), category, file + " " + tag);
		}
		const expected = category === "translations" ? [authors.byAuthor.get(author)] : [];
		assert.deepEqual(used.filter(t => authors.authorTags.has(t)), expected, file);
		if (category === "translations" || used.includes("Перевод")) {
			assert.equal(used[0], "Перевод", file);
			assert(used.length >= 3, file);
		}
	}
});

test("publication validates setting tags by path, even with no category option", async () => {
	const validate = async (directory, items) => {
		const source = `---\ntitle: Тест\ndescription: ПЕРЕВОД - Проверка\ndate: 2027-01-02\nauthor: Test\ntranslator: Test\ntags: [Перевод, Миростроение, ${items}]\n---\n\n[Оригинал](https://example.com/source)\n\nТекст.\n`;
		return (await validateArticle(repositoryRoot, `src/content/posts/${directory}/tag-fixture.mdx`, {}, source)).errors;
	};
	assert.deepEqual(await validate("eberron", "Eberron, Шарн, Дом Кундарак"), []);
	assert.deepEqual(await validate("forgotten-realms", "Зентарим, Орден Латной Перчатки, Подгорье"), []);
	assert.deepEqual(await validate("articles", "Eberron, Кормир, Глубоководье"), []);
	assert((await validate("forgotten-realms", "Eberron, Шарн")).some(e => e.includes("only allowed in eberron")));
	assert((await validate("eberron", "Забытые Королевства, Зентарим")).some(e => e.includes("only allowed in forgotten-realms")));
	assert((await validate("articles", "Дом Кундарак")).some(e => e.includes("only allowed in eberron")));
	assert((await validate("eberron", "Кундарак")).includes("Invalid canonical tags"));
	assert((await validate("eberron", "Шарн, Шарн")).includes("Invalid canonical tags"));
	assert((await validate("eberron", "Eberron, Шарн, Дом Кундарак, Город, Отыгрыш, Правила, Ловушки, НИП, Организации")).includes("Invalid canonical tags"));
});

test("a setting example or passing reference alone does not qualify", () => {
	for (const [tag, yes, no] of [
		["Дом Кундарак", ["kundarak", "dragonmarks-locks-and-wards"], "house-sivis"],
		["Шарн", ["skycoaches-of-sharn", "ifaq-tain-gala"], "dmpcac"]
	]) {
		for (const slug of [...yes, no]) {
			assert.equal(frontmatter("eberron/" + slug + ".mdx").tags.includes(tag), slug !== no, slug);
		}
	}
});
