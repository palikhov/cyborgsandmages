// Run from the repository root. Only the queue coordinator writes progress.json.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArticle, safePath } from '../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { readSourceSnapshot } from '../../scripts/audit-translation-terms.mjs';

const task = 'tasks/wizards-forgotten-realms';
const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const json = path => JSON.parse(read(path));
const save = (path, data) => writeFileSync(path, JSON.stringify(data, null, 2) + '\n');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const reviewFields = ['fidelity', 'independent', 'proofreading', 'recheck'];

// Do not interpolate archive paths into cmd.exe. The npm shim runs this same executable.
function pnpm() {
  if (process.platform !== 'win32') return ['pnpm'];
  for (const dir of process.env.PATH.split(delimiter).filter(Boolean)) {
    for (const name of ['pnpm.exe', 'node_modules/pnpm/pnpm.exe', 'node_modules/pnpm/bin/pnpm.cjs']) {
      const path = join(dir, name);
      if (existsSync(path)) return name.endsWith('.cjs') ? [process.execPath, path] : [path];
    }
  }
  throw Error('Не найден pnpm.exe или pnpm.cjs');
}

function launch(exe, args, options) {
  return new Promise(resolve => {
    execFile(exe, args, options, (error, stdout, stderr) => resolve({ error, stdout, stderr, status: error?.code ?? 0 }));
  });
}

// Retain the lease until every reader has exited, even when one fails.
async function readers(...tasks) {
  const results = await Promise.allSettled(tasks);
  const failed = results.find(x => x.status === 'rejected');
  if (failed) throw failed.reason;
  return results.map(x => x.value);
}

export async function locked(path, id, execute) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify({ id, pid: process.pid, started: new Date() }), { flag: 'wx' });
  try { return await execute(); } finally { unlinkSync(path); }
}

export function verifyReview(entry, report) {
  assert.equal(entry.state, 'working');
  assert.equal(entry.checks?.select, true, 'Не завершена подборка терминов');
  const normalize = s => s.replaceAll('~', '`').replace(/\s+/g, ' ').trim();
  for (const field of reviewFields) {
    const value = entry[field];
    assert.ok(typeof value === 'string' && normalize(value) && normalize(report).includes(normalize(value)),
      'Нужен результат проверки в журнале и отчёте: ' + field);
  }
}

export async function pipeline(args, spawn = launch) {
  const [mode, id, ...rest] = args;
  assert.ok(['select', 'preview', 'publish'].includes(mode), 'select | preview | publish');
  const queue = json(task + '/queue.json');
  const item = queue.items.find(x => x.id === id);
  assert.ok(item && /^[A-Z]{2}-\d{3}$/.test(id), 'Неизвестный ID');
  const progress = () => json(task + '/progress.json')[id];
  const entry = progress();
  const approved = mode === 'publish' ? rest.splice(-2) : [];
  if (mode === 'publish') {
    assert.equal(approved[0], '--approve');
    assert.match(approved[1], /^[a-f0-9]{64}$/);
  }
  assert.ok(rest.length <= 1, 'Лишние параметры');
  const selecting = mode === 'select';
  const input = realpathSync(rest[0] ?? (selecting ? entry?.snapshot : entry?.manifest));
  const manifest = selecting ? null : json(input);
  const snapshot = selecting ? input : realpathSync(manifest.sourceSnapshot);
  const source = readSourceSnapshot(snapshot);
  assert.equal(source.sourceUrl, item.url, 'Снимок другого выпуска');
  const article = 'src/content/posts/' + queue.category + '/' + item.slug + '.mdx';
  if (manifest) {
    assert.equal(manifest.article, article);
    assert.equal(manifest.category, queue.category);
    assert.equal(manifest.canonicalUrl, source.canonicalUrl);
    assert.equal(manifest.originalTitle, source.title);
  }
  const out = task + '/results/' + id;
  const cache = dirname(snapshot);
  const logs = selecting && rest.length ? join(cache, 'pipeline') : out + '/pipeline';
  const lease = '.agent-tmp/wizards-fr-job/';
  const cli = pnpm();
  async function run(name, argv) {
    const [exe, ...params] = argv;
    const result = await spawn(exe, params, { encoding: 'utf8', windowsHide: true, maxBuffer: 64 * 1024 * 1024 });
    const log = logs + '/' + name + '.txt';
    writeFileSync(log, (result.stdout ?? '') + (result.stderr ?? ''));
    if (result.error) throw result.error;
    assert.equal(result.status, 0, 'Ошибка команды. См. ' + log);
    return JSON.parse(result.stdout);
  }
  async function publishStep(phase) {
    const h = await run(mode + '-' + phase, [...cli, '--silent', 'translation:publish', phase, input]);
    assert.ok(h.ok && h.mode === phase && h.terminology?.sourceChecked && !h.warnings.length &&
      !h.errors?.length && !h.terminology.diagnostics.length, 'Проверьте ' + logs + '/' + mode + '-' + phase + '.txt');
    return h;
  }
  async function audit(phase) {
    const h = await run(phase + '-terms', [...cli, '--silent', 'translation:terms', 'one', article, snapshot, '--json']);
    assert.ok(h.article === article && !h.diagnostics.length, 'Проверьте ' + logs + '/' + phase + '-terms.txt');
    return h;
  }
  async function execute() {
    mkdirSync(logs, { recursive: true });
    if (selecting) {
      const [packet, related] = await readers(
        run('select', [...cli, '--silent', 'translation:terms', 'select', snapshot, '--compact', '--topic', 'forgotten-realms', '--source-id', id]),
        run('related', [process.execPath, task + '/batch.mjs', 'terms', id, snapshot])
      );
      const selection = json(safePath('.', packet.folder + '/full.json'));
      assert.ok(related.id === id && selection.canonicalUrl === source.canonicalUrl && Array.isArray(selection.terms));
      writeFileSync(join(cache, 'select.txt'), JSON.stringify(selection));
      save(join(cache, 'related.json'), related);
      return { id, cache, logs, packet, selected: selection.terms.length, related: related.current.length };
    }
    const report = out + '/report.md';
    const parsed = parseArticle(read(article));
    const files = new Set([article, 'translated-articles.md', 'external-links.md', 'translation-glossary.jsonl', 'translation-glossary.md', 'tag-system.md']);
    for (const { url } of [...parsed.images, ...parsed.links]) {
      if (/^\/(images|files\/downloads)\//.test(url)) files.add('public' + decodeURIComponent(url.split(/[?#]/)[0]));
    }
    if (parsed.data.cover) files.add(parsed.data.cover.replace(/^~assets\//, 'src/assets/'));
    const archives = join(cache, 'archives.json');
    if (existsSync(archives)) for (const f of json(archives)) {
      const path = 'public/files/downloads/' + f.name;
      assert.equal(hash(readFileSync(safePath('.', path))), f.sha256, path);
      files.add(path);
    }
    const stamp = () => [input, snapshot, ...[...files].map(f => safePath('.', f))]
      .map(path => [path, hash(readFileSync(path))]);
    const review = () => {
      const current = progress();
      assert.equal(realpathSync(current.snapshot), snapshot);
      assert.equal(realpathSync(current.manifest), input);
      assert.equal(current.article, article);
      verifyReview(current, read(report));
    };
    if (mode === 'publish') review();
    const before = stamp();
    const [validation, plan] = mode === 'preview'
      ? await readers(publishStep('validate'), publishStep('preview'), audit('preview'))
      : [json(logs + '/validated.json'), await publishStep('preview')];
    assert.deepEqual(stamp(), before, 'Файлы изменились во время проверки');
    for (const path of plan.updatedBacklinks) files.add(path);
    const digest = () => hash(JSON.stringify([id, stamp(), plan, validation, hash(readFileSync(report))]));
    const token = digest();
    if (mode === 'preview') {
      save(logs + '/validated.json', validation);
      save(logs + '/plan.json', { id, digest: token, plan });
      return { id, digest: token, plan, logs };
    }
    assert.ok(token === approved[1] && token === json(logs + '/plan.json').digest,
      'План изменился. Повторите preview и сверьте изменения.');
    review();
    assert.equal(digest(), token);
    const applied = await publishStep('apply');
    save(join(cache, 'registered.json'), applied);
    const [checked, terms] = await readers(publishStep('check'), audit('publish'));
    assert.deepEqual(checked.changedFiles, []);
    assert.deepEqual({ ...applied, mode: 'preview' }, plan, 'После записи обнаружены отличия от плана');
    for (const [key, value] of Object.entries({ validate: validation, preview: plan, apply: applied, check: checked, terms })) {
      save(out + '/' + key + '-final.txt', value);
    }
    return { id, logs, applied, checks: { select: true, validate: true, preview: true, apply: true, check: true, terms: true } };
  }
  return locked(lease + id + '.lock', id, () =>
    mode === 'publish' ? locked(lease + 'publish.lock', id, execute) : execute());
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(await pipeline(process.argv.slice(2)), null, 2)); }
  catch (e) { console.error(e.message); process.exitCode = 1; }
}
