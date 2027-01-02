import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { topicIndex, sourceTopic } from './translation-topics.mjs';
import { readRecords } from './translation-glossary.mjs';
import { createSelector } from './audit-translation-terms.mjs';
import { readingCopy, ranges, compactView, details } from './translation-packet.mjs';

test('classify meanings, not just archive names or English strings', () => {
  const rows = readRecords(readFileSync(new URL('../translation-glossary.jsonl', import.meta.url),'utf8'));
  const index = topicIndex(rows);
  assert.equal(index.size, rows.length);
  for (const [id,label] of [['00161','eberron'],['05161','forgotten-realms'],['02977','forgotten-realms'],
    ['00049','general'],['00164','greyhawk'],['00003','rules']])
    assert.ok(index.get('term-'+id).includes(label));
  assert.ok(rows.some(r => r.original === 'Saving Throw' && index.get(r.id).includes('rules')));
  assert.equal(sourceTopic({canonicalUrl:'https://keith-baker.com/bards'}),'eberron');
  assert.throws(() => sourceTopic({},'bad'));
  assert.throws(() => readRecords('{"id":"x","original":"x","translation":"х","topics":["typo"]}'));
});

test('one selector preserves collisions, aliases, matches, fallback, linked titles and history references', t => {
  const root = mkdtempSync(join(tmpdir(), 'translation-packets-'));
  t.after(() => rmSync(root,{recursive:true, force:true}));
  const archive = 'wizards-forgotten-realms';
  const rows = [
    {id:'RU-001', kind:'title', series:'Series', original:'Bards', translation:'Барды', archive},
    {id:'city',original:'Sharn',translation:'Шарн',topics:['eberron'],aliases:['Sharne'],forms:{genitive:'Шарна'}},
    {id:'folk',original:'sharn',translation:'шарн',archive,notes:'народ',forbidden:['город']},
    {id:'song',original:'song',translation:'песня',archive,sources:['RU-001']},
    {id:'other',original:'only',translation:'только',topics:['general']},
    {id:'draft',original:'sharn',translation:'шар',status:'draft'},
  ];
  writeFileSync(join(root,'translation-glossary.jsonl'), rows.map(r=>JSON.stringify(r)).join('\n'));
  const snapshot = join(root,'source.json');
  const url = 'https://example.org/book';
  const text = 'Sharn and Sharne. A song. Sharn.';
  writeFileSync(snapshot, JSON.stringify({sourceUrl:url,canonicalUrl:url,text,title:'Bards',
    sha256:createHash('sha256').update(text).digest('hex')}));
  const select = createSelector(root);
  const full = select({snapshot});
  const a = select({snapshot,topic:'eberron',sourceId:'RU-001'},true);
  const b = select({snapshot,topic:'forgotten-realms'},true);
  assert.notEqual(a.folder,b.folder);
  assert.equal(a.linked,2);
  assert.equal(a.fallback,1);
  assert.equal(a.primary,1);
  assert.equal(b.primary,3);
  const load = name => readFileSync(join(root,a.folder,name),'utf8');
  assert.deepEqual(JSON.parse(load('full.json')),full);
  assert.equal(details(full,['city'])[0].occurrences.length,3);
  assert.match(load('terms.txt'),/Sharne/);
  assert.match(load('terms.txt'),/Шарна/);
  assert.match(load('terms.txt'),/город/);
  assert.doesNotMatch(load('terms.txt'),/draft/);
  assert.throws(()=>select({snapshot,canonicalUrl:'https://example.org/other'},true));
  assert.throws(()=>select({snapshot,sourceId:'wrong'},true));
  full.previous = [{original:'test',examples:['а','б','в'].map(translation=>({translation,count:1}))}];
  assert.match(compactView(full,topicIndex(rows),'general').text,/в ×1/);
  assert.deepEqual(details(full,['@1']),full.previous);
  assert.throws(()=>details(full,['absent']));
});

test('reading copy keeps links, images, emphasis, code, lists and tables without executable markup', () => {
  const source = {title:'Title',text:'<h2>Start</h2><p><a href="https://example.org">A &amp; B</a><em>C</em></p>' +
    '<figure><img src="i.png" alt="map"><figcaption>Caption</figcaption></figure><script>wrong</script>' +
    '<ol start="3"><li>First</li></ol><table><tr><td>Cell</td></tr></table><pre>  x  y</pre>'};
  const copy = readingCopy(source);
  assert.deepEqual(copy.links.map(x=>x.url),['https://example.org','i.png']);
  for (const bit of ['## Start','A & B[L1]','*C*','[I2] map','Caption','3. First','| Cell |','  x  y'])
    assert.ok(copy.text.includes(bit),bit);
  assert.doesNotMatch(copy.text,/wrong|https/);
  const input = '<p>one\ntwo</p>\n<p>three</p>\n~~~\na\n~~~';
  const parts = ranges(input,2);
  assert.equal(parts.map(part=>part.text).join('\n'), input);
  assert.equal(parts.length,3);
  assert.equal(parts[1].start,5);
});
