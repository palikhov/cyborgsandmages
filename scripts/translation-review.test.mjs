import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { parseArticle } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { checkTerms, parseGlossary, selectTerms } from './translation-terminology.mjs';
import { groupFindings } from './translation-review.mjs';
import { auditBatch, runReviewBatch } from './audit-translation-terms.mjs';

const doc = body => '---\ntitle: "Статья"\ndate: 2026-12-29\ntranslator: Codex\n---\n\n[Оригинал](https://example.org/book)\n\n' + body + '\n';
function run(body, sourceText, glossary = '') {
  const coverage = {};
  const hits = checkTerms(parseArticle(doc(body)), glossary ? parseGlossary(glossary) : [], { sourceText, coverage });
  return { hits, coverage };
}
test('grouping retains every occurrence and separates contexts and severities', () => {
  const d = { term: 'power', actual: 'сила', kind: 'pair', line: 2, severity: 'warning' };
  const groups = groupFindings([{ article: 'a', diagnostics: [d, {...d, context:'4e'}] },
    { article:'b', diagnostics:[{...d,line:5}, {...d,severity:'error'}] }]);
  assert.equal(groups.length,3);
  assert.deepEqual(groups.find(g=>g.locations.length===2).locations.map(x=>[x.article,x.line]),[['a',2],['b',5]]);
});
test('declension retains contrast between related words and wrong bilingual pairs', () => {
  const g = '{"id":"e0","original":"line of acid","translation":"струя кислоты"}\n{"id":"e1","original":"Greyhawk","translation":"Грейхок"}\n{"id":"e2","original":"Underdark","translation":"Подземье"}';
  assert.deepEqual(run('В Грейхоке над Подземьем. Струю кислоты (*line of acid*).', 'Greyhawk Underdark line of acid',g).hits,[]);
  assert.ok(run('Линию кислоты.','A line of acid.',g).hits.some(d=>d.kind==='variant'));
  assert.ok(run('В Подземье. Чужая страна (*Greyhawk*).','Greyhawk',g).hits.some(d=>d.kind==='pair'));
});
test('typos in source and independent Russian variants, including unknown names', () => {
  const g = '{"id":"e0","original":"Dalaran","translation":"Даларан","context":"город"}';
  assert.ok(run('В Даларане.', 'Dalran', g).coverage.review.some(x => x.candidate==='Dalaran'));
  assert.ok(run('Бой с Ксанатаром.', 'Xanthar').hits.some(x => x.term==='Xanathar' && x.source.includes('Xanthar')));
  assert.ok(run('Ксанатар.','').hits.some(x => x.term==='Xanathar'));
  assert.deepEqual(run('Занатар.', 'Xanthar').hits, []);
  assert.deepEqual(run('Ксанатар.', 'Xanthar','{"id":"e0","original":"Xanathar","translation":"Ксанатар"}').hits, []);
  assert.ok(run('Монстр.', 'Monstrousity').coverage.review.some(x=>x.candidate==='Monstrosity'));
});
test('retained decisions are conditional, with explicit evidence and exceptions', () => {
  const g='{"id":"e0","original":"Power attack","translation":"Мощная атака"}\n{"id":"e1","original":"Greyhawk","translation":"Грейхок"}';
  const body='## Способности, общие для всех демонов Мистары\n\nСовершает атаку силой (*Power attack*).';
  const good=run(body,'make a Power attack',g);
  assert.deepEqual(good.hits,[]);
  assert.ok(good.coverage.decisions[0].evidence);
  assert.ok(run(body.replace('Мистары','3.5'),'make a Power attack',g).hits.length);
  assert.ok(run('Living Greyhawk','Living Greyhawk. Greyhawk is a world.',g).hits.length);
  assert.deepEqual(run('Living Greyhawk','Living Greyhawk',g).hits,[]);
  assert.equal(selectTerms('D&DC71 D&DC56 DC 15', [{original:'DC'}])[0].occurrences.length,1);
});
test('batch cache validates inputs and invalidates dependent entries only', t => {
  const root=mkdtempSync(join(tmpdir(),'audit-batch-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const dir='src/content/posts/translations';
  mkdirSync(join(root,dir),{recursive:true});
  const article=dir+'/a.mdx', prior=dir+'/old.mdx', snapshot=join(root,'a.json');
  const g = '{"id":"e0","original":"dwarf","translation":"дварф"}\n{"id":"e1","original":"tiger","translation":"тигр"}';
  const write = (path,text) => writeFileSync(join(root,path),text);
  write(article,doc('Дварф.'));
  write('translation-glossary.jsonl',g);
  const save = (text, url='https://example.org/book') => writeFileSync(snapshot,JSON.stringify({text,
    canonicalUrl:url,sourceUrl:url,title:'Book',sha256:createHash('sha256').update(text).digest('hex')}));
  save('dwarf');
  const audit = () => auditBatch(root,[{article,snapshot}]);
  assert.equal(audit().cached,0);
  assert.equal(audit().cached,1);
  write('translation-glossary.jsonl',g.replace('тигр','кошка'));
  assert.equal(audit().cached,1);
  write('translation-glossary.jsonl',g.replace('дварф','гном'));
  assert.equal(audit().cached,0);
  write(prior,doc('Дварф (*dwarf*).').replace('12-29','12-01'));
  assert.equal(audit().cached,0);
  write(prior,doc('Дварф (*dwarf*). Тигр (*tiger*).').replace('12-29','12-01'));
  assert.equal(audit().cached,1);
  write(article,doc('Гном.'));
  assert.equal(audit().cached,0);
  save('another dwarf');
  assert.equal(audit().cached,0);
  save('another dwarf','https://example.org/other');
  assert.equal(audit().ok,false);
  writeFileSync(snapshot,'{}');
  assert.equal(audit().ok,false);
  assert.equal(auditBatch(root,[{article,snapshot:null}]).sourceChecked,0);
  assert.equal(auditBatch(root,[{article}]).ok,false);
});

test('parallel review preserves order across batches, rejects stale files and permits explicit MDX only', async t => {
  const root = mkdtempSync(join(tmpdir(), 'review-queue-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const dir = 'src/content/posts/translations';
  mkdirSync(join(root, dir), {recursive: true});
  writeFileSync(join(root, 'translation-glossary.jsonl'), '{"id":"e0","original":"dwarf","translation":"дварф"}');
  const records = Array.from({ length: 51 }, (_, i) => {
    const article = dir + '/test-' + i + '.mdx';
    writeFileSync(join(root, article), doc('Дварф. '.repeat(1 + i % 7)));
    return { article, snapshot: null };
  });
  const result = await runReviewBatch(root, records, 2);
  assert.equal(result.ok, true);
  assert.equal(result.sourceChecked, 0);
  assert.deepEqual(result.files.map(r => r.article), records.map(r => r.article));
  const stale = await runReviewBatch(root, [{ ...records[0], sha: 'wrong' }, { article: records[1].article }]);
  assert.equal(stale.errors, 2);
  assert.equal(stale.cached, 0);
  await assert.rejects(runReviewBatch(root, [records[0], records[0]]), /повторов/);
});
