import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const base = 'tasks/wordpress-transfer', stage = base + '/work/site';
assert.equal(resolve(base), resolve(fileURLToPath(new URL('.', import.meta.url))), 'Запусти из корня проекта');
const read = f => readFileSync(f, 'utf8').replace(/^\uFEFF/, '');
const json = f => JSON.parse(read(f));
const output = x => console.log(JSON.stringify(x, null, 2));
const nonempty = f => existsSync(f) && !!read(f).trim();
const { items } = json(base + '/queue.json'), progress = json(base + '/progress.json');
const [cmd = 'check', id, target = 'stage'] = process.argv.slice(2);
const item = items.find(r => r.id === id);
const state = r => progress[r.id]?.state ?? 'pending';
const pages = new Map();
function source(s) {
  assert.match(s.file, /^reports\/(?:cyborgsandmages-)?wordpress-archive\/raw\/(?:page|post)-\d+\.json$/);
  if (!pages.has(s.file)) pages.set(s.file, json(s.file).posts);
  const p = pages.get(s.file).find(x => x.ID === s.id);
  assert.ok(p && p.URL === s.url && p.date === s.date, 'Изменился источник ' + s.url);
  assert.equal(createHash('sha256').update(p.content).digest('hex'), s.sha256, 'Изменился HTML ' + s.url);
  return p;
}

// Read only the other batch's journal. No shared lock is assumed.
function gate() {
  const dir = 'tasks/forging-the-realms';
  try {
    const list = json(dir + '/queue.json').items, entries = json(dir + '/progress.json');
    const open = list.filter(x => !['done', 'duplicate', 'blocked'].includes(entries[x.id]?.state));
    const final = nonempty(dir + '/results/reviews/final.md') && nonempty(dir + '/report.md');
    return { forgingFinished: list.length > 0 && !open.length && final, remaining: open.length, final };
  } catch (e) { return { forgingFinished: false, reason: e.message }; }
}

function check() {
  assert.equal(items.length, 50);
  const ids = new Set(items.map(x => x.id)), urls = new Set(), hashes = new Set(), paths = new Set();
  assert.ok(Object.keys(progress).every(key => ids.has(key)), 'Неизвестный ID в журнале');
  const count = {pending:0, working:0, ready:0, integrating:0, done:0, duplicate:0, blocked:0};
  const errors = [];
  for (const [i,r] of items.entries()) {
    try {
      assert.equal(r.id, 'WP-' + String(i+1).padStart(3,'0'));
      assert.ok(r.title && r.note && ['ru','en','mixed'].includes(r.language));
      assert.ok(!hashes.has(r.source.sha256), 'Одинаковый HTML в двух заданиях');
      hashes.add(r.source.sha256);
      for (const s of [r.source, ...r.alternates]) {
        assert.ok(!urls.has(s.url), s.url);
        urls.add(s.url);
        source(s);
      }
      const st = state(r), p = progress[r.id];
      assert.ok(Object.hasOwn(count, st), st);
      count[st]++;
      if (st === 'pending') continue;
      if (['working','integrating'].includes(st)) assert.ok(p.step && p.next, 'Нужны step и next');
      if (st === 'blocked') assert.ok(p.step && p.reason && p.retry, 'Укажи препятствие и условие повтора');
      if (st === 'duplicate') assert.ok(p.reason && /^https:\/\/cyborgsandmages\.com\/posts\//.test(p.existingUrl), 'Укажи публикацию и доказательство');
      if (['ready','done','duplicate','blocked'].includes(st))
        assert.ok(nonempty(base + '/results/' + r.id + '/report.md'), 'Нет отчёта по статье');
      if (['ready','integrating','done'].includes(st)) {
        assert.match(p.article, /^src\/content\/posts\/(articles|translations|forgotten-realms)\/[a-z0-9]+(-[a-z0-9]+)*\.mdx$/);
        assert.ok(!paths.has(p.article), 'Повтор MDX');
        paths.add(p.article);
        assert.ok(['native','translation'].includes(p.kind));
        if (r.language !== 'ru') assert.equal(p.kind, 'translation');
        for (const key of ['sourceReview','fidelity','proofreading','recheck','formatReview','metadata','tagsReview','imageReview','linksReview','technical'])
          assert.ok(typeof p[key] === 'string' && p[key].trim(), key);
        assert.ok(Number.isInteger(p.images) && p.images >= 0 && p.missingImages === 0, 'Сверь иллюстрации');
        const root = st === 'done' ? '.' : stage;
        assert.ok(nonempty(root + '/' + p.article), 'Нет MDX в ' + root);
        if (p.kind === 'translation') {
          const manifest = json(base + '/work/' + r.id + '/publication.json');
          assert.equal(manifest.article, p.article);
          assert.ok(manifest.sourceSnapshot && nonempty(manifest.sourceSnapshot), 'Нет снимка');
          for (const test of ['terms','validate','preview','apply','check'])
            assert.equal(p[st === 'done' ? 'checks' : 'stageChecks']?.[test], true, test);
        } else assert.equal(p[st === 'done' ? 'checks' : 'stageChecks']?.native, true);
      }
    } catch (e) { errors.push([r.id,e.message.slice(0,260)]); }
  }
  if (count.working + count.integrating > 1) errors.push('Больше одной активной статьи');
  const current = items.find(r => ['working','integrating'].includes(state(r)));
  const pending = items.find(r => state(r) === 'pending');
  const ready = items.find(r => state(r) === 'ready');
  const other = gate();
  const next = current ?? pending ?? (other.forgingFinished ? ready : null);
  const complete = !errors.length && count.done + count.duplicate === items.length &&
    nonempty(base + '/report.md') && nonempty(base + '/results/reviews/final.md');
  const action = errors.length ? 'repair' : current ? state(current) : pending ? 'prepare' :
    ready ? (other.forgingFinished ? 'integrate' : 'wait-for-forging') : count.blocked ? 'retry' : complete ? 'complete' : 'final-review';
  const summary = {count, sources:urls.size, other, action, next:errors.length ? null : next?.id ?? null,
    blocked:items.filter(r => state(r) === 'blocked').map(r => r.id), errors, complete};
  if (errors.length) process.exitCode = 1;
  output(cmd === 'next' && !errors.length && next ? {action,...next,progress:progress[next.id],other} : summary);
}

async function verify() {
  assert.ok(item && ['stage','live'].includes(target), 'verify WP-001 stage|live');
  const root = target === 'stage' ? stage : '.';
  const {article,kind,images} = progress[id];
  const {articlePath,parseArticle,validateArticle,authorTagRegistry} =
    await import('../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs');
  const doc = parseArticle(read(articlePath(root,article)));
  const d = doc.data, tags = read(root + '/tag-system.md'), set = new Set(d.tags);
  const registry = authorTagRegistry(tags);
  const numbered = s => [...s.matchAll(/^\d+\. `([^`]+)`/gm)].map(m=>m[1]);
  const systems = numbered(tags.split('### Игровые системы')[1].split('###')[0]);
  const special = tags.split(/^### /m).filter(s=>s.startsWith('Забытые Королевства:')).flatMap(numbered);
  const allowed = new Set([...numbered(tags), ...registry.authorTags]);
  const category = article.split('/')[3];
  assert.ok(['native','translation'].includes(kind) && (item.language === 'ru' || kind === 'translation'));
  assert.ok(d.description?.trim() && d.description.length <= 400 && !d.description.includes('#'));
  assert.match(d.date, /T\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/);
  assert.ok(Number.isFinite(Date.parse(d.date)) && !('draft' in d));
  assert.ok(Array.isArray(d.tags) && set.size === d.tags.length && set.size >= 3 && set.size <= 10);
  assert.ok(d.tags.every(t=>allowed.has(t)), 'Неизвестный тег');
  assert.ok(d.tags.filter(t=>systems.includes(t)).length<=1, 'Несколько систем');
  assert.ok(category==='forgotten-realms' || !d.tags.some(t=>special.includes(t)), 'Специальный тег вне категории');
  assert.equal(doc.images.length,images,'Проверь число размещений в MDX');
  assert.ok(doc.images.every(x=>x.node.alt?.trim()), 'Нет alt');
  const report = await validateArticle(root, article);
  let errors = report.errors;
  if (kind === 'native') {
    assert.ok(category !== 'translations' && !set.has('Перевод') && !('translator' in d));
    assert.ok(!d.description.startsWith('ПЕРЕВОД') && !d.tags.some(t=>registry.authorTags.has(t)));
    // Native originals have their own tag and description checks above. Keep schema, MDX and all file/link errors.
    const translationOnly = ['Missing translator','Invalid translation description','Invalid canonical tags'];
    errors = errors.filter(e=>!translationOnly.includes(e));
  }
  output({id,target,kind,article,images,tags:d.tags,errors,ok:!errors.length});
  if (errors.length) process.exitCode=1;
}

if (cmd === 'check' || cmd === 'next') check();
else if (cmd === 'gate') {
  const status = gate();
  output(status);
  if (!status.forgingFinished) process.exitCode = 2;
} else if (cmd === 'stage') {
  // A private, resumable validation root. Never overwrite an earlier copy.
  const temp = stage + '-initial-' + process.pid;
  if (!existsSync(stage)) {
    mkdirSync(temp, {recursive:true});
    for (const f of ['src/content/posts','src/content/config.ts','tag-system.md','translation-glossary.md','translated-articles.md','external-links.md'])
      cpSync(f, temp + '/' + f, {recursive:true,force:false,errorOnExist:true});
    renameSync(temp,stage);
  }
  assert.ok(nonempty(stage + '/src/content/config.ts'));
  output({stage,other:gate()});
} else if (cmd === 'extract') {
  assert.ok(item, 'extract WP-001');
  const dir = base + '/work/' + id;
  mkdirSync(dir,{recursive:true});
  const files = [item.source,...item.alternates].map((s,i)=>{
    const file = dir + '/archive-' + (i+1) + '.json';
    const body = JSON.stringify(source(s),null,2);
    if (!existsSync(file)) writeFileSync(file,body,{flag:'wx'});
    else assert.equal(read(file),body,'Локальная копия изменилась: '+file);
    return file;
  });
  output({id,files});
} else if (cmd === 'verify') await verify();
else throw Error('check | next | gate | stage | extract WP-001 | verify WP-001 stage|live');
