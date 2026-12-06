import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArticle } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { saveSource } from '../.agents/skills/translate-publish-article/scripts/source-cache.mjs';
import { parseGlossary, selectTerms, checkTerms } from './translation-terminology.mjs';
import { auditLatest, readSourceSnapshot } from './audit-translation-terms.mjs';

const glossary = [
  '| Оригинал | Перевод | Контекст | Примечания |',
  '| --- | --- | --- | --- |',
  '| DC | КС | сокращение для Класса Сложности | |',
  '| Difficulty Class | Класс Сложности | | |',
  '| Artificer | Искусник | название класса | |',
  '| dwarf | дварф | | Женская форма «дварфийка». |',
  '| draft entry | | | |',
].join('\n');
const entries = parseGlossary(glossary);
const originalUrl = 'https://example.org/Artificer';
const article = (body, {title = 'Статья', description = 'Описание', date = '2026-12-06'} = {}) =>
  `---\ntitle: "${title}"\ndescription: "${description}"\ndate: ${date}\ntags: [Перевод, D&D 5e]\n---\n\n[Оригинал](<${originalUrl}>)\n\n${body}\n`;
const diagnostics = (text, sourceText = '') => checkTerms(parseArticle(text), entries, {sourceText});
const lineOf = (text, fragment) => text.split('\n').findIndex(line => line.includes(fragment)) + 1;

function workspace(t) {
  const root = mkdtempSync(join(tmpdir(), 'terminology-test-'));
  t.after(() => {
    assert.equal(dirname(resolve(root)), resolve(tmpdir()));
    assert.ok(basename(root).startsWith('terminology-test-'));
    rmSync(root, {recursive: true, force: true});
  });
  return root;
}

test('term selection retains the project translation, contextual notes and each source occurrence', () => {
  const source = 'An Artificer joins a dwarf.\nArtificers make a DC 12 check.';
  const found = selectTerms(source, entries);
  assert.deepEqual(found.map(term => term.original).sort(), ['Artificer', 'DC', 'dwarf']);
  const artificer = found.find(term => term.original === 'Artificer');
  assert.equal(artificer.translation, 'Искусник');
  assert.equal(artificer.context, 'название класса');
  assert.deepEqual(artificer.occurrences.map(hit => hit.line), [1, 2]);
  assert.ok(artificer.occurrences.every(hit => hit.excerpt.includes(hit.match)));
  assert.match(found.find(term => term.original === 'dwarf').notes, /дварфийка/);
  assert.equal(entries.some(entry => entry.original === 'draft entry'), false);
  const edited = parseGlossary(glossary.replace('| КС |', '| Проверочный вариант |'));
  assert.equal(selectTerms('DC 15', edited)[0].translation, 'Проверочный вариант');
});

test('proper names, code and URLs stay outside source selection and diagnostics', () => {
  const source = 'DC Comics and AC/DC.\n`DC 15`\nhttps://example.org/artificer';
  assert.deepEqual(selectTerms(source, entries), []);
  const text = article([
    'DC Comics, AC/DC и изобретательность героев.',
    'Сосед оказался настоящим изобретателем.',
    '[Материал](https://example.org/artificer) и `СЛ 15`.',
    '```text\nПроверка со СЛ 15\n```',
  ].join('\n\n'));
  assert.deepEqual(diagnostics(text, source), []);
});

test('numeric DC findings point to each visible location in the full MDX file', () => {
  const text = article([
    '## Проверка со СЛ 11',
    '| Спасбросок | Порог |\n| --- | --- |\n| Мудрость | СЛ 13 |',
    '![Проверка со СЛ 14](/images/example.webp)',
    'Подпись. Проверка со СЛ 15.',
  ].join('\n\n'), {title: 'Проверка со СЛ 10', description: 'Проверка со СЛ 12'});
  const results = diagnostics(text, 'Make a DC 15 check.');
  for (const n of [10, 11, 12, 13, 14, 15]) {
    const line = lineOf(text, `СЛ ${n}`);
    assert.ok(results.some(hit => hit.severity === 'error' && hit.line === line), `Missing diagnostic on line ${line}`);
  }
});

test('correct acronym alone does not hide bad Russian agreement or preposition', () => {
  const text = article('Обычная КС такой проверки — 15.\n\nСовершите проверку со КС 12.');
  const results = diagnostics(text);
  for (const fragment of ['Обычная КС', 'со КС']) {
    assert.ok(results.some(hit => hit.line === lineOf(text, fragment)), fragment);
  }
  assert.deepEqual(diagnostics(article('Обычный КС такой проверки — 15. Совершите проверку с КС 12.')), []);
});

test('a DC 5 error cites the matching source paragraph even when DC 15 appears earlier', () => {
  const text = article('Выломать железную решётку — КС 15.\n\nПоднять щеколду — СЛ 5.');
  const findings = diagnostics(text, 'Force the iron gate: DC 15.\n\nLift the latch: DC 5.');
  const hit = findings.find(item => item.line === lineOf(text, 'Поднять щеколду'));
  assert.ok(hit, JSON.stringify(findings));
  assert.equal(hit.severity, 'error');
  assert.match(hit.source, /Lift the latch: DC 5/);
  assert.doesNotMatch(hit.source, /DC 15/);
  assert.match(hit.excerpt, /щеколду — СЛ 5/);
});

test('a later valid first-mention gloss cannot cover a previous unglossed class mention', () => {
  const text = article('В статье рассказывается об искуснике.\n\nПодклассы искусника (*Artificer*) дают новые инструменты.');
  const findings = diagnostics(text, 'The artificer class and its subclasses.');
  assert.ok(findings.some(hit => hit.line === lineOf(text, 'об искуснике')));
  const correct = article('В статье рассказывается об искуснике (*Artificer*).\n\nУ искусника-каллиграфа новые инструменты.');
  assert.deepEqual(diagnostics(correct, 'The artificer class and its subclasses.'), []);
});

test('a valid earlier mention cannot hide an explicit subclass mismatch with source evidence', () => {
  const text = article('Речь об искуснике (*Artificer*).\n\nТеперь рассмотрим подкласс изобретателя.');
  const findings = diagnostics(text, 'We discuss the Artificer.\nNow consider the artificer subclass.');
  const hit = findings.find(item => item.line === lineOf(text, 'подкласс изобретателя'));
  assert.ok(hit, JSON.stringify(findings));
  assert.equal(hit.severity, 'error');
  assert.match(hit.source, /artificer subclass/i);
  assert.match(hit.excerpt, /изобретателя/i);
});

test('an inventor can still be an ordinary inventor in an article about the Artificer', () => {
  const text = article('Искусник (*Artificer*) получает инструменты.\n\nМестный изобретатель открыл мастерскую.');
  const findings = diagnostics(text, 'The Artificer gains tools.\nA local inventor opened a workshop.');
  const hit = findings.find(item => item.line === lineOf(text, 'Местный изобретатель'));
  assert.ok(hit, JSON.stringify(findings));
  assert.equal(hit.severity, 'warning');
  assert.ok(hit.source);
  assert.match(hit.excerpt, /Местный изобретатель/);
  assert.ok(findings.every(item => item.severity !== 'error'));
});

test('English class name in ordinary Russian prose needs review even when no Russian form was written', () => {
  const text = article('Класс Artificer получает инструменты.');
  const findings = diagnostics(text, 'The Artificer class gains tools.');
  assert.ok(findings.some(hit => hit.line === lineOf(text, 'Класс Artificer') && /Artificer/.test(hit.excerpt)));
});

test('native saved snapshots are verified before using their source text', t => {
  const root = workspace(t);
  const textFile = join(root, 'original.txt');
  writeFileSync(textFile, 'An artificer subclass.');
  const {snapshot} = saveSource({cacheDir: root, sourceUrl: originalUrl, canonicalUrl: originalUrl, title: 'The Artificer',
    author: 'Author', textFile, links: [], images: []});
  assert.equal(readSourceSnapshot(snapshot, originalUrl).text, 'An artificer subclass.');
  assert.throws(() => readSourceSnapshot(snapshot, 'https://example.org/other'));
  const saved = JSON.parse(readFileSync(snapshot, 'utf8'));
  writeFileSync(snapshot, JSON.stringify({...saved, text: 'Different content'}));
  assert.throws(() => readSourceSnapshot(snapshot, originalUrl));
});

test('archive uses publication dates with stable ties, scans selected bad bodies and keeps the remaining results', async t => {
  const root = workspace(t);
  const posts = join(root, 'src/content/posts/translations');
  mkdirSync(posts, {recursive: true});
  writeFileSync(join(root, 'translation-glossary.md'), glossary);
  for (const [file, date, body] of [
    ['new-b', '2026-12-06T09:00:00+02:00', 'Проверка со СЛ 10.'],
    ['old', '2026-12-05', '{unterminated'],
    ['new-a', '2026-12-06T07:00:00Z', '{unterminated'],
  ]) writeFileSync(join(posts, file + '.mdx'), article(body, {date}));
  const report = await auditLatest(root, 2);
  assert.equal(report.scanned, 2);
  assert.deepEqual(report.files.map(item => basename(item.article)), ['new-a.mdx', 'new-b.mdx']);
  assert.ok(report.files.every(item => item.diagnostics.some(hit => hit.severity === 'error')));
});
