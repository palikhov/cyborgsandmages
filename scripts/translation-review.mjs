import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { keyOf, dateValue } from './translation-concordance.mjs';
import { cached, digest } from './translation-cache.mjs';

const rules = JSON.parse(readFileSync(new URL('../translation-rules/terminology-decisions.json', import.meta.url), 'utf8'));
export const decisions = rules;
const version = digest(process.version, JSON.stringify(rules), ...[
  'translation-glossary.mjs', '../translation-glossary.schema.json', 'translation-terminology.mjs', 'translation-concordance.mjs', 'translation-review.mjs',
  'audit-translation-terms.mjs', '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs',
].map(file => readFileSync(new URL(file, import.meta.url))));
const dictionaries = new WeakMap();
const histories = new WeakMap();

// Index only immutable, per-run corpus snapshots. Include all spellings accepted by previousTerms.
function historyIndex(corpus) {
  if (histories.has(corpus)) return histories.get(corpus);
  const buckets = new Map();
  for (const [i, row] of corpus.entries()) {
    const word = keyOf(row.original).match(/[a-z]+/)?.[0];
    if (!word) continue;
    for (const key of new Set([word, word + 's', word + 'es', word.replace(/y$/, 'ies').replace(/dwarf$/, 'dwarves')])) {
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(i);
    }
  }
  histories.set(corpus, buckets);
  return buckets;
}

export function relevantHistory(corpus, text, path, date) {
  const time = dateValue(date);
  const buckets = historyIndex(corpus);
  const indices = new Set();
  for (const word of new Set(keyOf(text).match(/[a-z]+/g))) {
    for (const i of buckets.get(word) ?? []) {
      const row = corpus[i];
      if (row.path !== path && (!Number.isFinite(time) || row.date < time)) indices.add(i);
    }
  }
  return [...indices].sort((a, b) => a - b).map(i => corpus[i]);
}

// Validate the snapshot and parse MDX BEFORE looking here. Dependencies are the
// applicable dictionary rows and dated examples, including newly added ones.
export function reviewCache(root, path, text, entries, selected, history, compute, slot = 'audit') {
  const dir = join(root, '.agent-tmp', 'translation-cache', 'reviews');
  if (!dictionaries.has(entries)) dictionaries.set(entries, entries.map(e => digest(JSON.stringify(e))));
  const rows = dictionaries.get(entries);
  const key = digest(version, path, text, JSON.stringify(selected.map(i => rows[i])), JSON.stringify(history));
  return cached(slot + ':' + path, key, compute, dir);
}

export function groupFindings(files) {
  const groups = new Map();
  for (const { article, diagnostics } of files) {
    for (const [index, item] of diagnostics.entries()) {
      const { kind, severity, term, actual, context } = item;
      const expected = [...(item.expected ?? [])].sort();
      const key = JSON.stringify([severity, kind, term && keyOf(term), actual && keyOf(actual),
        expected, context, !term ? item.message : null]);
      if (!groups.has(key)) groups.set(key, { kind, severity, term, actual, expected, context,
        message: item.message, locations: [] });
      groups.get(key).locations.push({ article, line: item.line, index });
    }
  }
  return [...groups.values()].sort((a, b) => Number(b.severity === 'error') - Number(a.severity === 'error') ||
    b.locations.length - a.locations.length);
}

// Deletion signatures allow one missing, inserted, substituted or transposed
// letter. Never infer a replacement from this list alone.
function signatures(name) {
  const keys = new Set([name]);
  for (let i = 0; i < name.length; i++) keys.add(name.slice(0, i) + name.slice(i + 1));
  return keys;
}
const names = new WeakMap();
export function sourceTypos(lines, entries) {
  if (!names.has(entries)) {
    const index = new Map(), exact = new Set();
    for (const entry of entries) {
      const name = entry.original;
      exact.add(keyOf(name));
      for (const alias of entry.aliases ?? []) exact.add(keyOf(alias));
      if (!/^[A-Z][a-z]{5,29}$/.test(name) || !/^[А-ЯЁ][а-яё]{4,}$/u.test(entry.translation)) continue;
      for (const key of signatures(keyOf(name))) {
        if (!index.has(key)) index.set(key, []);
        index.get(key).push(entry);
      }
    }
    names.set(entries, { index, exact });
  }
  const { index, exact } = names.get(entries);
  const found = new Map();
  for (const [i, line] of lines.entries()) {
    for (const m of line.matchAll(/(?<![\p{L}\d_])[A-Z][a-z]{4,30}(?![\p{L}\d_])/gu)) {
      const word = keyOf(m[0]);
      if (exact.has(word) || found.has(word)) continue;
      const candidates = new Set();
      for (const key of signatures(word)) for (const row of index.get(key) ?? []) {
        const target = keyOf(row.original);
        if (word + 's' === target || target + 's' === word || word + 'es' === target || target + 'es' === word) continue;
        let n = 0;
        while (word[n] === target[n]) n++;
        const a = word.slice(n), b = target.slice(n);
        if (a.slice(1) === b || a === b.slice(1) || a.slice(1) === b.slice(1) ||
            (a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))) candidates.add(row);
      }
      found.set(word, { match: m[0], line: i + 1, column: m.index, candidates: [...candidates] });
    }
  }
  return [...found.values()].filter(x => x.candidates.length);
}
