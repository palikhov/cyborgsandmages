import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { locked, pipeline } from './pipeline.mjs';

test('Изолированная подготовка и приёмка публикации', async t => {
  const cwd = process.cwd();
  const folder = mkdtempSync(join(tmpdir(), 'wfr pipeline test '));
  t.after(() => { process.chdir(cwd); rmSync(folder, { recursive: true, force: true }); });
  process.chdir(folder);
  function put(file, data) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, typeof data === 'string' ? data : JSON.stringify(data));
  }
  const d = 'tasks/wizards-forgotten-realms/';
  const id = 'RL-001', url = 'https://example.org/1', category = 'forgotten-realms';
  const article = 'src/content/posts/forgotten-realms/test.mdx';
  const snapshot = 'cache/original.json', manifest = 'cache/publication.json';
  const text = 'original', sha256 = createHash('sha256').update(text).digest('hex');
  put(snapshot, { sourceUrl: url, canonicalUrl: url, title: 'Test', text, sha256 });
  put(d + 'queue.json', { category, items: [{ id, slug: 'test', url }] });
  const entry = { article, snapshot, manifest, state: 'working', checks: { select: true },
    fidelity: 'fidelity', independent: 'reviewer', proofreading: 'proof', recheck: 'recheck' };
  put(d + 'progress.json', { [id]: entry });
  put(d + 'results/' + id + '/report.md', 'fidelity reviewer proof recheck');
  const m = { category, article, sourceSnapshot: snapshot, originalTitle: 'Test', canonicalUrl: url };
  put(manifest, m);
  put(article, '---\ntitle: Test\n---\n![example](/images/test.jpg)\n');
  put('public/images/test.jpg', 'image');
  put('translation-glossary.jsonl', 'test');
  for (const name of ['translated-articles', 'external-links', 'translation-glossary', 'tag-system']) put(name + '.md', name);
  put('cache/packet/full.json', { terms: [], canonicalUrl: url });
  const calls = [];
  let warnings = [], fail;
  function mock(tool, args) {
    const step = args.includes('--silent') ? args[args.indexOf('--silent') + 2] : 'related';
    calls.push(step);
    const result = {
      related: { id, current: [] }, select: { folder: 'cache/packet' }, one: { article, diagnostics: [] },
    }[step] ?? { ok: true, mode: step, updatedBacklinks: [], changedFiles: step === 'check' ? [] : ['translated-articles.md'],
      warnings, terminology: { sourceChecked: true, diagnostics: [] } };
    return { stdout: JSON.stringify(result), status: step === fail ? 1 : 0 };
  }
  const run = (...args) => pipeline(args, mock);
  const lease = '.agent-tmp/wizards-fr-job/' + id + '.lock';
  let release;
  const waiting = new Promise(resolve => { release = resolve; });
  let started = 0;
  const failure = pipeline(['select', id, snapshot], async (exe, args) => {
    started++;
    if (started === 1) throw Error('selection failed');
    await waiting;
    return mock(exe, args);
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(started, 2);
  assert.ok(existsSync(lease));
  release();
  await assert.rejects(failure, /selection failed/);
  assert.ok(!existsSync(lease));
  assert.equal((await run('select', id, snapshot)).packet.folder, 'cache/packet');
  assert.ok(existsSync('cache/pipeline/select.txt'));
  assert.ok(!existsSync(d + 'results/' + id + '/pipeline'));
  await run('select', id);
  assert.ok(existsSync('cache/select.txt') && existsSync('cache/related.json'));
  put(manifest, { ...m, article: 'wrong.mdx' });
  await assert.rejects(() => run('preview', id));
  put(manifest, m);
  warnings = ['unreviewed'];
  await assert.rejects(() => run('preview', id));
  warnings = [];
  const { digest } = await run('preview', id);
  const publish = () => run('publish', id, '--approve', digest);
  put(d + 'progress.json', { [id]: { ...entry, independent: '' } });
  await assert.rejects(publish, /independent/);
  put(d + 'progress.json', { [id]: entry });
  await locked('.agent-tmp/wizards-fr-job/publish.lock', 'other', () => assert.rejects(publish, /EEXIST/));
  put('public/images/test.jpg', 'modified');
  await assert.rejects(publish, /План изменился/);
  put('public/images/test.jpg', 'image');
  put('external-links.md', 'modified');
  await assert.rejects(publish, /План изменился/);
  put('external-links.md', 'external-links');
  assert.ok(!calls.includes('apply'));
  fail = 'apply';
  await assert.rejects(publish, /Ошибка команды/);
  assert.equal(calls.at(-1), 'apply');
  fail = null;
  assert.equal((await publish()).checks.terms, true);
  assert.deepEqual(calls.slice(-4), ['preview', 'apply', 'check', 'one']);
  assert.ok(existsSync('cache/registered.json'));
});
