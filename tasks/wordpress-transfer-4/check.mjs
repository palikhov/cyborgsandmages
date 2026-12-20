// Read-only checks for the fourth queue. Run from the repository root.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { readRecord } from '../../tools/wordpress-archive.mjs';

const dir = 'tasks/wordpress-transfer-4';
const json = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const { items } = json(dir + '/queue.json');
const log = dir + '/progress.json';
const progress = existsSync(log) ? json(log) : {};
const counts = { pending: 0, working: 0, blocked: 0, duplicate: 0, done: 0 };
const urls = new Set();
const sources = new Set();
const hashes = new Map();
const key = src => decodeURIComponent(src.url).replace(/^https?:\/\//i, '').replace(/\/$/, '').toLowerCase();
const remember = (src, id) => {
  sources.add(key(src));
  hashes.set(src.sha256, id);
};
for (const suffix of ['', '-2', '-3']) {
  for (const other of json('tasks/wordpress-transfer' + suffix + '/queue.json').items)
    [other.source, ...other.alternates].forEach(src => remember(src, other.id));
}
const verifyMedia = process.argv.includes('--media');
let images = 0;
const ids = new Set();
const paths = new Set();
const reviews = ['source', 'language', 'fidelity', 'proofreading', 'recheck',
  'format', 'media', 'metadata', 'tags', 'links', 'technical'];
const text = value => typeof value === 'string' && value.trim().length > 0;
assert.equal(items.length, 70);
for (const [i, item] of items.entries()) {
  const { id } = item;
  assert.equal(id, 'WP-' + (231 + i));
  ids.add(id);
  assert(['ru', 'mixed', 'en'].includes(item.language), id + ' language');
  assert(['articles', 'translations', 'forgotten-realms'].includes(item.categoryHint), id + ' category');
  assert([item.title, item.suggestedTitle, item.group, item.note].every(text), id + ' description');
  assert.equal(item.mediaHints.length, item.imagesHint, id + ' image count');
  for (const [index, hint] of item.mediaHints.entries()) {
    images++;
    assert.equal(hint.order, index + 1, id + ' image order');
    assert.match(hint.gitBlob, /^[a-f0-9]{40}$/);
    assert.match(hint.sha256, /^[a-f0-9]{64}$/);
    assert(hint.width > 0 && hint.height > 0 && text(hint.url) && text(hint.gitPath), id + ' image');
    if (verifyMedia) {
      const file = execFileSync('git', ['cat-file', 'blob', hint.gitBlob], { maxBuffer: 32 * 1024 * 1024 });
      assert.equal(createHash('sha256').update(file).digest('hex'), hint.sha256, id + ' image hash');
    }
  }
  for (const src of [item.source, ...item.alternates]) {
    assert(!sources.has(key(src)), id + ' duplicate source');
    // Copies of one article may be identical across the two blogs.
    assert(!hashes.has(src.sha256) || hashes.get(src.sha256) === id, id + ' duplicate content');
    remember(src, id);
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
assert.equal(urls.size, 90);
assert.equal(images, 16);
for (const id of Object.keys(progress)) assert(ids.has(id), 'Unknown ID ' + id);
const first = state => items.find(x => (progress[x.id]?.state ?? 'pending') === state)?.id;
console.log(JSON.stringify({ articles: items.length, sources: urls.size, images, verifiedBlobs: verifyMedia ? images : null, counts,
  next: first('working') ?? first('pending') ?? null,
  blocked: items.filter(x => progress[x.id]?.state === 'blocked').map(x => x.id) }, null, 2));
