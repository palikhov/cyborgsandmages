import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cached, digest } from './translation-cache.mjs';

// Keep examples, never promote a majority spelling to a dictionary rule.
export const keyOf = text => text.trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase();
const russian = /[А-Яа-яЁё]+(?:[-’'][А-Яа-яЁё]+)*/gu;
const gloss = /[([]\s*([A-Za-z][A-Za-z’' \t-]{0,84})(?:,\s*[A-Z][A-Za-z0-9]*)?\s*[)\]]/gu;

export function pairsIn(text) {
  const result = [];
  for (const match of text.matchAll(gloss)) {
    const original = match[1].trim();
    const offset = Math.max(0, match.index - 120);
    const left = text.slice(offset, match.index).trimEnd();
    const quoted = /«([^«»\n]{1,100})»$/u.exec(left);
    const phrase = quoted?.[1] ?? /[А-Яа-яЁё’' -]+$/u.exec(left)?.[0];
    if (!phrase) continue;
    const words = phrase.match(russian) ?? [];
    if (!words.length) continue;
    const count = original.split(/\s+/).filter(word => !/^(?:the|of|an?|in|to|and)$/i.test(word)).length;
    const tail = words.slice(-Math.max(count, 1));
    while (tail.length > 1 && /^(?:в|с|из|о|на|у|за|по|к|от|для|и|во|со|без|как|его|её|или)$/iu.test(tail[0])) tail.shift();
    const translation = quoted ? phrase : tail.join(' ');
    const start = left.lastIndexOf(translation);
    if (start < 0) continue;
    const index = offset + start;
    result.push({ original, translation, index });
    // A possessive in a book title is also evidence for the name in a short reference.
    const owner = /^([A-Z][a-z]{3,})['’]s\s/.exec(original);
    const names = phrase.match(/(?<!\p{L})[А-ЯЁ][а-яё]{3,}/gu);
    if (owner && names?.length === 2) {
      result.push({ original: owner[1], translation: names[1], index: offset + left.lastIndexOf(names[1]) });
    }
  }
  return result;
}

export function dateValue(value) {
  if (!value) return NaN;
  const text = String(value);
  return Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(text) ? text + 'Z' : text);
}

function examples(path, mdx) {
  const header = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(mdx);
  if (!header || /^draft:\s*true\b/m.test(header[1]) ||
      !/^(?:translator:|tags:[^\n]*Перевод|\s*-\s+["']?Перевод(?!\p{L}))/mu.test(header[1])) return [];
  const date = dateValue(/^date:\s*['"]?([\dTZ.:+-]+)/m.exec(header[1])?.[1]);
  if (!Number.isFinite(date)) return [];
  const result = [];
  const seen = new Set();
  let fence = '';
  let line = header[0].split('\n').length - 1;
  for (const raw of mdx.slice(header[0].length).split('\n')) {
    line++;
    const marker = /^\s*([~\x60]{3,})/.exec(raw)?.[1];
    if (marker) {
      if (!fence) fence = marker;
      else if (marker.startsWith(fence)) fence = '';
      continue;
    }
    if (fence || !/[([]/.test(raw) || !/[а-яё]/iu.test(raw)) continue;
    const text = raw.replace(/\x60+.*?\x60+|\]\([^)]*\)|https?:\/\/[^\s<>]+|<[^>]+>/g, ' ')
      .replace(/[*_\\]/g, '');
    for (const { original, translation } of pairsIn(text)) {
      const id = keyOf(original) + '\t' + keyOf(translation);
      if (seen.has(id)) continue;
      seen.add(id);
      result.push({ original, translation, path, line, date });
    }
  }
  return result;
}

export function loadConcordance(root) {
  const base = 'src/content/posts';
  const files = [];
  const folder = join(root, base);
  if (!existsSync(folder)) return [];
  for (const category of readdirSync(folder, { withFileTypes: true })) {
    if (!category.isDirectory()) continue;
    for (const file of readdirSync(join(folder, category.name), { withFileTypes: true })) {
      if (!file.isFile() || !file.name.endsWith('.mdx')) continue;
      const path = [base, category.name, file.name].join('/');
      const { mtimeMs, ctimeMs, size } = statSync(join(root, path));
      files.push([path, size, mtimeMs, ctimeMs]);
    }
  }
  const key = digest(readFileSync(fileURLToPath(import.meta.url)), JSON.stringify(files));
  return cached('published-terms', key, () => files.flatMap(([path]) =>
    examples(path, readFileSync(join(root, path), 'utf8'))), join(root, '.agent-tmp/translation-cache'));
}

// Only earlier articles, and at most one vote for a spelling from any given article.
export function previousTerms(corpus, text, path, date) {
  const time = dateValue(date);
  const words = new Set(keyOf(text).match(/[a-z]+/g));
  const terms = new Map();
  for (const row of corpus) {
    if (row.path === path || (Number.isFinite(time) && row.date >= time)) continue;
    const original = keyOf(row.original);
    const word = original.match(/[a-z]+/)?.[0];
    if (!words.has(word) && !words.has(word + 's') && !words.has(word + 'es') &&
        !words.has(word.replace(/y$/, 'ies').replace(/dwarf$/, 'dwarves'))) continue;
    if (!terms.has(original)) terms.set(original, new Map());
    const variants = terms.get(original);
    const key = keyOf(row.translation);
    if (!variants.has(key)) variants.set(key, { original: row.original, translation: row.translation,
      reference: row.path, line: row.line, count: 0 });
    variants.get(key).count++;
  }
  return [...terms.values()].flatMap(variants => [...variants.values()].sort((a, b) => b.count - a.count));
}

