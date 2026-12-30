import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArticle } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { saveSource } from '../.agents/skills/translate-publish-article/scripts/source-cache.mjs';
import { parseGlossary, selectTerms, checkTerms } from './translation-terminology.mjs';
import { auditCategory, auditLatest, auditSpellcasting, readSourceSnapshot } from './audit-translation-terms.mjs';
import { loadConcordance } from './translation-concordance.mjs';

const glossary = [
  '{"id":"DC","original":"DC","translation":"КС","context":"сокращение для Класса Сложности"}',
  '{"id":"Difficulty-Class","original":"Difficulty Class","translation":"Класс Сложности"}',
  '{"id":"Artificer","original":"Artificer","translation":"Искусник","context":"название класса"}',
  '{"id":"dwarf","original":"dwarf","translation":"дварф","notes":"Женская форма «дварфийка»."}',
  '{"id":"draft-entry","original":"draft entry","translation":"черновик","status":"draft"}',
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
  const edited = parseGlossary(glossary.replace('КС', 'Проверочный вариант'));
  assert.equal(selectTerms('DC 15', edited)[0].translation, 'Проверочный вариант');
});

test('spellcasting terms agree in the project glossary and match common source forms', () => {
  const terms = parseGlossary(readFileSync(new URL('../translation-glossary.jsonl', import.meta.url), 'utf8'))
    .filter(e => ['casting a spell', 'casting', 'battlefield castings'].includes(e.original));
  const source = 'Cast a spell. Casts the spell. Casting spells. Cast the spells. Battlefield castings.';
  const selected = selectTerms(source, terms);
  assert.deepEqual(Object.fromEntries(selected.map(t => [t.original, t.translation])), {
    'casting a spell': 'сотворять заклинание',
    casting: 'сотворение заклинания',
    'battlefield castings': 'сотворение заклинаний в бою',
  });
  assert.equal(selected.find(t => t.original === 'casting a spell').occurrences.length, 4);
  assert.deepEqual(selectTerms('Cast iron.', terms), []);
});

test('Russian spellcasting errors are found across inline formatting, metadata and tables without a source', () => {
  const text = article([
    '## Наложение заклинания',
    'Наложить на себя **защитное** [заклинание](/magic).',
    'Заклинание (*spell*), которое вы наложили.',
    'Накладывая\nзаклинания, следите за временем.',
    '![Ранее наложенное заклинание](/img.png)',
    '| Кто | Что |', '| --- | --- |', '| Маг | накладывает заговор |',
    'Заклинание накладывается бонусным действием.',
    'Время наложения — 1 раунд.',
  ].join('\n'), {title: 'Как накладывать заклинания', description: 'Заклинание можно наложить на цель.'});
  const hits = diagnostics(text).filter(d => d.kind === 'spellcasting');
  assert.deepEqual(hits.map(d => d.line).sort((a,b) => a-b),
    ['title:', 'description:', '##', 'Наложить', 'которое', 'Накладывая', '![', '| Маг', 'бонусным', 'Время']
      .map(fragment => lineOf(text, fragment)));
  assert.ok(hits.every(d => d.severity === 'error'));
});

test('effects, ordinary usage, code and links do not trigger casting corrections', () => {
  const text = article([
    'Сотворите заклинание. Заклинание накладывает на врага штраф.',
    'Наложение рук. Наложение чар. Наложить эффект заклинания.',
    'Вы накладываете магическую ауру вокруг цели заклинания.',
    'Вы накладываете на страницу меметическое плетение заклинания.',
    'Ограничения, налагаемые *атимией*. Наложить на цель Кровавое проклятие (*Blood Curse*).',
    'Наложить помеху при сотворении заклинания. Наложницы заклинателя.',
    '`наложить заклинание` и [текст](/наложить-заклинание).',
  ].join('\n\n'));
  assert.deepEqual(diagnostics(text).filter(d => d.kind === 'spellcasting'), []);
});

test('site audit checks every category and reports ambiguous spell titles separately', t => {
  const root = workspace(t);
  writeFileSync(join(root, 'translation-glossary.jsonl'), [glossary,
    '{"id":"magic-missile","original":"magic missile","translation":"волшебная стрела","context":"заклинание"}',
    '{"id":"shield","original":"shield","translation":"щит","context":"заклинание D&D 3.5"}',
    '{"id":"curse","original":"curse","translation":"проклятие","context":"заклинание"}',
  ].join('\n'));
  for (const [name, body] of Object.entries({
    'articles': 'Сотворить заклинание. Наложить проклятие.',
    'srd': 'Воины, способные накладывать щит.',
    'translations': 'Наложили заклинание и не заметили.',
    'eberron': 'Наложить *снятие проклятия*. Наложить на себя «Щит». Наложить полёт (*fly*). Маг наложил волшебную стрелу.',
  })) {
    const dir = join(root, 'src/content/posts', name);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'test.mdx'), article(body));
  }
  const report = auditSpellcasting(root);
  assert.equal(report.ok, false);
  assert.equal(report.scanned, 4);
  assert.equal(report.errors, 1);
  assert.equal(report.warnings, 5);
  assert.equal(report.files.length, 3);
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
  writeFileSync(join(root, 'translation-glossary.jsonl'), glossary);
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

test('all glossary rows, aliases, contextual choices and inflected words participate in review', () => {
  const custom = parseGlossary([
    '{"id":"Xanathar","original":"Xanathar","translation":"Занатар","context":"имя"}',
    '{"id":"radiant-damage","original":"radiant damage","translation":"лучистый урон","context":"вид урона"}',
    '{"id":"cold-iron","original":"cold iron","translation":"холодное железо","aliases":["frost iron"]}',
    '{"id":"party","original":"party","translation":"группа","context":"игра"}',
    '{"id":"party-2","original":"party","translation":"вечеринка","context":"праздник"}',
    '{"id":"Waystone","original":"Waystone","translation":"путевой камень"}',
  ].join('\n'));
  const sourceText = 'Xanathar’s party suffers <em>radiant</em> damage. Frost iron. Waystone.';
  const coverage = {};
  const correct = article('У Занатара на вечеринке. Пять единиц лучистого урона. Из холодного железа. У путевого камня.');
  assert.deepEqual(checkTerms(parseArticle(correct), custom, { sourceText, coverage }), []);
  assert.equal(coverage.selected, 6);
  const bad = article('Занатар. У Ксанатара на вечеринке. Урон излучением (*radiant damage*).');
  const findings = checkTerms(parseArticle(bad), custom, { sourceText });
  for (const term of ['Xanathar', 'radiant damage', 'Frost iron', 'Waystone']) {
    assert.ok(findings.some(d => d.term === term && d.source && d.severity === 'warning'), term);
  }
  assert.ok(findings.some(d => d.line === lineOf(bad, 'Ксанатара') && d.kind === 'spelling'));
});

test('a second, wrong bilingual pair is flagged even without a snapshot, including image alt', () => {
  const custom = parseGlossary('{"id":"warlock","original":"warlock","translation":"колдун","context":"класс"}');
  const text = article('Колдун (*warlock*).\n\n![Чернокнижник (warlock)](/images/a.jpg)\n\n`Ложь (warlock)`');
  const hits = checkTerms(parseArticle(text), custom);
  assert.equal(hits.length, 1);
  assert.equal(hits[0].line, lineOf(text, 'Чернокнижник'));
  assert.match(hits[0].message, /колдун/);
});

test('earlier translations supply attributed examples, including shortened possessives, but never override the dictionary', t => {
  const root = workspace(t);
  const dir = 'src/content/posts/translations';
  mkdirSync(join(root, dir), {recursive: true});
  const previous = dir + '/book.mdx';
  const body = '«Руководство Занатара обо всём» (*Xanathar’s Guide to Everything*). Повелитель Клинков (*Lord of Blades*).';
  writeFileSync(join(root, previous), article(body, { date: '2026-12-01' }));
  for (const [name, date] of [['later', '2026-12-07'], ['self', '2026-11-01'], ['draft', '2026-12-01']]) {
    const text = article('Ксанатар (*Xanathar*).', { date });
    writeFileSync(join(root, dir, name + '.mdx'), name === 'draft' ? text.replace('title:', 'draft: true\ntitle:') : text);
  }
  const path = dir + '/self.mdx';
  const content = parseArticle(article('В книге Ксанатара. Властелин Клинков.'));
  const options = { corpus: loadConcordance(root), path, sourceText: "Xanathar's subclasses. Lord of Blades." };
  const hits = checkTerms(content, [], options);
  assert.ok(hits.some(d => d.term === 'Xanathar' && d.reference === previous && d.expected.includes('Занатара')));
  assert.ok(hits.some(d => d.term === 'Lord of Blades' && d.expected.includes('Повелитель Клинков')));
  const override = parseGlossary('{"id":"Xanathar","original":"Xanathar","translation":"Ксанатар"}');
  assert.ok(!checkTerms(content, override, options).some(d => d.term === 'Xanathar'));
  writeFileSync(join(root, previous), article('Другая книга.', { date: '2026-12-01' }));
  const updated = checkTerms(content, [], { ...options, corpus: loadConcordance(root) });
  assert.ok(!updated.some(d => d.reference === previous || d.term === 'Lord of Blades'));
  assert.deepEqual(updated.map(d => [d.term, d.reference]), [['Xanathar', 'translation-rules/terminology.md']]);
});

test('category includes all its MDX files and fails on an incomplete supplied snapshot index', t => {
  const root = workspace(t);
  const dir = 'src/content/posts/eberron';
  mkdirSync(join(root, dir), {recursive: true});
  writeFileSync(join(root, 'translation-glossary.jsonl'), glossary);
  writeFileSync(join(root, dir, 'a.mdx'), article('Один'));
  writeFileSync(join(root, dir, 'b.mdx'), article('Два'));
  const report = auditCategory(root, 'eberron', {});
  assert.equal(report.scanned, 2);
  assert.equal(report.sourceChecked, 0);
  assert.equal(report.errors, 2);
  assert.equal(report.ok, false);
  assert.throws(() => auditCategory(root, '../'));
});

test('English labels are allowed, but a Russian instruction in parentheses is checked', () => {
  const text = article('Класс Сложности (*Difficulty Class*, DC). КС 15 (*DC 15*). КС управления (*Control DC*).\n\nСделайте бросок (проверка DC 15).');
  const found = diagnostics(text, 'DC 15').filter(d => d.message.includes('DC') && !d.kind);
  assert.deepEqual(found.map(d => d.line), [lineOf(text, 'Сделайте')]);
});
