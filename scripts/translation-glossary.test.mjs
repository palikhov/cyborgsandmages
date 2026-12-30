import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { migrate, renderMarkdown } from './glossary.mjs';
import { parseGlossary, readRecords } from './translation-glossary.mjs';
import { glossaryIndex, candidates, selectTerms, checkTerms } from './translation-terminology.mjs';
import { parseArticle } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';

const dwarf = { id: 'dwarf', original: 'dwarf', translation: 'дварф' };
const encode = rows => rows.map(row => JSON.stringify(row)).join('\n');
const doc = body => parseArticle('---\ntitle: "Статья"\n---\n\n[Оригинал](https://example.org/)\n\n' + body + '\n');

test('invalid records fail with line numbers, without fallback to Markdown', () => {
  const line = JSON.stringify(dwarf);
  for (const bad of ['{', ' ', line, '| dwarf | дварф | | |', ...[
    { translation: '' }, { original: ' dwarf' }, { alaises: [] }, { aliases: 'dwarves' },
    { forms: { plural: [] } }, { aliases: ['dwarf'] }, { forbidden: ['дварф'] },
    { archive: 'wizards-forgotten-realms', sources: ['XX-001'] }, { kind: 'title' },
  ].map(fields => JSON.stringify({ ...dwarf, id: 'other', ...fields }))]) {
    assert.throws(() => parseGlossary(line + '\n' + bad + '\n'), /jsonl:2/);
  }
  assert.throws(() => parseGlossary(''));
  assert.deepEqual(parseGlossary('\uFEFF' + line + '\r\n'), [dwarf]);
});

test('legacy migration keeps punctuation, escapes, order and full notes, and rejects missing cells', () => {
  const raw = [
    '| Оригинал | Перевод | Контекст | Примечания |', '| --- | --- | --- | --- |',
    '|Faerûn, Faerun|Фаэрун|материк|слово \\| пример|',
    '| Hasbro, Inc. | Hasbro, Inc. | компания | |',
    '| V, S | В, С | компоненты | |', '| open/close | открыть/закрыть | | |', '',
  ].join('\n');
  const rows = readRecords(migrate(raw));
  assert.equal(rows.length, 4);
  assert.equal(rows[0].notes, 'слово | пример');
  assert.deepEqual(rows[0].aliases, ['Faerun']);
  assert.deepEqual(selectTerms('Hasbro V S open close', rows), []);
  const text = 'Faerun, Faerûn. Hasbro, Inc. V, S and open/close';
  const selected = selectTerms(text, candidates(text, rows, glossaryIndex(rows)));
  assert.equal(selected.length, 4);
  assert.equal(selected[0].occurrences.length, 2);
  assert.throws(() => migrate(raw.replace('|материк|', '|')));
  assert.throws(() => migrate(raw.replace('компоненты', 'компоненты\nпотерянный текст')));
});

test('a nested alias of the same record counts once, a second standalone alias still counts', () => {
  const rows = [{ id: 'river', original: 'River Sargauth', aliases: ['Sargauth'], translation: 'Саргаут' }];
  const hits = selectTerms('River Sargauth. Sargauth.', rows);
  assert.deepEqual(hits[0].occurrences.map(hit => hit.match), ['River Sargauth', 'Sargauth']);
});

test('one Russian match cannot cover several occurrences, aliases or plural inflections', () => {
  const rows = parseGlossary(encode([{ ...dwarf, aliases: ['dwarves', 'stout folk'],
    variants: ['карлик'], forms: { plural: 'коротышки' }, forbidden: ['гном'] }]));
  const coverage = {};
  const diagnostics = checkTerms(doc('Дварф (*dwarf*). Гном. Карлик.\n\n![Коротышки](/a.png)'), rows,
    { sourceText: 'Dwarf dwarves\nstout folk and dwarves.', coverage });
  assert.equal(coverage.occurrences.total, 4);
  assert.equal(coverage.occurrences.candidates, 3);
  assert.equal(coverage.occurrences.unmatched, 1);
  assert.deepEqual(coverage.occurrences.groups[0].source, [[1,1],[1,7],[2,1],[2,16]]);
  assert.equal(coverage.occurrences.forbidden, 1);
  assert.ok(diagnostics.some(d => d.kind === 'forbidden' && d.id === 'dwarf' && d.actual === 'Гном'));
  checkTerms(doc('Дварф (*dwarf*).'), rows, { coverage });
  assert.equal(coverage.occurrences.total, 0);
});

test('all relevant senses survive priority ordering and one source position counts once', () => {
  const rows = parseGlossary(encode([dwarf,
    { ...dwarf, id: 'star', translation: 'карлик', context: 'звезда', priority: 10 },
    { ...dwarf, id: 'draft', status: 'draft' },
    { ...dwarf, id: 'RU-001', kind: 'title', archive: 'wizards-forgotten-realms', series: 'RU' },
  ]));
  assert.deepEqual(selectTerms('Dwarf', rows).map(row => row.id), ['star', 'dwarf']);
  const coverage = {};
  checkTerms(doc('Карлик.'), rows, { coverage, sourceText: 'Dwarf' });
  assert.equal(coverage.occurrences.total, 1);
  assert.equal(coverage.occurrences.review, 1);
  assert.equal(coverage.occurrences.unmatched, 0);
  assert.deepEqual(coverage.occurrences.groups[0].ids, ['star', 'dwarf']);
});

test('committed Markdown matches JSONL, including the separate archive titles', () => {
  const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8').replaceAll('\r\n','\n');
  const rows = readRecords(read('translation-glossary.jsonl'));
  const titles = rows.filter(r => r.kind === 'title');
  assert.ok(titles.some(row => row.id === 'PG-014' && row.translation.includes(' — ')));
  assert.ok(rows.some(row => row.sources?.includes('AL-012')));
  assert.ok(renderMarkdown(rows) === read('translation-glossary.md'), 'pnpm translation:glossary export');
});
