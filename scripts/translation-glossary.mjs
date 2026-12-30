import Ajv from 'ajv';
import { TextDecoder } from 'node:util';
import { readFileSync } from 'node:fs';

export const schema = readFileSync(new URL('../translation-glossary.schema.json', import.meta.url), 'utf8');
const ajv = new Ajv({ strict: true, strictRequired: false });
const validate = ajv.compile(JSON.parse(schema));
export const spellings = row => [row.original, ...(row.aliases ?? [])];
export const translations = row => [row.translation, ...(row.variants ?? []), ...Object.values(row.forms ?? {})];

export function readGlossaryFile(path) {
  return new TextDecoder('utf-8', { fatal: true }).decode(readFileSync(path)).replaceAll('\r\n', '\n');
}

export function readRecords(raw) {
  const lines = raw.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (!lines.at(-1)) lines.pop();
  if (!lines.length) throw new Error('translation-glossary.jsonl пуст');
  const ids = new Map();
  const rows = lines.map((line, i) => {
    try {
      const row = JSON.parse(line);
      if (!validate(row)) throw new Error(ajv.errorsText(validate.errors));
      if (ids.has(row.id)) throw new Error('повтор id ' + row.id + ' из строки ' + ids.get(row.id));
      ids.set(row.id, i + 1);
      if (row.aliases?.includes(row.original)) throw new Error('original повторяется в aliases');
      if (row.forbidden?.some(value => translations(row).includes(value)))
        throw new Error('допустимый вариант указан в forbidden');
      return row;
    } catch (error) {
      throw new Error('translation-glossary.jsonl:' + (i + 1) + ' — ' + error.message);
    }
  });
  const titles = new Set(rows.filter(row => row.kind === 'title').map(row => row.id));
  for (const row of rows) {
    if (!row.archive) continue;
    for (const ref of row.sources ?? []) if (!titles.has(ref))
      throw new Error('translation-glossary.jsonl:' + ids.get(row.id) + ' — неизвестная статья ' + ref);
  }
  return rows;
}

export function parseGlossary(raw) {
  return readRecords(raw).filter(row => row.kind !== 'title' && row.status !== 'draft');
}
