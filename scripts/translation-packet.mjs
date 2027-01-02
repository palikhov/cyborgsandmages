import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { parseFragment } from 'parse5';
import { safePath } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { digest } from './translation-cache.mjs';
import { partition } from './translation-topics.mjs';

// A reading copy only. Never use rendered lines for matching, hashing or publication.
export function readingCopy(source, links = []) {
  function reference(kind, url, title) {
    links.push({ kind, url, title });
    return '[' + kind + links.length + ']';
  }
  function render(node, literal = false) {
    if (node.nodeName === '#text') return literal ? node.value : node.value.replace(/\s+/gu, ' ');
    const tag = node.tagName;
    if (['script','style','template'].includes(tag)) return '';
    const attrs = Object.fromEntries((node.attrs ?? []).map(a => [a.name,a.value]));
    const content = (node.childNodes ?? []).map(child => render(child, literal || tag === 'pre')).join('');
    if (tag === 'img') return reference('I', attrs.src, attrs.title) + ' ' + (attrs.alt ?? '');
    if (tag === 'a' && attrs.href) return content + reference('L', attrs.href, attrs.title);
    if (tag === 'br') return '\n';
    if (tag === 'hr') return '\n---\n';
    if (tag === 'pre') return '\n~~~\n' + content + '\n~~~\n';
    if (tag === 'code' && !literal) return '⟦' + content + '⟧';
    if (tag === 'em' || tag === 'i') return '*' + content + '*';
    if (tag === 'strong' || tag === 'b') return '**' + content + '**';
    if (/^h[1-6]$/.test(tag)) return '\n' + '#'.repeat(+tag[1]) + ' ' + content + '\n';
    if (tag === 'li') {
      const parent = node.parentNode;
      const start = Number(parent.attrs?.find(a => a.name === 'start')?.value ?? 1);
      const n = parent.childNodes.filter(n => n.tagName === 'li').indexOf(node);
      return '\n' + (parent.tagName === 'ol' ? (start + n) + '. ' : '- ') + content.trim() + '\n';
    }
    if (tag === 'td' || tag === 'th') return '| ' + content.trim() + ' ';
    if (tag === 'tr') return '\n' + content + '|\n';
    if (tag === 'blockquote') return '\n> ' + content.trim().replaceAll('\n', '\n> ') + '\n';
    if (['p','div','article','figure','figcaption','section','ul','ol','table'].includes(tag))
      return '\n' + content + '\n';
    return content;
  }
  const html = /<\/?(?:p|article|br|figure|img|a|em|strong|h[1-6]|div|section|table|ul|ol|blockquote|pre|li|span|b|i|code)\b[^>]*>/i.test(source.text);
  const body = html ? render(parseFragment(source.text)).split(/(~~~\n[\s\S]*?\n~~~)/g)
    .map((part,i) => i%2 ? part : part.replace(/[ \t]*\n[ \t]*/g,'\n').replace(/\n{2,}/g,'\n')).join('').trim() : source.text;
  return { text: source.title + '\n\n' + body + '\n', links };
}

// References are stable within the immutable packet. Keep all alternative
// meanings and every previous translation, even those supported only once.
export function compactView(selection, index, topic, sourceId, range) {
  const groups = partition(selection, index, topic, sourceId);
  const relevant = row => !range || row.occurrences.some(o => o.line >= range.start && o.line <= range.end);
  const lines = ['Тема ' + topic + ' · ID / оригинал / перевод / контекст / варианты. Позиции, источники и примечания — details по ID.'];
  const counts = {};
  for (const [group, all] of Object.entries(groups)) {
    const rows = all.filter(relevant);
    counts[group] = rows.length;
    if (!rows.length) continue;
    lines.push('[' + group + ']');
    for (const row of rows) {
      const { id, original, translation, aliases, context, series, system, editions, variants,
        forms, forbidden, priority, status, setting } = row;
      const extra = { aliases, system, editions, variants, forms, forbidden, priority, status, setting };
      lines.push([id, original, translation, context ?? series ?? '', JSON.stringify(extra).replace(/^{}$/,'')].join('\t').trimEnd());
    }
  }
  lines.push('[previous] номер @ / оригинал / переводы × число статей');
  for (const [i, row] of selection.previous.entries()) {
    if (!relevant(row)) continue;
    const key = '@' + (i+1);
    lines.push([key, row.original, ...row.examples.map(e => e.translation + ' ×' + e.count)].join('\t'));
  }
  counts.previous = selection.previous.filter(relevant).length;
  return { text: lines.join('\n') + '\n', counts };
}

export function details(full, keys) {
  const byId = new Map([...full.terms, ...full.titles].map(row => [row.id, row]));
  full.previous.forEach((row, i) => byId.set('@' + (i+1), row));
  return keys.map(key => {
    if (!byId.has(key)) throw new Error('Неизвестная ссылка ' + key);
    return byId.get(key);
  });
}

export function saveLocal(root, files) {
  const folder = '.agent-tmp/translation-packets/' + digest(...Object.entries(files).flat());
  mkdirSync(safePath(root, folder), { recursive: true });
  for (const [name, contents] of Object.entries(files)) {
    const path = safePath(root, folder + '/' + name);
    try { writeFileSync(path, contents, { flag: 'wx' }); }
    catch (e) {
      if (e.code !== 'EEXIST' || readFileSync(path,'utf8') !== contents) throw e;
    }
  }
  return folder;
}

// A part starts on an original line outside any top-level HTML element or
// Markdown code fence. Keep an oversized indivisible block intact.
export function ranges(text, limit = 12000) {
  const lines = text.split('\n');
  const protectedLines = new Set();
  if (text.length > limit && text.includes('<')) {
    const root = parseFragment(text, { sourceCodeLocationInfo: true });
    for (const node of root.childNodes) {
      const location = node.sourceCodeLocation;
      if (!node.tagName || !location) continue;
      for (let line = location.startLine; line < location.endLine; line++) protectedLines.add(line);
    }
  }
  const result = [];
  let start = 0, size = 0, fence;
  for (const [i, line] of lines.entries()) {
    const marker = /^\s{0,3}([~\x60]{3,})/.exec(line)?.[1];
    if (marker && (!fence || marker.startsWith(fence))) fence = fence ? null : marker;
    size += line.length + 1;
    if (i + 1 < lines.length && (size < limit || protectedLines.has(i+1) || fence)) continue;
    result.push({ start: start ? start + 3 : 1, end: i + 3, text: lines.slice(start,i+1).join('\n') });
    start = i+1;
    size = 0;
  }
  return result;
}

export function packet(root, source, selection, index, topic, sourceId) {
  const copy = readingCopy(source);
  const view = compactView(selection, index, topic, sourceId);
  const full = JSON.stringify(selection);
  const files = {};
  const parts = ranges(source.text);
  if (parts.length > 1) {
    const links = [];
    for (const [i, range] of parts.entries()) {
      const body = readingCopy({ ...source, text: range.text }, links);
      const terms = compactView(selection, index, topic, sourceId, range);
      files['part-' + (i + 1) + '.txt'] = body.text + '\n' + terms.text;
    }
    // Never issue part-specific link numbers that disagree with the complete copy.
    if (JSON.stringify(links) !== JSON.stringify(copy.links)) {
      for (const key of Object.keys(files)) delete files[key];
    }
  }
  const folder = saveLocal(root, {
    ...files,
    'source.txt': copy.text, 'links.json': JSON.stringify(copy.links),
    'terms.txt': view.text, 'full.json': full, 'snapshot.json': JSON.stringify(source),
  });
  return { folder, topic, parts: Object.keys(files).length, title: source.title, sourceSha: source.sha256, ...view.counts,
    sourceBytes: Buffer.byteLength(copy.text), termBytes: Buffer.byteLength(view.text) };
}
