// Read-only checks for the third queue. Run from the repository root.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readRecord } from '../../tools/wordpress-archive.mjs';

const dir = 'tasks/wordpress-transfer-3';
const json = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const { items } = json(dir + '/queue.json');
const log = dir + '/progress.json';
const progress = existsSync(log) ? json(log) : {};
const counts = { pending: 0, working: 0, blocked: 0, duplicate: 0, done: 0 };
const urls = new Set();
const ids = new Set();
const paths = new Set();
const reviews = ['source', 'language', 'fidelity', 'proofreading', 'recheck',
  'format', 'media', 'metadata', 'tags', 'links', 'technical'];
const text = value => typeof value === 'string' && value.trim().length > 0;
assert.equal(items.length, 80);
for (const [i, item] of items.entries()) {
  const { id } = item;
  assert.equal(id, 'WP-' + (151 + i));
  ids.add(id);
  for (const src of [item.source, ...item.alternates]) {
    assert(!urls.has(src.url), id + ' duplicate source');
    urls.add(src.url);
    readRecord(src);
  }
  const row = progress[id] ?? { state: 'pending' };
  assert(Object.hasOwn(counts, row.state), id + ' state');
  counts[row.state]++;
  if (['duplicate', 'blocked'].includes(row.state)) assert(text(row.reason), id + ' reason');
  if (['done', 'duplicate'].includes(row.state)) {
    assert(/^src\/content\/posts\/[^/]+\/[^/]+\.mdx?$/.test(row.article) && existsSync(row.article), id + ' article');
    const mdx = readFileSync(row.article, 'utf8');
    assert(!/^draft:\s*true\b/m.test(mdx.split('---')[1] ?? ''), id + ' draft');
  }
  if (row.state !== 'done') continue;
  assert(!paths.has(row.article), id + ' repeated article');
  paths.add(row.article);
  assert(['translation', 'native'].includes(row.kind), id + ' kind');
  assert.equal(row.missingImages, 0, id + ' missing images');
  for (const key of reviews) assert(text(row.review?.[key]), id + ' review.' + key);
  const tests = row.kind === 'translation' ? ['terms', 'validate', 'preview', 'apply', 'check'] : ['native'];
  for (const key of tests) assert.equal(row.checks?.[key], true, id + ' checks.' + key);
}
for (const id of Object.keys(progress)) assert(ids.has(id), 'Unknown ID ' + id);
const first = state => items.find(x => (progress[x.id]?.state ?? 'pending') === state)?.id;
console.log(JSON.stringify({ articles: items.length, sources: urls.size, counts,
  next: first('working') ?? first('pending') ?? null,
  blocked: items.filter(x => progress[x.id]?.state === 'blocked').map(x => x.id) }, null, 2));
