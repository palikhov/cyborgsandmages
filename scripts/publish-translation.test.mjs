import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { repositoryRoot } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { saveSource } from '../.agents/skills/translate-publish-article/scripts/source-cache.mjs';
import { preflight, publishTranslation } from './publish-translation.mjs';

const article = 'src/content/posts/translations/skill-check.mdx';
const canonicalUrl = 'https://example.com/skill-check';
const registries = ['translated-articles.md', 'external-links.md'];

function fixture(t, difficulty = 'КС') {
  const root = mkdtempSync(join(tmpdir(), 'translation-publication-'));
  t.after(() => {
    if (dirname(resolve(root)) !== resolve(tmpdir()) || !basename(root).startsWith('translation-publication-')) throw new Error('Unexpected temporary directory');
    rmSync(root, { recursive: true, force: true });
  });
  for (const name of ['src/content/config.ts', 'tag-system.md', 'translation-glossary.jsonl']) {
    mkdirSync(dirname(join(root, name)), { recursive: true });
    copyFileSync(join(repositoryRoot, name), join(root, name));
  }
  mkdirSync(dirname(join(root, article)), { recursive: true });
  writeFileSync(join(root, article), [
    '---', 'title: Проверка навыка', 'description: ПЕРЕВОД - Как назначить сложность проверки.',
    'date: 2026-09-17', 'author: Justin Alexander', 'translator: Translator',
    'tags: [Перевод, Alexandrian, Правила]', '---', '',
    '[Оригинал](<' + canonicalUrl + '>)', '', 'Для проверки Мудрости используйте ' + difficulty + ' 15.',
    '', '[Ссылки автора](https://other.example/reference)', '',
  ].join('\n'));
  writeFileSync(join(root, registries[0]), '| Original | Title | Author | Translator | URL | Target |\n| --- | --- | --- | --- | --- | --- |\n');
  writeFileSync(join(root, registries[1]), '# Внешние ссылки\n');
  const textFile = join(root, 'original.txt');
  writeFileSync(textFile, 'Make a DC 15 Wisdom check.');
  const originalTitle = 'Skill check';
  const { snapshot } = saveSource({ cacheDir: root, sourceUrl: canonicalUrl, canonicalUrl,
    title: originalTitle, author: 'Justin Alexander', textFile, links: [], images: [] });
  const manifest = { article, originalTitle, canonicalUrl, date: '2026-09-17', sourceSnapshot: snapshot };
  const registryContents = () => registries.map(name => readFileSync(join(root, name), 'utf8'));
  return { root, manifest, registryContents };
}

test('preflight only validates and previews, retaining both full reports', async t => {
  const { root, manifest, registryContents } = fixture(t);
  const before = registryContents();
  const result = await preflight(root, manifest);
  assert.ok(result.ok && result.sourceChecked);
  assert.deepEqual(result.modes, ['validate', 'preview']);
  for (const mode of result.modes) {
    const report = JSON.parse(readFileSync(join(root, result.folder, mode + '.json')));
    assert.equal(report.mode, mode);
    assert.ok(report.terminology.coverage.occurrences);
  }
  assert.deepEqual(registryContents(), before);
});

test('each publication stage exposes glossary and earlier translation conflicts for review', async t => {
  const { root, manifest } = fixture(t);
  const file = join(root, article);
  const previous = 'src/content/posts/translations/old.mdx';
  const content = readFileSync(file, 'utf8');
  writeFileSync(join(root, previous), content.replace('2026-09-17', '2026-09-16') + 'Занатар (*Xanathar*).\n');
  writeFileSync(file, content + 'Ксанатар (*Xanathar*). Урон светом (*radiant damage*).\n');
  for (const mode of ['validate', 'preview', 'apply', 'check']) {
    const report = await publishTranslation(root, manifest, mode);
    assert.equal(report.ok, true, JSON.stringify(report.errors));
    assert.ok(report.terminology.coverage.glossaryEntries > 3);
    assert.ok(report.terminology.diagnostics.some(d => d.reference === previous && d.term === 'Xanathar'));
    assert.ok(report.warnings.some(message => message.includes('лучистый урон')));
    assert.ok(readFileSync(file, 'utf8').includes('Ксанатар'));
  }
});

test('all four publication modes use the saved source and preserve preview/apply/check semantics', async t => {
  const { root, manifest, registryContents } = fixture(t);
  const before = registryContents();
  for (const mode of ['validate', 'preview']) {
    const report = await publishTranslation(root, manifest, mode);
    assert.equal(report.ok, true, JSON.stringify(report));
    assert.equal(report.terminology.sourceChecked, true);
    assert.deepEqual(registryContents(), before);
  }
  assert.equal((await publishTranslation(root, manifest, 'apply')).ok, true);
  const after = registryContents();
  assert.ok(after[0].includes(canonicalUrl));
  assert.ok(after[1].includes('https://other.example/reference'));
  const check = await publishTranslation(root, manifest, 'check');
  assert.equal(check.ok, true, JSON.stringify(check));
  assert.deepEqual(check.changedFiles, []);
  assert.deepEqual(registryContents(), after);
});

test('a wrong translation of DC identifies the affected line and prevents all registry writes', async t => {
  const { root, manifest, registryContents } = fixture(t, 'СЛ');
  const before = registryContents();
  for (const mode of ['validate', 'preview', 'apply', 'check']) {
    const report = await publishTranslation(root, manifest, mode);
    assert.equal(report.ok, false, mode);
    assert.ok(report.errors.some(error => error.includes(article + ':') && error.includes('КС')), JSON.stringify(report));
    assert.deepEqual(registryContents(), before, mode);
  }
});

test('all publication modes block Russian spellcasting errors even without a snapshot', async t => {
  const { root, manifest, registryContents } = fixture(t);
  delete manifest.sourceSnapshot;
  const file = join(root, article);
  writeFileSync(file, readFileSync(file, 'utf8') + '\nМожно накладывать заклинания.\n');
  const before = registryContents();
  for (const mode of ['validate', 'preview', 'apply', 'check']) {
    const report = await publishTranslation(root, manifest, mode);
    assert.equal(report.ok, false, mode);
    assert.ok(report.errors.some(error => error.includes('сотворять заклинание')), JSON.stringify(report));
    assert.deepEqual(registryContents(), before, mode);
  }
});

test('apply rejects a changed snapshot or a snapshot saved for another article before writing registries', async t => {
  const { root, manifest, registryContents } = fixture(t);
  const before = registryContents();
  const snapshot = JSON.parse(readFileSync(manifest.sourceSnapshot, 'utf8'));
  for (const [changes, reason] of [[{ text: 'Changed after saving.' }, /сумма|hash|integrity/i],
    [{ canonicalUrl: 'https://example.com/unrelated' }, /адрес|canonical|URL/i]]) {
    writeFileSync(manifest.sourceSnapshot, JSON.stringify({ ...snapshot, ...changes }));
    await assert.rejects(() => publishTranslation(root, manifest, 'apply'), reason);
    assert.deepEqual(registryContents(), before);
  }
});
