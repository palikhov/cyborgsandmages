import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseTranslations } from '../.agents/skills/translate-publish-article/scripts/lookup-registries.mjs';
import { articlePath, equivalentUrls, parseArticle, safePath } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { cached, digest } from './translation-cache.mjs';
import { glossaryIndex, candidates, checkTerms, parseGlossary, selectTerms } from './translation-terminology.mjs';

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
  return parseGlossary(readFileSync(safePath(root, 'translation-glossary.md'), 'utf8'));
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

function inspectArticle(root, article, entries, titles, snapshotPath) {
  const content = parseArticle(readFileSync(articlePath(root, article), 'utf8'));
  let source;
  if (snapshotPath) {
    if (!content.original) throw new Error('В статье отсутствует ссылка для сверки с оригиналом.');
    source = readSourceSnapshot(snapshotPath, content.original.url);
  }
  const diagnostics = checkTerms(content, entries, {
    sourceText: source?.text ?? '', originalTitle: source?.title ?? titles.get(article) ?? '',
  });
  return { article, date: content.data.date, diagnostics };
}

function failedFile(article, error, date) {
  return { article, date, diagnostics: [{ severity: 'error', message: error.message }] };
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
  const files = ranked.slice(0, count).map(({ article, date }) => {
    try { return inspectArticle(root, article, entries, titles); }
    catch (error) { return failedFile(article, error, date); }
  });
  const diagnostics = [...files, ...unranked].flatMap(file => file.diagnostics);
  const errors = diagnostics.filter(item => item.severity === 'error').length;
  const warnings = diagnostics.filter(item => item.severity === 'warning').length;
  return { ok: errors === 0, requested: count, scanned: files.length, total: ranked.length + unranked.length,
    errors, warnings, files, unranked };
}

function showFile(file) {
  for (const item of file.diagnostics) {
    const where = item.line ? `${file.article}:${item.line}` : file.article;
    console.log(`${where} [${item.severity}] ${item.message}`);
    if (item.excerpt) console.log(`  Перевод: ${item.excerpt}`);
    if (item.source) console.log(`  Оригинал: ${item.source}`);
  }
}

function main(args) {
  const json = args.includes('--json');
  const [mode, input, ...rest] = args.filter(arg => arg !== '--json');
  const root = process.cwd();
  if (mode === 'select' && input && !rest.length) {
    const source = readSourceSnapshot(input);
    const text = source.title + '\n\n' + source.text;
    const raw = readFileSync(safePath(root, 'translation-glossary.md'), 'utf8');
    const version = digest(process.version, raw, readFileSync(fileURLToPath(import.meta.url)),
      readFileSync(new URL('./translation-terminology.mjs', import.meta.url)));
    const terms = cached('select:' + source.canonicalUrl, digest(version, text), () => {
      const entries = parseGlossary(raw);
      const index = cached('glossary-index', version, () => glossaryIndex(entries));
      return selectTerms(text, candidates(text, entries, index));
    });
    console.log(JSON.stringify({ canonicalUrl: source.canonicalUrl, title: source.title, terms }, null, 2));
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
  throw new Error('Usage: audit-translation-terms.mjs select <snapshot.json> | latest <N> | one <relativeArticle.mdx> [snapshot.json] [--json]');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
