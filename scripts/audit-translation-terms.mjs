import { schema, readRecords, readGlossaryFile } from './translation-glossary.mjs';
import { packet, details, saveLocal } from './translation-packet.mjs';
import { topics, topicIndex, sourceTopic } from './translation-topics.mjs';
import { Worker, parentPort, workerData } from 'node:worker_threads';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTranslations } from '../.agents/skills/translate-publish-article/scripts/lookup-registries.mjs';
import { articlePath, equivalentUrls, parseArticle, safePath } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { cached, digest } from './translation-cache.mjs';
import { glossaryIndex, candidates, checkTerms, checkSpellcasting, parseGlossary, selectTerms, historyMatches } from './translation-terminology.mjs';
import { loadConcordance } from './translation-concordance.mjs';
import { groupFindings } from './translation-review.mjs';

const require = createRequire(import.meta.url);
const { parse: parseYaml } = createRequire(require.resolve('@astrojs/mdx'))('yaml');
const translationsDir = 'src/content/posts/translations';

export function readSourceSnapshot(path, canonicalUrl, verifiedAliases = []) {
  const record = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  if (typeof record.text !== 'string' || !record.text.trim() || !record.title?.trim()) {
    throw new Error('В снимке оригинала отсутствует текст или заголовок.');
  }
  if (createHash('sha256').update(record.text).digest('hex') !== record.sha256) {
    throw new Error('Контрольная сумма текста оригинала не совпадает с сохранённой.');
  }
  const key = equivalentUrls(verifiedAliases);
  key(record.sourceUrl);
  const actual = key(record.canonicalUrl);
  if (canonicalUrl && key(canonicalUrl) !== actual) {
    throw new Error('Адрес оригинала в снимке отличается от адреса в статье.');
  }
  return record;
}

function glossary(root) {
  return parseGlossary(readGlossaryFile(safePath(root, 'translation-glossary.jsonl')));
}

function originalTitles(root) {
  const registry = safePath(root, 'translated-articles.md');
  if (!existsSync(registry)) return new Map();
  return new Map(parseTranslations(readFileSync(registry, 'utf8')).map(row =>
    [`src/content${row.internalPath}.mdx`, row.originalTitle]));
}

function publicationDate(text) {
  const header = text.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!header) throw new Error('Отсутствует YAML-заголовок.');
  const { date } = parseYaml(header[1]) ?? {};
  const parsed = typeof date === 'string' && date.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(Z|[+-]\d{2}:\d{2})?)?$/);
  if (!parsed) throw new Error('Некорректная дата публикации.');
  const [, day, time = '00:00', zone = 'Z'] = parsed;
  // Historic entries also use zone-less timestamps; make their ordering independent of the host.
  const timestamp = Date.parse(`${day}T${time}${zone}`);
  if (!Number.isFinite(timestamp) || new Date(day).toISOString().slice(0, 10) !== day) {
    throw new Error('Некорректная дата публикации.');
  }
  return { date, timestamp };
}

function inspectArticle(root, article, entries, titles, snapshotPath, corpus = loadConcordance(root), record = {}) {
  const raw = readFileSync(articlePath(root, article), 'utf8');
  const content = parseArticle(raw);
  let source;
  if (snapshotPath) {
    if (!content.original) throw new Error('В статье отсутствует ссылка для сверки с оригиналом.');
    source = readSourceSnapshot(snapshotPath, content.original.url, record.verifiedAliases);
  }
  const sha256 = createHash('sha256').update(raw).digest('hex');
  if ((record.sha && record.sha !== sha256) || (record.sourceSha && source?.sha256 !== record.sourceSha))
    throw new Error('Статья или оригинал изменились после составления списка.');
  const coverage = {}, metrics = {};
  const diagnostics = checkTerms(content, entries, {
    corpus, coverage, path: article, raw, cacheRoot: root, metrics,
    sourceText: source?.text ?? '', originalTitle: source?.title ?? titles.get(article) ?? '',
  });
  return { article, sha256, sourceSha: source?.sha256, date: content.data.date, sourceChecked: Boolean(source), coverage, diagnostics, ...metrics };
}

function validateBatch(records) {
  if (!Array.isArray(records) || !records.length || new Set(records.map(r => r.article)).size !== records.length)
    throw new Error('Нужен непустой массив статей без повторов.');
}

function prepareBatch(root) {
  const entries = glossary(root), titles = originalTitles(root), corpus = loadConcordance(root);
  const version = digest(JSON.stringify(entries), JSON.stringify(corpus), JSON.stringify([...titles]));
  function inspect(record) {
    const { article, snapshot } = record;
    try {
      if (!snapshot && snapshot !== null) throw new Error('Укажите путь к снимку или явное null для проверки только MDX.');
      return inspectArticle(root, article, entries, titles, snapshot, corpus, record);
    } catch (error) { return failedFile(article, error); }
  }
  return { inspect, version };
}

function summarize(files, version) {
  const errors = files.reduce((sum,f) => sum + f.diagnostics.filter(d => d.severity === 'error').length, 0);
  return { ok: !errors, version, scanned: files.length, sourceChecked: files.filter(f => f.sourceChecked).length,
    cached: files.filter(f => f.cached).length, errors, warnings: files.reduce((s,f) => s + f.diagnostics.length, 0) - errors,
    groups: groupFindings(files), files };
}

export function auditBatch(root, records) {
  validateBatch(records);
  const { inspect, version } = prepareBatch(root);
  return summarize(records.map(inspect), version);
}

function checkTables(root, records) {
  const tables = records.filter(r => r.table).map(({ article, table }) =>
    ({ article, file: articlePath(root, article), table }));
  if (!tables.length) return new Map();
  const script = fileURLToPath(new URL('./translation-tables.py', import.meta.url));
  const run = spawnSync(process.platform === 'win32' ? 'py' : 'python3', [script], {
    input: JSON.stringify(tables), encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
  });
  if (run.error || run.status) throw run.error ?? new Error(run.stderr);
  const reports = JSON.parse(run.stdout);
  return new Map(tables.map((r, i) => [r.article, reports[i]]));
}

// Validate all inputs before the first job. Do not silently downgrade missing snapshots to MDX-only.
export async function runReviewBatch(root, records, workers = 3) {
  validateBatch(records);
  if (!Number.isInteger(workers) || workers < 1) throw new Error('Укажите положительное число процессов.');
  const files = new Array(records.length), jobs = [];
  for (const [index, record] of records.entries()) {
    const { article, snapshot, verifiedAliases } = record;
    try {
      const raw = readFileSync(articlePath(root, article), 'utf8');
      const sha = createHash('sha256').update(raw).digest('hex');
      if (record.sha && sha !== record.sha) throw new Error('Версия MDX отличается от списка.');
      let source;
      if (snapshot !== null) {
        if (!snapshot) throw new Error('Нужен снимок или явное null.');
        const url = parseArticle(raw).original?.url;
        if (!url) throw new Error('У статьи нет ссылки на оригинал.');
        source = readSourceSnapshot(snapshot, url, verifiedAliases);
      }
      if (record.sourceSha && source?.sha256 !== record.sourceSha) throw new Error('Версия оригинала отличается от списка.');
      jobs.push({ index, weight: raw.length + (source?.text.length ?? 0),
        record: { ...record, sha, sourceSha: source?.sha256 } });
    } catch (error) { files[index] = failedFile(article, error); }
  }
  const tables = checkTables(root, jobs.map(j => j.record));
  const pool = [];
  let version;
  try {
    for (let i = 0; i < Math.min(workers, jobs.length, 50); i++) {
      pool.push(new Worker(new URL(import.meta.url), { workerData: { auditRoot: root } }));
    }
    for (let start = 0; start < records.length; start += 50) {
      const batch = jobs.filter(j => j.index >= start && j.index < start + 50).sort((a,b) => b.weight - a.weight);
      await Promise.all(pool.map(async worker => {
        while (batch.length) {
          const { index, record } = batch.shift();
          const result = await new Promise((resolve, reject) => {
            const fail = error => { worker.off('message', done); reject(error); };
            const done = data => { worker.off('error', fail); resolve(data); };
            worker.once('error', fail).once('message', done).postMessage(record);
          });
          version ??= result.version;
          if (version !== result.version) throw new Error('Во время проверки изменились словарь, корпус или реестр.');
          files[index] = result.file;
          const table = tables.get(record.article);
          if (table) {
            files[index].table = table;
            if (table.error) files[index].diagnostics.push({ severity: 'error', kind: 'table', message: table.error });
            for (const note of table.findings ?? []) files[index].diagnostics.push({
              severity: 'warning', ...note, actual: String(note.actual), kind: 'table-' + note.kind,
              message: 'Сверьте таблицу (' + note.kind + '), столбец ' + note.column + ' — ' + note.original + ' / ' + note.actual,
            });
          }
        }
      }));
    }
  } finally {
    await Promise.all(pool.map(worker => worker.terminate()));
  }
  return summarize(files, version);
}

if (workerData?.auditRoot) {
  const { inspect, version } = prepareBatch(workerData.auditRoot);
  parentPort.on('message', record => parentPort.postMessage({ version, file: inspect(record) }));
}

function failedFile(article, error, date) {
  return { article, date, diagnostics: [{ severity: 'error', message: error.message }] };
}

export function auditSpellcasting(root) {
  const dir = 'src/content/posts';
  const entries = glossary(root);
  const names = readdirSync(safePath(root, dir), { recursive: true }).filter(name => name.endsWith('.mdx')).sort();
  const files = [];
  for (const name of names) {
    const article = dir + '/' + name.replaceAll('\\', '/');
    try {
      const raw = readFileSync(safePath(root, article), 'utf8');
      const diagnostics = checkSpellcasting(parseArticle(raw), entries);
      if (diagnostics.length) files.push({ article, diagnostics });
    } catch (error) { files.push(failedFile(article, error)); }
  }
  const findings = files.flatMap(file => file.diagnostics);
  const errors = findings.filter(item => item.severity === 'error').length;
  return { ok: !errors && names.length > 0, scanned: names.length, errors, warnings: findings.length - errors, files };
}

export function auditCategory(root, category, snapshots) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category)) throw new Error('Недопустимая категория.');
  const dir = 'src/content/posts/' + category;
  const entries = glossary(root), titles = originalTitles(root), corpus = loadConcordance(root);
  const files = readdirSync(safePath(root, dir)).filter(name => name.endsWith('.mdx')).sort().map(name => {
    const article = dir + '/' + name;
    try {
      if (snapshots && !snapshots[article]) throw new Error('Нет снимка в указателе.');
      return inspectArticle(root, article, entries, titles, snapshots?.[article], corpus);
    } catch (error) { return failedFile(article, error); }
  });
  const findings = files.flatMap(file => file.diagnostics);
  const errors = findings.filter(item => item.severity === 'error').length;
  return { ok: !errors && files.length > 0, category, scanned: files.length, errors, warnings: findings.length - errors,
    sourceChecked: files.filter(file => file.sourceChecked).length, groups: groupFindings(files), files };
}

export function auditLatest(root, count) {
  if (!Number.isSafeInteger(count) || count < 1) throw new Error('Количество статей должно быть положительным целым числом.');
  const entries = glossary(root), titles = originalTitles(root);
  const ranked = [], unranked = [];
  for (const name of readdirSync(safePath(root, translationsDir)).filter(name => name.endsWith('.mdx'))) {
    const article = `${translationsDir}/${name}`;
    try {
      ranked.push({ article, ...publicationDate(readFileSync(safePath(root, article), 'utf8')) });
    } catch (error) {
      unranked.push(failedFile(article, error));
    }
  }
  ranked.sort((a, b) => b.timestamp - a.timestamp || (a.article < b.article ? -1 : a.article > b.article ? 1 : 0));
  const corpus = loadConcordance(root);
  const files = ranked.slice(0, count).map(({ article, date }) => {
    try { return inspectArticle(root, article, entries, titles, undefined, corpus); }
    catch (error) { return failedFile(article, error, date); }
  });
  const diagnostics = [...files, ...unranked].flatMap(file => file.diagnostics);
  const errors = diagnostics.filter(item => item.severity === 'error').length;
  const warnings = diagnostics.filter(item => item.severity === 'warning').length;
  return { ok: errors === 0, requested: count, scanned: files.length, total: ranked.length + unranked.length,
    errors, warnings, groups: groupFindings([...files, ...unranked]), files, unranked };
}

function showFile(file) {
  if (file.coverage) {
    const { selected, glossaryEntries, historicalTerms, review, occurrences } = file.coverage;
    if (occurrences) console.log('Употреблений', occurrences.total, 'без соответствия', occurrences.unmatched, 'на сверку', occurrences.review, 'нежелательных вариантов', occurrences.forbidden);
    console.log(`${file.article} — снимок ${file.sourceChecked ? 'проверен' : 'не предоставлен'}, словарь ${selected}/${glossaryEntries}, прежние переводы ${historicalTerms}, для разбора по контексту ${review.length} (--json).`);
  }
  for (const item of file.diagnostics) {
    const where = item.line ? `${file.article}:${item.line}` : file.article;
    console.log(`${where} [${item.severity}] ${item.message}`);
    if (item.excerpt) console.log(`  Перевод: ${item.excerpt}`);
    if (item.source) console.log(`  Оригинал: ${item.source}`);
  }
}

// Share the full dictionary, registry, corpus and indexes within one preparation.
// Only the presentation order depends on the topic. Never limit the candidate set.
export function createSelector(root) {
  const raw = readGlossaryFile(safePath(root, 'translation-glossary.jsonl'));
  const version = digest(process.version, raw, schema, readFileSync(fileURLToPath(import.meta.url)),
    readFileSync(new URL('./translation-glossary.mjs', import.meta.url)),
    readFileSync(new URL('./translation-terminology.mjs', import.meta.url)));
  const registry = safePath(root, 'translated-articles.md');
  const registered = parseTranslations(existsSync(registry) ? readFileSync(registry, 'utf8') : '');
  let entries, index, labels, corpus;
  const active = () => entries ??= readRecords(raw).filter(row => row.status !== 'draft');
  return function select(record, compact = false) {
    const { snapshot, canonicalUrl, verifiedAliases, sourceId } = record;
    if (!snapshot) throw new Error('Не указан снимок');
    const source = readSourceSnapshot(snapshot, canonicalUrl, verifiedAliases);
    const text = source.title + '\n\n' + source.text;
    const matches = cached('select:' + source.canonicalUrl, digest(version, text), () => {
      const rows = active();
      index ??= cached('glossary-index', version, () => glossaryIndex(rows));
      const selected = selectTerms(text, candidates(text, rows, index));
      return { terms: selected.filter(row => row.kind !== 'title'), titles: selected.filter(row => row.kind === 'title'),
        glossaryEntries: rows.filter(row => row.kind !== 'title').length };
    });
    const key = equivalentUrls(verifiedAliases ?? source.verifiedAliases);
    const canonical = key(source.canonicalUrl);
    const found = registered.find(row => key(row.originalUrl) === canonical);
    const path = found && 'src/content' + found.internalPath + '.mdx';
    if (path && record.article && record.article !== path)
      throw new Error('URL уже зарегистрирован у другой статьи ' + path);
    const date = path && existsSync(safePath(root, path)) ? publicationDate(readFileSync(safePath(root, path), 'utf8')).date : undefined;
    const previous = historyMatches(text, corpus ??= loadConcordance(root), path, date);
    const { glossaryEntries, terms, titles } = matches;
    const full = { canonicalUrl: source.canonicalUrl, title: source.title, glossaryEntries, terms, titles, previous };
    if (!compact) return full;
    labels ??= topicIndex(active());
    if (sourceId && !active().some(r => r.kind === 'title' && r.id === sourceId))
      throw new Error('Неизвестный ID выпуска ' + sourceId);
    const topic = sourceTopic(source, record.topic ?? (topics.includes(record.category) ? record.category : undefined), path ?? record.article);
    return packet(root, source, full, labels, topic, sourceId);
  };
}

function prepare(root, input) {
  const data = JSON.parse(readFileSync(input, 'utf8').replace(/^\uFEFF/, ''));
  const records = Array.isArray(data) ? data : [data];
  if (!records.length) throw new Error('Пустой список');
  const select = createSelector(root);
  const seen = new Set();
  return records.map(record => {
    const snapshot = record.snapshot ?? record.sourceSnapshot;
    if (!snapshot || seen.has(snapshot)) throw new Error('Пропуск или повтор снимка ' + snapshot);
    seen.add(snapshot);
    return select({ ...record, snapshot }, true);
  });
}

async function main(args) {
  const json = args.includes('--json');
  const [mode, input, ...rest] = args.filter(arg => arg !== '--json');
  const root = process.cwd();
  if (mode === 'casting' && !input) {
    const result = auditSpellcasting(root);
    if (json) console.log(JSON.stringify(result, null, 2));
    else {
      for (const file of result.files) showFile(file);
      console.log('Статей', result.scanned, 'ошибок', result.errors, 'предупреждений', result.warnings);
    }
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (mode === 'batch' && input && (!rest.length || (rest.length === 1 && rest[0] === '--summary'))) {
    const result = await runReviewBatch(root, JSON.parse(readFileSync(input, 'utf8').replace(/^\uFEFF/, '')));
    if (rest[0] === '--summary') {
      const folder = saveLocal(root, { 'audit.json': JSON.stringify(result) });
      const files = result.files.map(({ article, sourceChecked, coverage, diagnostics }) => ({
        article, sourceChecked, selected: coverage?.selected, warnings: diagnostics.length,
        review: coverage?.review?.length, unmatched: coverage?.occurrences?.unmatched,
        forbidden: coverage?.occurrences?.forbidden, errors: diagnostics.filter(d => d.severity === 'error'),
      }));
      console.log(JSON.stringify({ ok: result.ok, folder, files, groups: result.groups.length, errors: result.errors }));
    } else if (json) console.log(JSON.stringify(result));
    else {
      for (const g of result.groups) console.log(g.message, g.locations.map(x => x.article + ':' + (x.line ?? '?')).join(', '));
      console.log('Статей', result.scanned, 'со снимками', result.sourceChecked, 'из кеша', result.cached,
        'групп', result.groups.length, 'ошибок', result.errors);
    }
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (mode === 'select' && input) {
    const compact = rest[0] === '--compact';
    const record = { snapshot: input };
    if (rest.length && !compact) throw new Error('Используйте --compact перед параметрами темы');
    for (let i = 1; i < rest.length; i += 2) {
      const key = { '--topic': 'topic', '--source-id': 'sourceId' }[rest[i]];
      if (!['topic','sourceId'].includes(key) || !rest[i+1] || record[key]) throw new Error('Неверный параметр ' + rest[i]);
      record[key] = rest[i+1];
    }
    const result = createSelector(root)(record, compact);
    console.log(JSON.stringify(result, null, compact ? 0 : 2));
    return;
  }
  if (mode === 'prepare' && input && !rest.length) {
    console.log(JSON.stringify(prepare(root, input)));
    return;
  }
  if (mode === 'details' && input && rest.length) {
    const full = JSON.parse(readFileSync(safePath(root, input + '/full.json'), 'utf8'));
    console.log(JSON.stringify(details(full, rest)));
    return;
  }
  if (mode === 'category' && input && rest.length <= 1) {
    const snapshots = rest.length ? JSON.parse(readFileSync(rest[0], 'utf8').replace(/^\uFEFF/, '')) : undefined;
    const result = auditCategory(root, input, snapshots);
    if (json) console.log(JSON.stringify(result, null, 2));
    else {
      for (const file of result.files) showFile(file);
      console.log(`Статей: ${result.scanned}. Со снимком: ${result.sourceChecked}. Ошибок: ${result.errors}. Предупреждений: ${result.warnings}.`);
    }
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (mode === 'latest' && input && !rest.length) {
    if (!/^\d+$/.test(input)) throw new Error('Ожидается целое число статей.');
    const result = auditLatest(root, Number(input));
    if (json) console.log(JSON.stringify(result, null, 2));
    else {
      console.log(`Выбрано статей: ${result.scanned}. Без проверяемой даты: ${result.unranked.length}. Ошибок: ${result.errors}. На сверку: ${result.warnings}.`);
      for (const file of [...result.files, ...result.unranked]) showFile(file);
    }
    if (!result.ok) process.exitCode = 1;
    return;
  }
  if (mode === 'one' && input && rest.length <= 1) {
    const result = inspectArticle(root, input.replaceAll('\\', '/'), glossary(root), originalTitles(root), rest[0]);
    if (json) console.log(JSON.stringify(result, null, 2));
    else {
      showFile(result);
      console.log(`Замечаний: ${result.diagnostics.length}.`);
    }
    if (result.diagnostics.some(item => item.severity === 'error')) process.exitCode = 1;
    return;
  }
  throw new Error('Usage: audit-translation-terms.mjs casting | batch <list.json> [--summary] | prepare <list.json|publication.json> | details <folder> <id...> | select <snapshot.json> [--compact [--topic name] [--source-id id]] | latest <N> | category <slug> [snapshots.json] | one <relativeArticle.mdx> [snapshot.json] [--json]');
}

if (!workerData?.auditRoot && process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { await main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
