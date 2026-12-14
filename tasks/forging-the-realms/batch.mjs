import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const base = 'tasks/forging-the-realms';
const read = p => readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const json = p => JSON.parse(read(p));
const output = v => console.log(JSON.stringify(v, null, 2));
const sha = data => createHash('sha256').update(data).digest('hex');
const { items, author } = json(base + '/queue.json');
const progress = json(base + '/progress.json');
const state = r => progress[r.id]?.state ?? 'pending';
const [mode = 'check', id, snapshot] = process.argv.slice(2);
const done = items.filter(r => state(r) === 'done').length;
const next = items.find(r => state(r) === 'working') ?? items.find(r => state(r) === 'pending');
const reviewsDue = [];
const nonempty = p => existsSync(p) && read(p).trim().length > 0;
function review(key) {
  const p = base + '/results/reviews/' + key + '.md';
  if (!nonempty(p)) reviewsDue.push(p);
}
if (done >= 3) review('after-3');
for (let n = 10; n <= done; n += 10) review('after-' + n);
if (!next) review('final');

const table = path => read(path).split(/\r?\n/).filter(l => l.startsWith('| '))
  .map(l => l.split('|').slice(1, -1).map(x => x.trim()))
  .filter(t => !['ID', 'Оригинал', '---'].includes(t[0]));
const rows = table(base + '/glossary.md');
const titles = rows.filter(t => t.length === 5);
const terms = rows.filter(t => t.length === 7);
const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[’‘]/g, "'").replace(/\s+/g, ' ');
const refs = t => t[5].split(/,\s*/);

function check() {
  assert.equal(items.length, 102);
  const ids = new Set(items.map(r => r.id));
  for (const key of ['id','article','url']) assert.equal(new Set(items.map(r => r[key])).size, items.length, key);
  assert.ok(Object.keys(progress).every(k => ids.has(k)), 'Неизвестный ID в журнале');
  assert.equal(titles.length, items.length);
  assert.equal(rows.length, titles.length + terms.length, 'Проверь столбцы глоссария');
  for (const t of terms) {
    assert.ok(t.every(Boolean) && refs(t).every(k => ids.has(k)), t[0]);
    assert.ok(['словарь','тег','проект','сверено','утверждено','спорно'].includes(t[4]), t[0]);
  }
  const files = items.flatMap(r => r.files);
  const known = new Set(files.map(f => f.source));
  assert.equal(known.size, files.length);
  assert.equal(files.length, 104);
  const root = 'originals/Forging the Realms';
  const extra = readdirSync(root).filter(f => /\.pdf$/i.test(f) && !known.has(root + '/' + f));
  const count = {pending:0, working:0, done:0, duplicate:0, blocked:0};
  const errors = [], candidates = [];
  for (const [idx, r] of items.entries()) {
    try {
      const st = state(r), p = progress[r.id];
      assert.ok(Object.hasOwn(count, st), st);
      count[st]++;
      assert.equal(r.position, idx + 1);
      const title = titles.find(t => t[0] === r.id);
      assert.ok(title && title[2] === r.title, 'Проверь заголовок в глоссарии');
      for (const f of r.files) assert.ok(sha(readFileSync(f.source)) === f.sha256, f.source);
      if (st === 'working') assert.ok(p.step && p.next, 'Укажи этап и следующий шаг');
      if (st === 'blocked') assert.ok(p.step && p.reason && p.retry, 'Укажи этап, причину и условие повтора');
      if (st === 'duplicate') assert.ok(p.existingUrl && p.reason, 'Укажи перевод и основание');
      if (st === 'done' || st === 'duplicate') {
        assert.ok(nonempty(base + '/results/' + r.id + '/report.md'), 'Нет отчёта');
        assert.ok(['сверено','утверждено'].includes(title[4]) && title[3] && title[3] !== '—', 'Нет сверенного названия');
      }
      if (st === 'done') {
        for (const field of ['fidelity','proofreading','recheck','independent','glossary','technical',
          'formatReview','termUsage','pdfReview','imageReview','sourceReview']) {
          assert.ok(typeof p[field] === 'string' && p[field].trim(), field);
        }
        for (const test of ['validate','preview','apply','check','terms']) assert.equal(p.checks?.[test], true, test);
        const mdx = read(r.article);
        assert.ok(mdx.includes(p.canonicalUrl || r.url) && mdx.includes(author), 'Проверь MDX');
        assert.ok(!terms.some(t => t[4] === 'спорно' && refs(t).includes(r.id)), 'Спорный термин');
      } else if (r.existingCandidate || existsSync(r.article)) candidates.push(r.id);
    } catch (e) { errors.push([r.id, e.message.slice(0, 260)]); }
  }
  if (count.working > 1) errors.push('Несколько активных статей');
  output({count, pdf:files.length, pages:files.reduce((n,f)=>n+f.pages,0), candidates, reviewsDue,
    next:reviewsDue.length ? null : next?.id ?? null, extra, errors,
    complete:!errors.length && !extra.length && !reviewsDue.length && done + count.duplicate === items.length
      && nonempty(base + '/report.md')});
  if (errors.length || extra.length) process.exitCode = 1;
}

if (mode === 'check') check();
else if (mode === 'next') {
  if (reviewsDue.length) output({reviewsDue});
  else if (next) output({...next, progress:progress[next.id]});
  else output({blocked:items.filter(r => state(r) === 'blocked').map(r => r.id)});
} else if (mode === 'terms') {
  const r = items.find(r => r.id === id);
  assert.ok(r && snapshot, 'terms <ID> <снимок.json>');
  const s = json(snapshot);
  assert.ok(s.sourceUrl === r.url && s.author === author && sha(s.text) === s.sha256, 'Проверь источник и снимок');
  const corpus = normalize([s.title, r.title, s.text].join('\n'));
  function matches(t) {
    const key = normalize(t[0]).replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    return refs(t).includes(id) || new RegExp('(?<![\\p{L}\\p{N}])' + key + '(?![\\p{L}\\p{N}])','u').test(corpus);
  }
  output({title:titles.find(t=>t[0] === id), current:terms.filter(matches),
    greenwood:table('tasks/greenwood-translation/glossary.md').filter(t=>t.length === 7 && matches(t))});
} else throw Error('check | next | terms <ID> <снимок.json>');
