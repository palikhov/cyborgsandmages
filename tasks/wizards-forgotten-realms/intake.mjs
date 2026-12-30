// Read-only with respect to the queue and publications. Never approves editorial decisions.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, renameSync, writeFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createHash, randomUUID } from 'node:crypto';
import { parseArticle } from '../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { readSourceSnapshot } from '../../scripts/audit-translation-terms.mjs';
import { readGlossaryFile, spellings } from '../../scripts/translation-glossary.mjs';
import { parseGlossary, checkTerms } from '../../scripts/translation-terminology.mjs';

const task = 'tasks/wizards-forgotten-realms/';
const base = '.agent-tmp/wizards-fr-job/';
const raw = f => readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const json = f => JSON.parse(raw(f));
const sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const queue = json(task + 'queue.json');
const journal = json(task + 'progress.json');
const glossary = 'translation-glossary.jsonl';
const glossarySha = sha(glossary);
const entries = parseGlossary(readGlossaryFile(glossary));
const byName = new Map();
const normalize = s => s.trim().replace(/[’‘]/g, "'").toLowerCase();
for (const e of entries) for (const spelling of spellings(e)) {
  const name = normalize(spelling);
  if (!byName.has(name)) byName.set(name, new Set());
  byName.get(name).add(e.translation);
}

function inspect({ id, url, slug }) {
  const folder = realpathSync(base + 'drafts/' + id);
  const file = name => join(folder, name);
  const snapshot = realpathSync(json(file('saved.json')).snapshot);
  assert.equal(dirname(snapshot), folder, 'Снимок из чужого каталога');
  const draft = file('draft.mdx');
  const hashes = { draft: sha(draft), snapshot: sha(snapshot), glossary: glossarySha };
  const article = parseArticle(raw(draft));
  const source = readSourceSnapshot(snapshot, article.original?.url);
  assert.equal(source.sourceUrl, url);
  assert.equal(article.original?.url, source.canonicalUrl);
  const ahead = json(base + 'ahead/' + id + '.json');
  assert.equal(ahead.id, id);
  assert.equal(ahead.url, url);
  const issues = [...ahead.issues];
  if (!article.original?.url) issues.push('Нет ссылки на оригинал');
  if (!ahead.sources.length) issues.push('Нет исходника');
  for (const item of [...ahead.sources, ...ahead.images]) {
    if (!item.file || !existsSync(item.file) || sha(item.file) !== item.sha256)
      issues.push('Сверить файл ' + (item.file ?? item.url));
  }
  if (article.data.author !== source.author) issues.push('Автор');
  if (article.data.translator !== queue.translator) issues.push('Переводчик');
  if (article.images.length !== source.images.length) issues.push('Число вставок');
  const terms = checkTerms(article, entries, { sourceText: source.text, originalTitle: source.title });
  const overlaps = [];
  for (const line of raw(file('terms-input.txt')).split(/\r?\n/)) {
    const [name, proposed] = line.split('|');
    if (!proposed || name.startsWith('@')) continue;
    const current = byName.get(normalize(name));
    if (current) overlaps.push({ name, proposed, current: [...current] });
  }
  let independent = 'pending';
  if (existsSync(file('independent.md'))) {
    const report = raw(file('independent.md')).toLowerCase();
    independent = report.includes(hashes.draft) && report.includes(hashes.snapshot) ? 'same-version' : 'verify-version';
  }
  assert.equal(sha(draft), hashes.draft);
  assert.equal(sha(snapshot), hashes.snapshot);
  assert.equal(sha(glossary), glossarySha);
  const out = file('intake.json');
  const tmp = out + '.' + randomUUID();
  const result = { id, slug, hashes, independent, issues, terms, overlaps };
  const content = JSON.stringify(result, null, 2) + '\n';
  if (!existsSync(out) || raw(out) !== content) {
    writeFileSync(tmp, content, { flag: 'wx' });
    renameSync(tmp, out);
  }
  console.log(id, independent, issues.length, 'issues,', terms.length, 'diagnostics,', overlaps.length, 'glossary overlaps');
}

const ids = process.argv.slice(2);
for (const id of ids) assert.ok(queue.items.some(item => item.id === id), id);
for (const item of queue.items) {
  if (ids.length ? !ids.includes(item.id) :
    !['pending','working'].includes(journal[item.id]?.state ?? 'pending') ||
    !existsSync(resolve(base, 'drafts', item.id, 'handoff.md'))) continue;
  try { inspect(item); }
  catch (error) { console.error(item.id, error.message); process.exitCode = 1; }
}
