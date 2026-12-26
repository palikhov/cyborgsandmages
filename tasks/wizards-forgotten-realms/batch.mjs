// Run from the repository root. This helper never changes the journal or publishes files.
import { cached, digest } from '../../scripts/translation-cache.mjs';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { parseTranslations } from '../../.agents/skills/translate-publish-article/scripts/lookup-registries.mjs';
import { parseArticle } from '../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { readSourceSnapshot } from '../../scripts/audit-translation-terms.mjs';
import { parseGlossary } from '../../scripts/translation-terminology.mjs';

const dir = 'tasks/wizards-forgotten-realms';
const read = path => readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
const json = name => JSON.parse(read(dir + '/' + name + '.json'));
const output = value => console.log(JSON.stringify(value, null, 2));
const present = path => existsSync(path) && read(path).trim().length > 0;
const queue = json('queue'), progress = json('progress');
const { items, category } = queue;
const groups = [
  ['RU', 'Return to Undermountain', 28],
  ['PG', 'Perilous Gateways', 30],
  ['RT', 'Rand’s Travelogue', 21],
  ['BK', 'Border Kingdoms', 32],
  ['RL', 'Realmslore', 92],
  ['MC', 'Mintiper’s Chapbook', 10],
  ['WN', 'Wyrms of the North', 30],
  ['RP', 'Realms Personalities', 30],
  ['RB', 'Realms by Night', 11],
  ['CV', 'Circle of Vehlarr', 7],
  ['ES', 'Elminster Speaks', 67],
  ['AL', 'Adventure Locales', 12],
];
const state = item => progress[item.id]?.state ?? 'pending';
const article = item => 'src/content/posts/' + category + '/' + item.slug + '.mdx';
const parserVersion = digest(process.version, read('pnpm-lock.yaml'), read(dir + '/batch.mjs'),
  read('.agents/skills/translate-publish-article/scripts/publication-lib.mjs'),
  read('.agents/skills/translate-publish-article/scripts/lookup-registries.mjs'));

function articleInfo(path) {
  const text = read(path);
  return cached('article:' + path, digest(parserVersion, text), () => {
    const { data, original } = parseArticle(text);
    return { title: data.title, translator: data.translator, url: original?.url };
  });
}

const glossary = read('translation-glossary.md');
const section = glossary.split(/^## Забытые Королевства — архив Wizards of the Coast\r?$/m)[1]?.split(/^## /m)[0];
assert.ok(section, 'Не найден раздел общего глоссария');
const titles = [...section.matchAll(/^- ([A-Z]{2}-\d{3}) · (.+?) — (.+)$/gm)];
const terms = parseGlossary(section);
const ids = new Set(items.map(item => item.id));
const counts = { pending: 0, working: 0, done: 0, duplicate: 0, blocked: 0 };
const fields = ['sourceReview', 'formatReview', 'imageReview', 'glossary', 'termUsage',
  'fidelity', 'independent', 'proofreading', 'recheck', 'technical'];
const checks = ['select', 'validate', 'preview', 'apply', 'check', 'terms'];
const [mode = 'check', id, snapshot] = process.argv.slice(2);

function validate() {
  assert.equal(category, 'forgotten-realms');
  assert.equal(items.length, groups.reduce((total, [, , size]) => total + size, 0));
  assert.equal(titles.length, items.length, 'Проверь названия в общем глоссарии');
  assert.ok(terms.length, 'Нет терминов в разделе пакета');
  for (const key of ['id', 'url', 'slug']) assert.equal(new Set(items.map(x => x[key])).size, items.length, key);
  assert.ok(progress && typeof progress === 'object' && !Array.isArray(progress));
  for (const key of Object.keys(progress)) assert.ok(ids.has(key), 'Неизвестный ID ' + key);
  for (const entry of terms) {
    for (const ref of entry.notes.match(/\b(?:RU|PG|RT|BK|RL|MC|WN|RP|RB|CV|ES|AL)-\d+\b/g) ?? []) assert.ok(ids.has(ref), ref);
  }
  let i = 0, registry;
  for (const [prefix, series, size] of groups) {
    for (let n = 1; n <= size; n++, i++) {
      const item = items[i], key = prefix + '-' + String(n).padStart(3, '0');
      assert.equal(item.id, key);
      assert.equal(item.position, i + 1, key);
      assert.equal(item.series, series, key);
      assert.match(item.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, key);
      assert.equal(new Date(item.listedDate).toISOString().slice(0, 10), item.listedDate, key);
      const route = {
        RU: 'default.asp?x=dnd/ru/',
        PG: n <= 20 ? 'dnd/article.asp?x=fr/pg' : 'default.asp?x=dnd/pg/',
        RT: n <= 19 ? 'dnd/article.asp?x=fr/fx' : 'default.asp?x=dnd/rt/',
        BK: 'default.asp?x=dnd/frbk/',
        RL: 'default.asp?x=dnd/rl/',
        MC: 'dnd/article.asp?x=dnd/mc/mc',
        WN: n <= 13 ? 'dnd/article.asp?x=fr/fx' : 'default.asp?x=dnd/wn/',
        RP: n === 6 || n === 7 ? 'dnd/article.asp?x=dnd/we/we' :
          n <= 15 ? 'dnd/article.asp?x=fr/fx' : 'default.asp?x=dnd/rp/',
        RB: n <= 10 ? 'forgottenrealms/DnD_RBN_' : 'dnd/article.asp?x=fr/fx',
        CV: 'forgottenrealms/DnD_CoV_',
        ES: n <= 62 ? 'dnd/article.asp?x=fr/fx' : 'default.asp?x=dnd/es/',
        AL: 'default.asp?x=dnd/al/',
      }[prefix];
      const base = 'https://web.archive.org/web/2016/http://archive.wizards.com/' + route;
      if (prefix === 'BK') {
        const code = key === 'BK-024' ? '20060930' : item.listedDate.replaceAll('-', '');
        assert.equal(item.url, base + code + (n <= 28 ? 'a' : ''), key);
      } else if (prefix === 'RL') {
        const code = key === 'RL-089' ? '200601004' : item.listedDate.replaceAll('-', '');
        if (key === 'RL-089') assert.equal(item.listedDate, '2006-10-04', key);
        assert.equal(item.url, base + code + 'a', key);
      } else if (prefix === 'MC') {
        const date = n <= 8 ? '2001-08-29' : n === 9 ? '2001-10-31' : '2002-01-30';
        const suffix = n <= 8 ? 'abcdefgh'[n - 1] : 'a';
        assert.equal(item.listedDate, date, key);
        assert.equal(item.url, base + date.replaceAll('-', '') + suffix, key);
        assert.ok(item.title.startsWith('Part ' + n + ': '), key);
      } else if (prefix === 'WN') {
        assert.equal(item.url, base + item.listedDate.replaceAll('-', '') + (n <= 13 ? 'wn' : 'a'), key);
      } else if (prefix === 'RP') {
        const suffix = n <= 7 ? ['b', 'c', 'a', 'a', 'a', 'c', 'b'][n - 1] : n <= 15 ? 'rp' : 'a';
        if (n === 6 || n === 7) assert.equal(item.listedDate, '2001-11-04', key);
        assert.equal(item.url, base + item.listedDate.replaceAll('-', '') + suffix, key);
      } else if (prefix === 'RB') {
        const part = n - 1;
        const page = part === 0 ? 'Intro' : String(part).padStart(3, '0');
        assert.equal(item.url, base + (part === 10 ? '20001220d' : page + '.asp'), key);
        assert.ok(item.title.startsWith(part === 0 ? 'Intro: ' : 'Part ' + part + ': '), key);
        if (part <= 1) assert.equal(item.listedDate, '2000-01-07', key);
        if (part === 10) assert.equal(item.listedDate, '2000-12-20', key);
      } else if (prefix === 'CV') {
        assert.equal(item.url, base + String(n).padStart(3, '0') + '.asp', key);
        assert.equal(item.title, series + ' - Part ' + n, key);
        assert.equal(item.listedDate, '2000-12-20', key);
      } else if (prefix === 'ES') {
        if (n <= 16) assert.equal(item.listedDate, '2001-04-04', key);
        const suffix = n <= 27 ? ([17, 19, 21, 22].includes(n) ? 'b' : 'c') : n <= 62 ? 'es' : 'a';
        const code = n <= 13 ? '20010403' + 'abcdefghijklm'[n - 1] :
          n === 14 ? '20001207d' : n === 15 ? '20010207c' : item.listedDate.replaceAll('-', '') + suffix;
        assert.equal(item.url, base + code, key);
        if (n <= 66) assert.ok(item.title.startsWith('Part ' + n + ': '), key);
        else assert.equal(item.title, 'Wrapup Compilation', key);
      } else if (prefix === 'AL') {
        assert.equal(item.url, base + item.listedDate.replaceAll('-', '') + 'a', key);
      } else {
        assert.ok(item.url.startsWith(base) && /^\d{8}[a-z]+$/.test(item.url.slice(base.length)), key);
      }
      const [, ref, original, russian] = titles[i];
      assert.equal(ref, key);
      assert.equal(original, item.title, key);
      const p = progress[key], status = state(item);
      assert.ok(Object.hasOwn(counts, status) && (!Object.hasOwn(progress, key) || p?.state === status), key);
      counts[status]++;
      const requireFields = names => {
        for (const name of names) assert.ok(typeof p[name] === 'string' && p[name].trim(), key + ' · ' + name);
      };
      if (status === 'working') requireFields(['step', 'next']);
      if (status === 'blocked') requireFields(['step', 'reason', 'retry']);
      if (!['done', 'duplicate'].includes(status)) continue;
      assert.ok(russian.trim() && !['…', '—'].includes(russian.trim()), key + ' · нет русского заголовка');
      assert.ok(present(dir + '/results/' + key + '/report.md'), key + ' · нет отчёта');
      if (status === 'duplicate') {
        requireFields(['reason', 'existingUrl']);
        assert.match(p.existingUrl, /^https:\/\/cyborgsandmages\.com\/posts\/[a-z0-9-]+\/[a-z0-9-]+\/?$/, key);
        assert.ok(present('src/content' + new URL(p.existingUrl).pathname.replace(/\/$/, '') + '.mdx'), key);
        continue;
      }
      requireFields(fields);
      for (const name of checks) assert.equal(p.checks?.[name], true, key + ' · ' + name);
      const post = articleInfo(article(item));
      assert.equal(post.title, russian, key + ' · заголовок');
      assert.equal(post.translator, queue.translator, key);
      assert.equal(post.url, p.canonicalUrl ?? item.url, key + ' · оригинал');
      registry ??= parseTranslations(read('translated-articles.md'));
      const rows = registry.filter(r => 'src/content' + r.internalPath + '.mdx' === article(item));
      assert.equal(rows.length, 1, key + ' · реестр');
      assert.equal(rows[0].originalUrl, post.url, key);
      assert.equal(rows[0].title, russian, key);
    }
  }
  assert.ok(counts.working <= 1, 'Несколько активных статей');
}

const normalize = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

function related(item) {
  const source = readSourceSnapshot(snapshot);
  assert.equal(source.sourceUrl, item.url, 'Снимок другого выпуска');
  const text = normalize([item.title, source.title, source.text].join('\n'));
  const references = ['greenwood-translation', 'forging-the-realms']
    .map(folder => [folder, read('tasks/' + folder + '/glossary.md')]);
  const key = digest(parserVersion, read('scripts/translation-terminology.mjs'), section,
    text, ...references.map(([, raw]) => raw));
  output(cached('related:' + id, key, () => findRelated(text, references)));
}

function findRelated(text, references) {
  const matches = name => {
    const literal = normalize(name);
    if (!text.includes(literal)) return false;
    const escaped = literal.replace(/[.*+?^$()|[\]{}\\]/g, '\\$&');
    return new RegExp('(?<![\\p{L}\\p{N}])' + escaped + '(?![\\p{L}\\p{N}])', 'u').test(text);
  };
  const result = { id, current: terms.filter(t => t.notes.includes(id) || t.original.split(/[,;/]\s*/).some(matches)) };
  for (const [folder, raw] of references) {
    result[folder] = raw.split(/\r?\n/)
      .filter(row => row.startsWith('| ')).map(row => row.split('|').slice(1, -1).map(s => s.trim()))
      .filter(row => row.length === 7 && !['Оригинал', '---'].includes(row[0]) && matches(row[0]));
  }
  return result;
}

validate();
const active = items.find(x => state(x) === 'working');
const next = active ?? items.find(x => state(x) === 'pending');
const blocked = items.filter(x => state(x) === 'blocked').map(x => ({ id: x.id, ...progress[x.id] }));
const reviewsDue = [];
function review(name) {
  const path = dir + '/results/reviews/' + name + '.md';
  if (!present(path)) reviewsDue.push(path);
}
if (counts.done >= 3) review('after-3');
for (let n = 10; n <= counts.done; n += 10) review('after-' + n);
for (const [prefix, series] of groups) {
  if (items.every(x => x.series !== series || !['working', 'pending'].includes(state(x)))) review('series-' + prefix);
}
if (!next) review('final');
const ready = active || !reviewsDue.length ? next : null;
const hasRoom = x => x.id.startsWith('RU-') && (/^Room \d+:/.test(x.title) || ['RU-006', 'RU-028'].includes(x.id));
const describe = x => ({ ...x, article: article(x), progress: progress[x.id],
  ...(hasRoom(x) && { mapTask: 'Проверь второе изображение с расположением комнаты на общей карте. См. подзадачу в TASK.md.' }) });
if (mode === 'maps') {
  output(items.filter(x => x.id.startsWith('RU-')).map(x => {
    const file = state(x) === 'duplicate'
      ? 'src/content' + new URL(progress[x.id].existingUrl).pathname.replace(/\/$/, '') + '.mdx'
      : article(x);
    const images = existsSync(file) ? parseArticle(read(file)).images : [];
    const image = images[1]?.url ?? null;
    return { id: x.id, title: x.title, state: state(x), hasRoom: hasRoom(x), image,
      local: !!image?.startsWith('/images/') && existsSync('public' + decodeURIComponent(image)) };
  }));
} else if (mode === 'check' || mode === 'status') {
  output({ total: items.length, last: items.at(-1).id, counts, blocked, reviewsDue, next: ready?.id ?? null,
    titles: titles.length, terms: terms.length,
    complete: !next && !blocked.length && !reviewsDue.length && present(dir + '/report.md') });
} else if (mode === 'next') {
  output(ready ? describe(ready) : { reviewsDue, blocked });
} else {
  const item = items.find(x => x.id === id);
  assert.ok(item && ['show', 'terms'].includes(mode), 'check | next | maps | show ID | terms ID snapshot.json');
  if (mode === 'show') output(describe(item));
  else related(item);
}
