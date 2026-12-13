// Запуск из корня проекта. Проверки только читают данные. prepare пишет во временный каталог.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const dir = 'tasks/greenwood-translation';
const read = p => readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const json = p => JSON.parse(read(p));
const sha = data => createHash('sha256').update(data).digest('hex');
const { items, author } = json(dir + '/queue.json');
const progress = json(dir + '/progress.json');
const status = r => progress[r.id]?.state ?? 'pending';
const [mode = 'check', id] = process.argv.slice(2);
const rows = read(dir + '/glossary.md').split(/\r?\n/).filter(s => s.startsWith('| '))
  .map(s => s.split('|').slice(1, -1).map(x => x.trim()))
  .filter(r => !['ID', 'Оригинал', '---'].includes(r[0]));
const titles = rows.filter(r => r.length === 5);
const terms = rows.filter(r => r.length === 7);
const norm = s => s.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
const output = v => console.log(JSON.stringify(v, null, 2));
const next = items.find(r => status(r) === 'working') ?? items.find(r => status(r) === 'pending');
const spoken = r => r.series === 'realmslore' || ['85610279','86727842','86995475'].includes(r.id);
const finished = r => ['done', 'duplicate'].includes(status(r));
const due = [];
function requireReview(key) {
  const path = dir + '/results/reviews/' + key + '.md';
  if (!existsSync(path) || !read(path).trim()) due.push(path);
}
const translated = items.filter(r => status(r) === 'done').length;
if (translated >= 3) requireReview('after-3');
for (let n = 10; n <= translated; n += 10) requireReview('after-' + n);
for (const [group, members] of Object.entries(Object.groupBy(items, r => r.series))) {
  if (members.every(finished)) requireReview('series-' + group);
}
if (items.every(finished)) requireReview('final');

function source(r) {
  const s = json(r.source);
  assert.equal(s.author, author);
  assert.equal(s.canonicalUrl, r.url);
  assert.equal(s.title, r.title);
  assert.equal(s.postTitle, r.postTitle);
  assert.equal(s.sha256, r.sha256);
  assert.equal(sha(s.text), r.sha256, r.source);
  assert.deepEqual(s.attachments, r.attachments);
  assert.deepEqual(s.supplements ?? [], (r.supplements ?? []).map(({ sha256, ...meta }) => meta));
  for (const f of [...r.attachments, ...(r.supplements ?? [])]) {
    const path = join(dirname(r.source), f.file);
    const b = readFileSync(path);
    assert.equal(sha(b), f.sha256, path);
    if (f.bytes) assert.equal(b.length, f.bytes, path);
  }
  return s;
}

function check() {
  assert.equal(items.length, 174);
  const ids = new Set(items.map(r => r.id));
  for (const key of ['id', 'url', 'source', 'article', 'sha256'])
    assert.equal(new Set(items.map(r => r[key])).size, items.length, 'Повтор поля ' + key);
  assert.ok(Object.keys(progress).every(k => ids.has(k)), 'Неизвестный ID в progress.json');
  assert.equal(rows.length, titles.length + terms.length, 'Неверное число граф в глоссарии');
  assert.equal(titles.length, items.length + items.flatMap(r => r.supplements ?? []).length);
  const seen = new Set();
  for (const [en, ru, type, ctx, state, refs, note] of terms) {
    assert.ok(en && ru && type && ctx && note && refs.split(/,\s*/).every(k => ids.has(k)), en);
    assert.ok(['словарь','тег','проект','сверено','спорно','утверждено'].includes(state), en);
    const key = norm(en + '|' + type + '|' + ctx);
    assert.ok(!seen.has(key), 'Повтор значения в глоссарии: ' + key);
    seen.add(key);
  }
  const errors = [];
  const count = { pending: 0, working: 0, blocked: 0, duplicate: 0, done: 0 };
  const existing = [];
  for (const [idx, r] of items.entries()) {
    try {
      assert.equal(r.position, idx + 1);
      assert.ok(r.url.endsWith('-' + r.id));
      const st = status(r), p = progress[r.id];
      assert.ok(Object.hasOwn(count, st), st);
      count[st]++;
      const names = titles.filter(t => t[0] === r.id);
      for (const [type, en] of [['статья', r.title], ...(r.supplements ?? []).map(x => ['дополнение', x.title])]) {
        const title = names.find(t => t[1] === type && t[2] === en);
        assert.ok(title?.[3] && ['проект','сверено','утверждено','спорно'].includes(title[4]), en);
        if (st === 'done') assert.ok(['сверено','утверждено'].includes(title[4]), en);
      }
      if (st === 'blocked') assert.ok(p.reason && p.step, 'Укажи причину и этап');
      if (st === 'duplicate') assert.ok(p.existingUrl && p.reason, 'Укажи перевод и основание');
      if (st === 'working') assert.ok(p.step, 'Укажи этап');
      if (st === 'done') {
        const fields = ['fidelity','proofreading','recheck','independent','glossary','technical','formatReview','termUsage'];
        if (spoken(r)) fields.push('transcriptReview');
        assert.ok(fields.every(k =>
          typeof p[k] === 'string' && p[k].trim()), 'Неполный отчёт о проверках');
        assert.ok(['validate','preview','apply','check','terms'].every(k => p.checks?.[k] === true), 'Неполные проверки');
        assert.ok(existsSync(dir + '/results/' + r.id + '/report.md'));
        const mdx = read(r.article);
        assert.ok(mdx.includes(r.url) && mdx.split('---')[1]?.includes(names.find(t => t[1] === 'статья')[3]), 'Проверь MDX');
        assert.ok(!terms.some(t => t[4] === 'спорно' && t[5].split(/,\s*/).includes(r.id)), 'Нерешённые термины');
      } else if (existsSync(r.article)) existing.push(r.id);
      source(r);
    } catch (e) { errors.push([r.id, e.message.slice(0, 280)]); }
  }
  const paths = new Set(items.map(r => r.source));
  const extra = readdirSync('originals', { withFileTypes: true }).filter(d => d.isDirectory())
    .map(d => 'originals/' + d.name + '/source.json')
    .filter(p => !paths.has(p) && existsSync(p) && json(p).author === author);
  output({ count, titles: titles.length, terms: terms.length, attachments: items.flatMap(r => r.attachments).length,
    reviewsDue: due, next: due.length ? null : next?.id ?? null, existing, extra, errors,
    complete: !due.length && !errors.length && !extra.length && count.done + count.duplicate === items.length });
  if (errors.length || extra.length || count.working > 1) process.exitCode = 1;
}

if (mode === 'check') check();
else if (mode === 'next') {
  if (due.length) output({ reviewsDue: due });
  else if (next) output({ ...next, spoken: spoken(next), progress: progress[next.id] });
  else output({ blocked: items.filter(r => status(r) === 'blocked').map(r => r.id) });
}
else if (mode === 'terms' || mode === 'prepare') {
  const r = items.find(x => x.id === id);
  assert.ok(r, 'Укажи ID Patreon из очереди');
  const s = source(r);
  const extras = (r.supplements ?? []).map(x => ({ ...x, text: read(join(dirname(r.source), x.file)) }));
  if (mode === 'terms') {
    const searchable = value => norm(value).normalize('NFD').replace(/\p{M}/gu, '');
    const corpus = searchable([s.title, s.postTitle, s.text, ...extras.flatMap(x => [x.title, x.text])].join('\n'));
    const matches = terms.filter(t => {
      const key = searchable(t[0]).replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
      return new RegExp('(?<![\\p{L}\\p{N}])' + key + '(?![\\p{L}\\p{N}])', 'u').test(corpus) || t[5].split(/,\s*/).includes(id);
    });
    output({ titles: titles.filter(t => t[0] === id), matches });
  } else {
    const helper = '.agents/skills/translate-publish-article/scripts/source-cache.mjs';
    const invoke = (...args) => JSON.parse(execFileSync(process.execPath, [helper, ...args], { encoding: 'utf8' }));
    const { cacheDir } = invoke('init');
    const textFile = join(cacheDir, 'extracted.md');
    const text = s.text + extras.map(x => '\n\n## ' + x.title + '\n\n' + x.text.trim()).join('');
    writeFileSync(textFile, text);
    const config = join(cacheDir, 'source-input.json');
    writeFileSync(config, JSON.stringify({ cacheDir, textFile, sourceUrl: s.sourceUrl, canonicalUrl: s.canonicalUrl,
      title: s.postTitle || s.title, author: s.author, links: [...s.links, ...extras.map(x => x.sourceUrl)],
      images: s.images, verifiedAliases: s.verifiedAliases }, null, 2));
    const result = invoke('save', config);
    assert.equal(json(result.snapshot).sha256, sha(text));
    output({ id, cacheDir, config, ...result });
  }
} else throw Error('check | next | terms <ID> | prepare <ID>');
