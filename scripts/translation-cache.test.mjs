import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { cached, digest } from './translation-cache.mjs';
import { candidates, glossaryIndex, selectTerms } from './translation-terminology.mjs';

test('index preserves occurrences, variants, punctuation, and ordering', () => {
  const entries = ['dwarf', 'snowdwarf', 'X', 'box', 'DC', 'AC', 'rest',
    'city', 'The King’s Gate', 'King', 'Kelvin', 'bridge passage', 'noise', 'unrelated', 'Ólafr', 'king', 'dwarf',
    'Drow mage', 'axe+1', 'Gods', 'Dwarf'].map(original => ({ original, aliases: original === 'X' ? ['axe', 'ogre'] : [] }));
  const text = "Dwarves, axes and ogres. Boxes in cities. DC 14. The King's   Gate.\n" +
    "bridge `ignored` passage. Washington, DC. AC/DC. DCs? ſtill reſt, Kelvin. ÓLAFR. Drow\tmages axe+1. Gods\n" +
    "~~~\nnoise\n~~~\n[King](https://example.com/noise) " + String.fromCharCode(96) + "noise" + String.fromCharCode(96);
  const selected = candidates(text, entries, glossaryIndex(entries));
  assert.ok(selected.length < entries.length);
  assert.deepEqual(selectTerms(text, selected), selectTerms(text, entries));
});

test('invalidates changed keys, ignores incomplete entries and propagates computation failures', t => {
  const folder = mkdtempSync(join(tmpdir(), 'translation-cache-'));
  t.after(() => rmSync(folder, { recursive: true, force: true }));
  assert.notEqual(digest('ab', 'c'), digest('a', 'bc'));
  let calls = 0;
  const run = key => cached('article', digest(key), () => ++calls, folder);
  assert.equal(run('one'), 1);
  assert.equal(run('one'), 1);
  assert.equal(run('two'), 2);
  const path = join(folder, readdirSync(folder)[0]);
  writeFileSync(path, '{');
  assert.equal(run('two'), 3);
  writeFileSync(path, JSON.stringify({ key: digest('two'), value: 10, sum: 'bad' }));
  assert.equal(run('two'), 4);
  assert.throws(() => cached('article', 'three', () => { throw Error('stop'); }, folder), /stop/);
});
