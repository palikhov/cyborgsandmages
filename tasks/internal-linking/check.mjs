// Read-only preflight and acceptance check for the editorial queue. Run with Node 24.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { isPlaceholder } from "../../src/utils/indexing.ts";

const require = createRequire(import.meta.url);
const fromMdx = createRequire(require.resolve("@astrojs/mdx"));
const { createProcessor } = fromMdx("@mdx-js/mdx");
const mdx = createProcessor({ remarkPlugins: [fromMdx("remark-gfm").default] });
const { load } = fromMdx("js-yaml");
const read = path => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const queue = JSON.parse(read("queue.json"));
const progress = JSON.parse(read("progress.json"));
const ids = queue.map(row => row.id);
assert.equal(new Set(ids).size, queue.length);
assert.deepEqual(Object.keys(progress).sort(), ids.sort());
assert.equal(new Set(queue.map(row => row.source)).size, queue.length);
const summary = { pending: 0, done: 0, skipped: 0, blocked: 0, error: 0 };

function article(key) {
  assert.match(key, /^(articles|translations|forgotten-realms)\/[a-z0-9-]+$/);
  const raw = read("../../src/content/posts/" + key + ".mdx");
  const front = raw.match(/^\uFEFF?---\n([\s\S]*?)\n---\n/);
  assert(front, "Нет метаданных " + key);
  const data = load(front[1]);
  const body = raw.slice(front[0].length);
  assert(!data.draft && new Date(data.date) <= new Date() && !isPlaceholder(key) && body.trim(), "Недоступная запись " + key);
  assert.equal(data.slug || key, key, "Адрес изменился");
  return body;
}

function visit(node, fn, parents = []) {
  fn(node, parents);
  for (const child of node.children ?? []) visit(child, fn, [...parents, node.type]);
}

function matches(doc, target, source) {
  const definitions = new Map();
  visit(doc, node => {
    if (node.type === "definition") definitions.set(node.identifier, node.url);
  });
  const found = [];
  visit(doc, node => {
    let href;
    if (node.type === "link") href = node.url;
    if (node.type === "linkReference") href = definitions.get(node.identifier);
    if (node.type.startsWith("mdxJsx")) {
      const attr = name => node.attributes?.find(a => a.name === name)?.value;
      href = node.name === "Link" && typeof attr("id") === "string"
        ? "/posts/" + attr("id").replace(/\.mdx?$/, "") : attr("href");
    }
    if (typeof href !== "string") return;
    const url = new URL(href, "https://cyborgsandmages.com/posts/" + source);
    if (/^(www\.)?cyborgsandmages\.com$/.test(url.hostname) &&
        decodeURIComponent(url.pathname).replace(/\/$/, "") === "/posts/" + target) found.push(node);
  });
  return found;
}

function check({ source, target, context, anchor }, status) {
  assert.notEqual(source, target);
  const body = article(source);
  mdx.parse(article(target));
  assert.equal(context.split(anchor).length, 2, "Неоднозначная подпись");
  const link = "[" + anchor + "](/posts/" + target + ")";
  const linked = context.replace(anchor, link);
  const plain = status === "done" ? body.replace(linked, context) : body;
  assert.equal(plain.split(context).length, 2, "Контекст исчез или повторяется");
  const start = plain.indexOf(context) + context.indexOf(anchor);
  const doc = mdx.parse(plain);
  assert.equal(matches(doc, target, source).length, 0, "Переход уже есть или изменился");
  let eligible = false;
  visit(doc, (node, parents) => {
    if (node.type === "text" && parents.includes("paragraph") &&
        !parents.some(type => /link|blockquote|footnote|mdxJsx/i.test(type)) &&
        node.position.start.offset <= start && node.position.end.offset >= start + anchor.length) eligible = true;
  });
  assert(eligible, "Подпись вне свободного текста абзаца");
  const proposed = plain.replace(context, linked);
  if (status === "done") assert.equal(proposed === body, true, "Нет ожидаемой ссылки на месте");
  const links = matches(mdx.parse(proposed), target, source);
  assert.equal(links.length, 1, "Проверка числа ссылок");
  assert.equal(links[0].position.start.offset, start);
  assert.equal(links[0].children[0].value, anchor);
}

for (const row of queue) {
  try {
    const { status, note } = progress[row.id];
    assert(["pending", "done", "skipped", "blocked"].includes(status));
    if (status === "pending" || status === "done") check(row, status);
    else assert(note.trim(), "Укажите причину пропуска или блокировки");
    summary[status]++;
  } catch (error) {
    console.error(row.id, error.message);
    summary.error++;
  }
}
console.log(summary);
if (summary.error || (process.argv.includes("--final") && (summary.pending || summary.blocked))) process.exitCode = 1;
