import { schema } from './translation-glossary.mjs';

export const topics = JSON.parse(schema).properties.topics.items.enum;
const mechanics = new RegExp('^(?:' + [
  '(?:игровой|престижный|базовый) класс|заклинани[ея]|заговор|черта|навык|спасбросок',
  'проверка|класс доспеха|вид урона|урон|игровая механика|псионическая способность',
  'магический предмет|особое качество|особая атака|бонус|штраф|кости хитов|модификатор',
  'действие D&D|параметр D&D|размер D&D|умение класса|класс|подкласс',
  'сокращение (?:названия )?класса|категория черты|прочность и здоровье|бросок',
  'бонусная атака|вид спасброска|игровой параметр|параметры|особенность класса',
  'заклинательная характеристика|название заклинания|псионическая сила|эффект заклинания',
  'время сотворения|дистанция заклинания|цель заклинания|компонент заклинания|школа магии',
  'игровой термин|магическая способность|тип существа|магическое оружие|магический доспех',
  'соматический компонент|вербальный компонент',
].join('|') + ')(?:[ ,.]|$)', 'iu');
const shared = new RegExp('^(?:' + [
  'название журнала|журнал|номер журнала|единица измерения|единица длины|денежная единица',
  'типографская помета|обозначение файла|формат файла|цикл приключений|участник похода',
  'условное обозначение|название файла|единица времени|единица веса|единица расстояния',
  'мера длины|вид снаряжения|категория товара|материал для|тип помещения|название рубрики',
  'вид оружия|вид доспеха|тип местности|часть доспеха|вид транспорта|бытовой предмет',
  'часть оружия',
].join('|') + ')(?:[ ,.]|$)', 'iu');

export function topicIndex(rows) {
  const index = new Map();
  const titles = new Map(rows.filter(r => r.kind === 'title').map(row => [row.id, row]));
  for (const row of rows) {
    if (row.topics) {
      index.set(row.id, row.topics);
      continue;
    }
    const labels = new Set();
    const setting = row.setting?.toLowerCase().replaceAll(' ', '-');
    if (topics.includes(setting)) labels.add(setting);
    if ((row.system && !/^книга/iu.test(row.context)) || ['class', 'spell', 'feat', 'class_feature'].includes(row.category) || mechanics.test(row.context))
      labels.add('rules');
    const commonName = /^(?:human|humans|elf|elves|orc|orcs|halfling|gnome|dwarves|dwarf|dragon|common)$/i.test(row.original)
      && /^(?:народ|существо в логове|язык)$/iu.test(row.context);
    if (commonName || shared.test(row.context) || /^Dragon Magazine(?: |$)/i.test(row.original)) labels.add('general');
    // Provenance is weaker than the meaning. A Greyhawk city or a D&D feat
    // mentioned in a Realms article does not become exclusive to that archive.
    if (!labels.size) {
      const linked = row.sources?.some(ref => titles.get(ref)?.archive === 'wizards-forgotten-realms');
      labels.add(linked || row.archive === 'wizards-forgotten-realms' ? 'forgotten-realms' : 'general');
    }
    index.set(row.id, [...labels]);
  }
  return index;
}

export function sourceTopic(source, requested, path) {
  if (requested && !topics.includes(requested)) throw new Error('Неизвестная тема ' + requested);
  if (requested) return requested;
  const category = path?.split('/')[3];
  if (topics.includes(category)) return category;
  const { hostname, pathname } = new URL(source.canonicalUrl);
  if (/^(?:www\.)?keith-baker\.com$/i.test(hostname) ||
      (/^(?:www\.)?patreon\.com$/i.test(hostname) && pathname.startsWith('/keithbaker/'))) return 'eberron';
  return 'general';
}

export function partition(selection, index, topic, sourceId) {
  const groups = { linked: [], primary: [], fallback: [] };
  for (const row of [...selection.terms, ...selection.titles]) {
    const labels = index.get(row.id);
    const related = sourceId && (row.id === sourceId || row.sources?.includes(sourceId));
    const preferred = labels.some(label => label === topic || label === 'rules' || label === 'general');
    groups[related ? 'linked' : preferred ? 'primary' : 'fallback'].push(row);
  }
  return groups;
}
