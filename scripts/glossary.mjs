import { writeFileSync } from 'node:fs';
import { topicIndex, topics } from './translation-topics.mjs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readGlossaryFile as read, readRecords, spellings } from './translation-glossary.mjs';

const jsonl = 'translation-glossary.jsonl', markdown = 'translation-glossary.md';
const archive = 'wizards-forgotten-realms';
const heading = '## Забытые Королевства — архив Wizards of the Coast';
const termHeading = '### Имена, названия и термины';
const table = '| Оригинал | Перевод | Контекст | Примечания |\n| --- | --- | --- | --- |';
const cells = line => line.slice(1, -1).split(/(?<!\\)\|/).map(x => x.trim().replaceAll('\\|', '|'));

// Hand-checked spellings explicitly given in the legacy notes. Do not treat
// arbitrary cross-references, titles of works or punctuation as aliases.
const notedAliases = new Map([
  ['stoneshape', ['stone shape']], ['hit points', ['hp']],
  ['golembane scarab', ['scarab, golembane']],
  ['No Place Like Home', ['There’s No Place Like Home']],
  ['portal network', ['network of portals', 'portal system']],
  ['Nether Mountains', ['the Nethers']], ['Lucky Lady Tavern', ['Lucky Lady']],
  ['Graypeak Mountains', ['Graypeaks', 'Greypeak Mountains']], ['River Sargauth', ['Sargauth']],
  ['Ramathanhur', ['Ramanthanhur']], ['Shoon Empire', ['Shoon Imperium']],
  ['Elemental Plane of Air Portal', ['Plane of Air Portal']], ['Elemental Plane of Air', ['Plane of Air']],
  ['Gheldaneth', ['Gheldeneth']], ['Nesmé', ['Nesme']], ['Warriorgates', ['Warriorgate']],
  ['Irontoes', ['Irontoe']], ['Wyrmcaves', ['Wyrmcave']], ["Dragons' Claw", ["Dragon's Claw"]],
  ['portal-master', ['portal master', 'Master of Portals']], ['Siluth', ['Siiluth']],
  ["The Pirate's Escape Portal", ['The Pirate Escape Portal']], ['Border Kingdoms', ['BK']],
  ['River Dessarin', ['Dessarin River']], ['One with Ooze', ['one with the ooze']],
  ['Selûne', ['Selune']], ['Ordulin', ['Ordûlin']], ['Kauroanars', ['Kauroanar']],
  ['message-stone', ['message stone']], ['serving-shack', ['serving shack']],
  ['keg cellar', ['keg-cellars']], ['magical staves', ['magical staff']],
  ['candle-shops', ['candleshops']], ['mule-loads', ['muleloads']], ['ghazneth', ['gazneth']],
  ['hurl clubs', ['hurl-clubs']], ['The Lord of Keys', ['Lord of Keys']], ['South Ward', ['Southern Ward']],
]);

function migrateTerm(row) {
  const refs = / · ([A-Z]{2}-\d{3}(?:, [A-Z]{2}-\d{3})*)$/.exec(row.notes);
  if (refs) {
    row.sources = refs[1].split(', ');
    row.notes = row.notes.slice(0, refs.index);
  }
  // Punctuation is literal unless the old entry actually lists alternative spellings.
  if (row.original === 'Faerûn, Faerun') {
    row.original = 'Faerûn';
    row.aliases = ['Faerun'];
  }
  const aliases = notedAliases.get(row.original);
  if (aliases?.every(name => row.notes?.includes(name))) row.aliases = aliases;
  if (row.original === 'Lantanese' && row.translation === 'лантанцы, лантанский')
    row.variants = ['лантанцы', 'лантанский'];
  if (/^Утверждено\./u.test(row.notes)) row.status = 'approved';
  const game = /\b(A?D&D)\b(?: (3\.[05x]))?/.exec(row.context);
  if (game) row.system = game[1];
  if (game?.[2]) row.editions = [game[2]];
  if (row.context?.includes('Забытые Королевства')) row.setting = 'Forgotten Realms';
  if (row.original === 'Expertise' && row.context?.startsWith('черта D&D 3.0'))
    row.category = 'feat';
  if (row.context === 'игровой класс') row.category = 'class';
  if (/^(?:название )?заклинание(?: |$)/iu.test(row.context)) row.category = 'spell';
  const grammar = /, (м|ж|ср|мн)\.(?:, ([^,]+))?$/u.exec(row.notes);
  if (grammar) {
    const [, marker, form] = grammar;
    if (marker === 'мн') row.number = 'plural';
    else row.gender = { м: 'masculine', ж: 'feminine', ср: 'neuter' }[marker];
    // Notes often give just the head noun or a prepositional phrase. Only copy
    // regular, unambiguous single-word genitives. Always keep the note itself.
    if (/^[а-яё]+$/iu.test(row.translation) && /^(?:м|ж|ср)$/u.test(marker)) {
      const base = row.translation.replace(/[ьйаяое]$/iu, '');
      if (['а', 'я', 'ы', 'и'].some(end => base + end === form) && form !== row.translation)
        row.forms = { genitive: form };
    }
  }
  if (row.original === 'grognard' && row.notes === 'Множественное число: гроньяры')
    row.forms = { plural: 'гроньяры' };
  return row;
}

// Strict importer for the original two-table file. Verify the entire archive,
// including series order, prose, titles and source IDs, before writing anything.
export function migrate(raw) {
  const records = [];
  let series, section, count = 0;
  for (const line of raw.split('\n')) {
    if (line === heading) section = archive;
    if (line.startsWith('#### ')) series = line.slice(5);
    const title = /^- ([A-Z]{2}-\d{3}) · (.+?) — (.+)$/.exec(line);
    if (title) {
      const [, id, original, translation] = title;
      records.push({ kind: 'title', id, archive, series, original, translation });
    }
    if (!line.startsWith('|') || table.split('\n').includes(line)) continue;
    const fields = cells(line);
    if (!line.endsWith('|') || fields.length !== 4) throw new Error('Повреждённая строка ' + line);
    const [original, translation, context, notes] = fields;
    records.push(migrateTerm({ id: 'term-' + String(++count).padStart(5, '0'), archive: section,
      original, translation, context: context || undefined, notes: notes || undefined }));
  }
  const result = records.map(row => JSON.stringify(row)).join('\n') + '\n';
  const roundTrip = renderMarkdown(readRecords(result), true);
  const normalize = text => text.slice(text.indexOf(table)).split('\n').map(line =>
    line.startsWith('|') ? JSON.stringify(cells(line)) : line);
  const before = normalize(raw), after = normalize(roundTrip);
  const mismatch = before.findIndex((line, i) => after[i] !== line);
  if (!raw.includes(table) || before.length !== after.length || mismatch !== -1)
    throw new Error('Неполный перенос словаря, проверьте строку таблицы ' + (mismatch + 1));
  return result;
}

function categoryLabel({ category, context }) {
  const label = { spell: 'заклинание', class: 'класс', feat: 'черта' }[category] ?? category;
  return label && !context?.toLowerCase().includes(label) ? label : null;
}

function tableRow(row, legacy) {
  const meta = legacy ? [] : [
    row.system && !row.context?.includes(row.system) && row.system,
    row.editions?.filter(edition => !row.context?.includes(edition)).join(', '),
    row.setting === 'Forgotten Realms' && row.context?.includes('Забытые Королевства') ? null : row.setting,
    categoryLabel(row),
    row.status === 'approved' && row.notes?.includes('Утверждено.') ? null
      : { approved: 'утверждено', draft: 'черновик', review: 'на сверку' }[row.status],
    row.priority != null && 'приоритет ' + row.priority,
    ...Object.entries(row.forms ?? {}).filter(([, form]) => !row.notes?.includes(form))
      .map(([key, form]) => key + ' — ' + form),
    row.variants?.length && 'варианты — ' + row.variants.join(', '),
    row.forbidden?.length && 'не использовать — ' + row.forbidden.join(', '),
  ];
  const notes = [row.notes, ...meta, row.sources?.join(', ')].filter(Boolean).join(' · ');
  return '| ' + [legacy && row.original !== 'Faerûn' ? row.original : spellings(row).join(', '), row.translation, row.context ?? '', notes]
    .map(value => value.replaceAll('|', '\\|')).join(' | ') + ' |';
}

export function renderMarkdown(rows, legacy = false) {
  const lines = ['# Словарь терминов для перевода', '',
    'Сформировано из [translation-glossary.jsonl](translation-glossary.jsonl). Правьте исходный JSONL по [правилам словаря](translation-rules/terminology.md). Для обновления выполните **pnpm translation:glossary export**.',
    '', 'Тематический указатель доступен через **pnpm translation:glossary topics**. Происхождение записи и область её применения могут различаться.', '', table];
  for (const row of rows) if (!row.archive) lines.push(tableRow(row, legacy));
  if (rows.some(row => row.archive)) {
    lines.push('', heading, '',
      '[Задача на перевод](tasks/wizards-forgotten-realms/TASK.md) · [Очередь с датами и ссылками](tasks/wizards-forgotten-realms/queue.json)',
      '', '### Названия статей', '',
      'После сверки с оригиналом замени многоточие русским заголовком публикации. Номера обозначают позиции внутри серии.');
    let series;
    for (const row of rows.filter(row => row.kind === 'title')) {
      if (series !== row.series) {
        series = row.series;
        lines.push('', '#### ' + series, '');
      }
      lines.push('- ' + row.id + ' · ' + row.original + ' — ' + row.translation);
    }
    lines.push('', termHeading, '',
      'Начальная подборка опирается на заголовки и прежние переводы проекта. Сверяй значение по тексту каждого выпуска. Для уже внесённых в основной словарь слов, включая Waterdeep, Silverymoon и Savage Frontier, используй существующие записи. В тегах для Waterdeep принято «Глубоководье».',
      '', table);
    for (const row of rows) if (row.archive && row.kind !== 'title') lines.push(tableRow(row, legacy));
  }
  return lines.join('\n') + '\n';
}

function main([mode, input, output, ...rest]) {
  if (mode === 'migrate' && input && output && !rest.length) {
    writeFileSync(output, migrate(read(input)), { flag: 'wx' });
    return;
  }
  if (mode === 'topics' && !output) {
    const index = topicIndex(readRecords(read(jsonl)));
    if (input && !topics.includes(input) && !index.has(input)) throw new Error('Неизвестная тема или ID');
    const counts = Object.fromEntries(topics.map(t => [t, 0]));
    for (const labels of index.values()) for (const label of labels) counts[label]++;
    console.log(JSON.stringify(!input ? { records: index.size, counts } : index.get(input) ??
      [...index].filter(([, labels]) => labels.includes(input)).map(([id]) => id)));
    return;
  }
  if (!['validate', 'export', 'check', 'conflicts'].includes(mode) || input)
    throw new Error('translation:glossary validate | export | check | conflicts | topics [topic|id] | migrate <old.md> <new.jsonl>');
  const rows = readRecords(read(jsonl));
  const titles = rows.filter(row => row.kind === 'title');
  const groups = new Map();
  for (const row of rows) {
    if (row.kind === 'title') continue;
    for (const name of spellings(row)) {
      const key = name.toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
  }
  const ambiguous = [...groups.values()].filter(group => new Set(group.map(r => r.translation.toLowerCase())).size > 1);
  if (mode === 'conflicts') {
    const repeated = [...groups].filter(([, group]) => group.length > 1);
    console.log(JSON.stringify(repeated.map(([name, group]) => ({
      name, differentTranslations: new Set(group.map(row => row.translation.toLowerCase())).size > 1,
      entries: group.map(({ sources, ...fields }) => fields),
    })), null, 2));
    return;
  }
  if (mode === 'export') writeFileSync(markdown, renderMarkdown(rows));
  if (mode === 'check' && read(markdown) !== renderMarkdown(rows))
    throw new Error('Устарел Markdown. Выполните pnpm translation:glossary export');
  console.log({ terms: rows.length - titles.length, titles: titles.length, ambiguous: ambiguous.length });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
