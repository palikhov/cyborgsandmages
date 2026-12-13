// Node 24. Dry run by default. --apply processes the reviewed queue, --final requires completion.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { isPlaceholder } from "../../../src/utils/indexing.ts";

const require = createRequire(import.meta.url);
const mdxRequire = createRequire(require.resolve("@astrojs/mdx"));
const { createProcessor } = mdxRequire("@mdx-js/mdx");
const { load } = mdxRequire("js-yaml");
const parserOptions = {
  remarkPlugins: [mdxRequire("remark-gfm").default],
  rehypePlugins: [require("rehype-slug").default]
};
const parser = createProcessor(parserOptions);
const group = process.argv[2];
assert(["FR", "AL", "AU"].includes(group), "Use FR, AL or AU");
const apply = process.argv.includes("--apply");
const final = process.argv.includes("--final");
assert(!(apply && final));
const queueFile = new URL(group + ".json", import.meta.url);
const read = f => readFileSync(f, "utf8");
const normalize = s => s.replace(/\r\n/g, "\n");
const hash = s => createHash("sha256").update(s).digest("hex");
let snapshot = read(queueFile);
const rows = JSON.parse(snapshot);
assert.equal(rows.length, new Set(rows.map(row => row.source)).size);
const cache = new Map();

function page(slug) {
  assert.match(slug, /^[\w-]+\/[\w-]+$/);
  const file = new URL("../../../src/content/posts/" + slug + ".mdx", import.meta.url);
  const raw = read(file);
  const text = normalize(raw);
  const front = text.match(/^\uFEFF?---[ \t]*\n([\s\S]*?)\n---[ \t]*\n/);
  assert(front, slug);
  const data = load(front[1]);
  assert.equal(data.slug || slug, slug);
  assert(!data.draft && new Date(data.date) <= new Date() && !isPlaceholder(slug), slug);
  const start = front[0].length;
  assert(text.slice(start).trim(), slug);
  return { file, raw, text, start };
}

function walk(n, fn, parents = []) {
  fn(n, parents);
  for (const child of n.children ?? []) walk(child, fn, [...parents, n.type]);
}

async function targetCheck(target) {
  const [slug, fragment] = target.split("#");
  if (!cache.has(slug) || (fragment && !cache.get(slug))) {
    const { text, start } = page(slug);
    const tree = parser.parse(text.slice(start));
    const ids = fragment ? new Set() : null;
    if (fragment) {
      const collect = () => html => walk(html, n => {
        if (/^h[1-6]$/.test(n.tagName)) ids.add(n.properties.id);
      });
      await createProcessor({ ...parserOptions, rehypePlugins: [...parserOptions.rehypePlugins, collect] }).run(tree);
    }
    cache.set(slug, ids);
  }
  if (fragment) assert(cache.get(slug).has(fragment), "Missing #" + fragment);
}

function verify(source, text, start, links) {
  const found = [];
  const doc = parser.parse(text.slice(start));
  const refs = new Map();
  walk(doc, n => { if (n.type === "definition") refs.set(n.identifier, n.url); });
  walk(doc, (n, parents) => {
    const href = n.type === "link" ? n.url : n.type === "linkReference" ? refs.get(n.identifier) : undefined;
    if (!href) return;
    const u = new URL(href, "https://cyborgsandmages.com/posts/" + source);
    if (!/^(www\.)?cyborgsandmages\.com$/i.test(u.hostname)) return;
    const dest = decodeURIComponent(u.pathname).replace(/\/$/, "");
    if (!links.some(l => dest === "/posts/" + l.target.split("#")[0])) return;
    assert(parents.includes("paragraph") && !parents.some(t => /link|footnote|blockquote|mdx|delete/i.test(t)));
    assert(n.type === "link" && n.children.length === 1 && n.children[0].type === "text");
    found.push([href, n.children[0].value]);
  });
  assert.deepEqual(found, links.map(l => ["/posts/" + l.target, l.anchor]));
}

async function processRow(row) {
  const {source, links = []} = row;
  const {file, raw, text, start} = page(source);
  if (row.restored) {
    for (const item of row.restored) await targetCheck(item.target);
    verify(source, text, start, row.restored);
  }
  if (row.download) {
    const pdf = new URL("../../../public" + row.download, import.meta.url);
    assert.equal(readFileSync(pdf).subarray(0, 5).toString(), "%PDF-");
    let hits = 0;
    walk(parser.parse(text.slice(start)), n => {
      if (n.type === "link" && n.url === row.download) hits++;
    });
    assert.equal(hits, 1);
  }
  if (!links.length) return row.download || row.restored ? "done" : "unchanged";
  let plain = text;
  let shift = 0;
  for (const l of links) {
    assert.notEqual(l.target.split("#")[0], source);
    await targetCheck(l.target);
    const markup = "[" + l.anchor + "](/posts/" + l.target + ")";
    if (plain.startsWith(markup, l.offset)) {
      plain = plain.slice(0, l.offset) + l.anchor + plain.slice(l.offset + markup.length);
    }
    assert(plain.startsWith(l.anchor, l.offset), "Anchor changed");
  }
  assert(hash(plain) === row.before, "Other changes in file, please review");
  let next = plain;
  for (const l of links) {
    const pos = l.offset + shift;
    const markup = "[" + l.anchor + "](/posts/" + l.target + ")";
    next = next.slice(0, pos) + markup + next.slice(pos + l.anchor.length);
    shift += markup.length - l.anchor.length;
  }
  verify(source, next, start, links);
  if (next === text) return "done";
  assert(row.status === "pending" && text === plain, "Unexpected edit");
  if (!apply) return "pending";
  const endings = raw.match(/\r?\n/g) ?? [];
  let i = 0;
  const result = next.replace(/\n/g, () => endings[i++]);
  assert.equal(i, endings.length);
  assert(normalize(result) === next);
  assert(read(file) === raw, "Concurrent changes");
  writeFileSync(file, result);
  assert(read(file) === result);
  return "done";
}

let errors = 0, changed = 0, unchanged = 0, pending = 0, total = 0;
for (const row of rows) {
  try {
    const status = await processRow(row);
    if (final) assert(status !== "pending" && row.status === status, "Unfinished");
    if (apply && status !== row.status) {
      assert(read(queueFile) === snapshot, "Queue changed");
      row.status = status;
      snapshot = "[\n" + rows.map(r => "  " + JSON.stringify(r)).join(",\n") + "\n]\n";
      writeFileSync(queueFile, snapshot);
    }
    if (status === "done") changed++;
    if (status === "pending") pending++;
    if (status === "unchanged") unchanged++;
    total += row.links?.length || 0;
  } catch (err) {
    console.error(row.source, err.message.slice(0, 220));
    errors++;
  }
}
console.log({group, articles: rows.length, changed, unchanged, pending, links: total, errors});
if (errors) process.exitCode = 1;
