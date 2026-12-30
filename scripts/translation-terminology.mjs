import { spellings, translations } from './translation-glossary.mjs';
export { parseGlossary } from './translation-glossary.mjs';
import { keyOf, pairsIn, previousTerms } from './translation-concordance.mjs';
import { decisions, relevantHistory, reviewCache, sourceTypos } from './translation-review.mjs';
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (pattern, flags = 'giu') =>
  new RegExp(`(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}_])`, flags);

function englishSpellings(term) {
  if (/^casting a spell$/i.test(term)) {
    return ['cast', 'casts', 'casting'].flatMap(verb =>
      ['a spell', 'the spell', 'spells', 'the spells'].map(object => verb + ' ' + object));
  }
  return [term, term.replace(/([a-z]+)$/i, (_, word) => {
    if (/dwarf$/i.test(word)) return 'dwarves';
    if (/[^aeiou]y$/i.test(word)) return word.slice(0, -1) + 'ies';
    return word + (/(?:s|x|z|ch|sh)$/i.test(word) ? 'es' : 's');
  })];
}

function englishPattern(term) {
  if (/^[A-Z]{2,}$/.test(term)) return escape(term) + 's?';
  return englishSpellings(term).map(s => escape(s).replace(/['’]/g, "['’]").replace(/\s+/g, '\\s+')).join('|');
}

// A necessary (never sufficient) condition for a match. Preserve entries
// without a usable ASCII key, plus both spellings of irregular plurals.
// /iu folds long s and Kelvin sign to ASCII too.
export function glossaryIndex(entries) {
  const buckets = Object.create(null);
  const fallback = [];
  entries.forEach((entry, i) => {
    const keys = new Set();
    for (const name of spellings(entry)) {
      for (const variant of englishSpellings(name)) {
        const key = variant.match(/[a-zA-Z]{3}/)?.[0].toLowerCase();
        if (!key) { fallback.push(i); return; }
        keys.add(key);
      }
    }
    for (const key of keys) (buckets[key] ??= []).push(i);
  });
  return { buckets, fallback };
}

export function candidates(text, entries, index) {
  const hits = new Set(index.fallback);
  const words = sourceLines(text).join('\n').replace(/ſ/g, 's').replace(/K/g, 'k').toLowerCase();
  const seen = new Set();
  for (let i = 0; i + 3 <= words.length; i++) {
    const key = words.slice(i, i + 3);
    if (seen.has(key)) continue;
    seen.add(key);
    for (const n of index.buckets[key] ?? []) hits.add(n);
  }
  // Verify literal presence before compiling thousands of boundary regexes.
  // Leave non-ASCII spellings to the exact matcher (Unicode case folding).
  const plain = words.replace(/’/g, "'").replace(/\s+/g, ' ');
  return entries.filter((entry, i) => hits.has(i) &&
    spellings(entry).some(name => englishSpellings(name).some(variant => {
      const literal = variant.replace(/’/g, "'").replace(/\s+/g, ' ');
      return /[^\x00-\x7F]/.test(literal) || plain.includes(literal.toLowerCase());
    })));
}

function sourceLines(source) {
  // Keep the original line numbers while ignoring fenced/inline code and destinations.
  let fence = '';
  const visible = source.replace(/<(pre|code|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    code => code.replace(/[^\n\r]/g, ' '));
  return visible.split(/\r?\n/).map(line => {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = '';
      return '';
    }
    if (marker) { fence = marker; return ''; }
    return line.replace(/(`+).*?\1/g, ' ').replace(/\]\([^)]*\)/g, ']')
      .replace(/<\/?(?:td|th|br|p|li|div|h[1-6])\b[^>]*>/gi, ' ')
      .replace(/<img\b[^>]*?\balt="([^"]*)"[^>]*>/gi, ' $1 ').replace(/<\/?[a-z][^>]*>/gi, '')
      .replace(/&(?:rsquo|#8217|#39);/gi, "'").replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&')
      .replace(/https?:\/\/[^\s<>]+/gi, ' ')
      .replace(/\bAC\s*\/\s*DC\b|\bDC\s+Comics\b|\bWashington,?\s+DC\b|\bD&DC\d+\b/gi, ' ');
  });
}

function excerptAt(line, index, length) {
  const start = Math.max(0, index - 75);
  const end = Math.min(line.length, index + length + 75);
  return (start ? '…' : '') + line.slice(start, end).trim() + (end < line.length ? '…' : '');
}

export function selectTerms(sourceText, entries) {
  const lines = sourceLines(sourceText);
  const normalized = lines.map(line => line.replace(/ſ/g, 's').replace(/K/g, 'k')
    .replace(/’/g, "'").replace(/\s+/g,' ').toLowerCase());
  const byWord = new Map(), standalone = new Map();
  for (const [i, line] of lines.entries()) {
    const words = line.replace(/ſ/g, 's').replace(/K/g, 'k').matchAll(/(?<![\p{L}\p{N}_])[A-Za-z]+/gu);
    const seen = new Set();
    for (const m of words) {
      const word = m[0].toLowerCase();
      if (!seen.has(word)) addGroup(byWord, word, i);
      seen.add(word);
      if (!/^[\p{L}_]/u.test(line.slice(m.index + word.length)))
        addGroup(standalone, word, { i, index: m.index, match: line.slice(m.index, m.index + word.length) });
    }
  }
  const selected = [];
  for (const entry of entries) {
    const occurrences = [];
    for (const name of spellings(entry)) {
      if (/^[a-zA-Z]+$/.test(name) && !/^dc$/i.test(name) &&
          !/^[A-Z]{2,}$/.test(name)) {
        const hits = englishSpellings(name).flatMap(word => standalone.get(word.toLowerCase()) ?? []);
        for (const { i, index, match } of hits.sort((a,b) => a.i-b.i || a.index-b.index)) {
          occurrences.push({ line: i+1, column: index+1, match, excerpt: excerptAt(lines[i], index, match.length) });
        }
        continue;
      }
      const literal = englishSpellings(name).map(x => x.replace(/’/g, "'").replace(/\s+/g,' ').toLowerCase());
      const starts = literal.map(x => x.match(/^[a-z]+/)?.[0]);
      const ascii = literal.every(x => !/[^\x00-\x7F]/.test(x));
      let regex;
      const rows = starts.every(Boolean) && !/[ſK]/u.test(name)
        ? [...new Set(starts.flatMap(w => byWord.get(w) ?? []))].sort((a,b) => a-b)
        : lines.keys();
      for (const i of rows) {
        if (ascii && !literal.some(s => normalized[i].includes(s))) continue;
        regex ??= whole(englishPattern(name), /^[A-Z]{2,}$/.test(name) ? 'gu' : 'giu');
        const line = lines[i];
        for (const match of line.matchAll(regex)) {
          const end = match.index + match[0].length;
          const occurrence = { line: i + 1, column: match.index + 1, match: match[0],
            excerpt: excerptAt(line, match.index, match[0].length) };
          if (/^(?:DC|Difficulty Class)$/i.test(name)) {
            const numeric = /^[*_\s]*(?:(?:of|is)\s+|[:=]\s*)?(\d+)(?!\d)/iu.exec(line.slice(end));
            if (numeric) {
              occurrence.dcValue = Number(numeric[1]);
              // Keep the passage around this occurrence when several DCs are on one line.
              const start = line.slice(0, match.index).search(/[^.!?;]*$/);
              const nextStop = line.slice(end + numeric[0].length).search(/[.!?;]/);
              const stop = nextStop < 0 ? line.length : end + numeric[0].length + nextStop + 1;
              occurrence.excerpt = excerptAt(line.slice(start, stop), match.index - start, match[0].length + numeric[0].length);
            }
          }
          occurrences.push(occurrence);
        }
      }
    }
    if (occurrences.length) {
      // A short alias inside a longer spelling of this same entry is one mention.
      // Independent dictionary entries may still overlap.
      occurrences.sort((a,b) => a.line - b.line || a.column - b.column || b.match.length - a.match.length);
      const unique = [];
      for (const hit of occurrences) {
        const prior = unique.at(-1);
        if (prior?.line === hit.line && hit.column + hit.match.length <= prior.column + prior.match.length) continue;
        unique.push(hit);
      }
      selected.push({ ...entry, occurrences: unique });
    }
  }
  return selected.sort((a,b) => (b.priority ?? 0) - (a.priority ?? 0));
}

// Inspect rendered text. Adjacent inline nodes can make up one phrase,
// e.g. «со **КС**» or «искусник (*Artificer*)».
function visibleBlocks(article) {
  const blocks = [];
  const prefixLines = article.prefix.split(/\r?\n/);
  for (const field of ['title', 'description']) {
    if (typeof article.data[field] === 'string') blocks.push({
      value: article.data[field], line: prefixLines.findIndex(line => line.startsWith(field + ':')) + 1, kind: field, italics: [],
    });
  }
  const offset = prefixLines.length - 1;
  for (const node of article.nodes) {
    if (!['paragraph', 'tableCell', 'heading'].includes(node.type)) continue;
    const block = { value: '', line: node.position.start.line + offset, kind: node.type, italics: [] };
    function render(child) {
      if (child.type === 'text') block.value += child.value;
      else if (child.type === 'break') block.value += '\n';
      else if (child.type === 'link' && child.children.length === 1 && child.children[0].value === child.url) block.value += ' ';
      else if (child.type === 'image' || child.type === 'imageReference') {
        block.value += ' ';
        if (child.alt) blocks.push({ value: child.alt, line: child.position.start.line + offset, kind: 'alt', italics: [] });
      } else if (child.children) {
        const start = block.value.length;
        child.children.forEach(render);
        if (child.type === 'emphasis') block.italics.push([start, block.value.length]);
      } else block.value += ' ';
    }
    render(node);
    blocks.push(block);
  }
  // Whitespace masks preserve offsets, including those of italic English glosses.
  for (const block of blocks) {
    block.value = block.value.replace(/https?:\/\/[^\s<>]+/gi, url => ' '.repeat(url.length));
  }
  return blocks;
}

const russianNounEndings = '(?:а|у|е|ом|и|ов|ам|ами|ах)?';
const inventor = 'изобретател(?:ь|я|ю|ем|е|и|ей|ям|ями|ях)|(?:артифисер|артификатор|артефактор)' + russianNounEndings;
function classNamePattern(name) {
  if (/[ьй]$/iu.test(name)) return escape(name.slice(0, -1)) + '(?:' + escape(name.at(-1)) + '|я|ю|ем|е|и|ей|ев|ям|ями|ях)';
  return escape(name) + russianNounEndings;
}
const mechanicalContext = /проверк|спасброс|заклинан|сложност|difficulty class|saving throw|skill check/iu;
const gameSystem = /(?:\b[AO]?D&D\b|Dungeons\s*(?:&|and)\s*Dragons|\bd20\b)/iu;
const dcAdjectives = 'обычная|высокая|низкая|базовая|стандартная|фиксированная|неизменная|открытая|скрытая|обычной|высокой|низкой|базовой|стандартной|фиксированной|неизменной|открытой|скрытой';
const dcAgreement = whole([
  '(?:со|' + dcAdjectives + ')\\s+КС',
  'КС\\s+(?:проверки|спасброска)(?:\\s+[А-ЯЁа-яё()]+){0,4}?\\s+(?:указана|задана|равна|определена)',
  'КС\\s+(?:высвобождения\\s+)?(?:равна|составляла|была|указана|повысилась|снизилась|выросла)',
].join('|'));

// English labels can include the abbreviation and a numeric value. A Russian
// parenthesis such as "(проверка DC 15)" must still be checked.
function isEnglishLabel(block, match) {
  const before = block.value.slice(0, match.index);
  const after = block.value.slice(match.index + match[0].length);
  return /\(\s*(?:[A-Za-z][A-Za-z’' -]*,?\s+)?$/.test(before) &&
    /^(?:[A-Za-z’' \d-]|\([A-Za-z ]+\))*(?:[;,\)])/u.test(after);
}

// Check the Russian construction even when the original or an English gloss is absent.
const imposing = whole('(?:накладыва|налага|налож(?!ниц))[а-яё]*');
const spell = 'заклинани[а-яё]+|заговор(?:а|у|ом|е|ы|ов|ам|ами|ах)?';
const spellNoun = whole(spell, 'iu');
const precedingSpell = whole('(?:' + spell + '),?(?:\\s+(?:котор[а-яё]+|можно|нельзя|был[оаи]?|будет|уже|он[аи]?|вы|не|я|мы|могут|на|себя|нужно|только)){0,5}\\s*$', 'iu');
const otherObject = whole('(?:штраф|помех|ограничени|состояни|эффект|запрет|проклят[иь]|отпечат|плетени|сотворени)[а-яё]*|бонус' +
  russianNounEndings + '|чар(?:ы|ам|ами|ах)?|рук|аур[ыуае]', 'iu');
const glossLabel = /\s*\([A-Za-z][A-Za-z’' -]*\)/gu;

// Reuse the project's inflection handling for spell names without emphasis or a gloss.
const spellIndexes = new WeakMap();
function knownSpellName(name, entries) {
  if (!spellIndexes.has(entries)) {
    const index = new Map();
    for (const entry of entries) {
      if (entry.category !== 'spell' && !/^(?:заклинание|заговор)(?:\s|$)/iu.test(entry.context)) continue;
      for (const parts of translations(entry).map(stems).filter(parts => parts.length)) addGroup(index, parts[0], parts);
    }
    spellIndexes.set(entries, index);
  }
  const words = stems(name.split(/[.,;:!?…()]/u)[0]);
  const names = spellIndexes.get(entries).get(words[0]);
  return names?.some(parts => parts.every((part, i) => part === words[i]));
}

function possibleSpellName(value, end, italics, entries) {
  const tail = value.slice(end, end + 100);
  const lead = /^\s+(?:(?:на|в|со)\s+[а-яё-]+\s+)?/iu.exec(tail)?.[0];
  if (!lead) return false;
  const name = tail.slice(lead.length);
  const italic = italics.find(([start]) => start === end + lead.length);
  const title = italic ? value.slice(...italic) :
    /^«([^»]+)»/u.exec(name)?.[1] ?? /^((?:[а-яё-]+\s+){1,4})\([a-z]/iu.exec(name)?.[1];
  if (!title) return !otherObject.test(name.split(/\s/u)[0]) && knownSpellName(name, entries);
  if (/^(?:метк|меток|шаблон|отрицательные уровни)/iu.test(title)) return false;
  return !otherObject.test(title) || /^сняти[ея] /iu.test(title);
}

export function checkSpellcasting(article, entries, blocks = visibleBlocks(article)) {
  const findings = [];
  for (const { value, line, italics } of blocks) {
    for (const m of value.matchAll(imposing)) {
      const end = m.index + m[0].length;
      const before = value.slice(Math.max(0, m.index - 100), m.index).replace(glossLabel, '');
      const after = value.slice(end, end + 100).replace(glossLabel, '').split(/[.,;:!?…]/u)[0];
      const noun = spellNoun.exec(after);
      // The spell may itself impose a penalty. Do not infer casting from that subject.
      const prior = before.split(/[.;:!?…]/u).at(-1);
      const passive = /^(?:наложен|накладываем|налагаем)|ся$/iu.test(m[0]);
      const reverse = precedingSpell.test(prior) && (passive || !otherObject.test(after));
      const prefix = noun && after.slice(0, noun.index);
      const direct = noun && !otherObject.test(prefix) && prefix.trim().split(/\s+/u).length <= 5;
      const castingTime = /врем(?:я|ени|енем)\s+$/iu.test(before) &&
        /^(?:наложени|накладывани)/iu.test(m[0]) && /^\s*[:—-]?\s*\d+\s*(?:действ|раунд|сегмент|час|минут|секунд)/iu.test(value.slice(end));
      const severity = direct || reverse || castingTime ? 'error' : 'warning';
      if (severity === 'warning' && (/^налагаем/iu.test(m[0]) || !possibleSpellName(value, end, italics, entries))) continue;
      findings.push({ severity, kind: 'spellcasting', term: 'casting a spell', actual: m[0],
        line: line + value.slice(0, m.index).split('\n').length - 1,
        excerpt: excerptAt(value, m.index, m[0].length),
        message: (severity === 'error' ? 'Исправьте «' + m[0] + '».' : 'Проверьте, идёт ли речь о заклинании.') +
          ' По словарю — «сотворять заклинание», «сотворить заклинание», «сотворение заклинания».' });
    }
  }
  return findings;
}

function specialistChecks(article, blocks, entries, sourceText, originalTitle) {
  const byName = name => entries.find(e => e.original.toLowerCase() === name);
  const dc = byName('dc'), difficulty = byName('difficulty class'), artificer = byName('artificer');
  const sources = selectTerms([originalTitle, sourceText].filter(Boolean).join('\n'), [dc, difficulty, artificer].filter(Boolean));
  const sourceHits = name => sources.find(e => e.original.toLowerCase() === name)?.occurrences ?? [];
  const gameEvidence = gameSystem.test([article.data.tags, article.data.title, originalTitle].join(' '));
  const dcSources = [...sourceHits('dc'), ...sourceHits('difficulty class')];
  const artSources = sourceHits('artificer');
  const findings = [];
  function report(severity, block, match, message, source) {
    const line = block.line + block.value.slice(0, match.index).split('\n').length - 1;
    findings.push({ severity, line, excerpt: excerptAt(block.value, match.index, match[0].length), message,
      ...(source ? { source: source.excerpt } : {}) });
  }
  for (const block of blocks) {
    if (!dc) break;
    const text = block.value;
    for (const match of text.matchAll(whole('СЛ|DCs?'))) {
      const before = text.slice(0, match.index), after = text.slice(match.index + match[0].length);
      if (/\bD&$/i.test(before) && /^DC$/i.test(match[0]) && /^\d+\b/.test(after)) continue;
      if (/\bAC\s*\/\s*$|\bWashington,?\s*$|(?:Пугало\s+из|издательств[ао]|комикс(?:ы|ах|ов)|вселенн(?:ая|ой))\s*$/iu.test(before) || /^\s+Comics\b/i.test(after)) continue;
      // Abbreviations in parentheses may legitimately identify the English term.
      if (/^DC/i.test(match[0]) && isEnglishLabel(block, match)) continue;
      if (match[0].toLowerCase() === dc.translation.toLowerCase()) continue;
      const numeric = /^\s*(\d+)/u.exec(after);
      const mechanical = numeric || mechanicalContext.test(text);
      const isCyrillic = /^сл$/iu.test(match[0]);
      if (match[0] === 'сл' && /^\.\s+\p{Ll}/u.test(after)) continue; // «см. сл. главу»
      if (!mechanical && !(isCyrillic && (gameEvidence || dcSources.length))) continue;
      const source = numeric ? dcSources.find(hit => hit.dcValue === Number(numeric[1])) : dcSources[0];
      report(gameEvidence || dcSources.length || (numeric && mechanicalContext.test(text)) ? 'error' : 'warning',
        block, match, `Проверьте «${match[0]}». Словарное сокращение для Difficulty Class — ${dc.translation}.`, source);
    }
    if (dc.translation === 'КС' && difficulty?.translation.toLowerCase().startsWith('класс ')) {
      for (const match of text.matchAll(dcAgreement)) {
        report('error', block, match, `Исправьте согласование с «${difficulty.translation}» (мужской род) или предлог «с КС».`);
      }
    }
  }
  const explicitDC = dcSources.find(hit => /\bDC\s*\d|difficulty class/i.test(hit.excerpt));
  if (dc && explicitDC && blocks.length && !findings.length) {
    const short = whole(escape(dc.translation), 'iu');
    const full = difficulty?.translation;
    const fullPattern = full === 'Класс Сложности' ? /класс[\p{L}]*\s+сложности/iu : full && whole(escape(full), 'iu');
    if (!blocks.some(b => short.test(b.value) || fullPattern?.test(b.value))) {
      report('warning', blocks[0], { index: 0, 0: '' }, `Сверьте передачу Difficulty Class. В переводе не найдено «${dc.translation}».`, explicitDC);
    }
  }
  if (!artificer) return findings;
  const canonical = whole(classNamePattern(artificer.translation));
  const isCanonical = whole(classNamePattern(artificer.translation), 'iu');
  const classSource = artSources.find(h => /\bartificer(?:'s|’s)?\s+(?:sub)?class(?:es)?\b|\b(?:sub)?class(?:es)?\s+(?:of\s+)?(?:the\s+)?artificer\b/iu.test(h.excerpt));
  const classTitle = gameEvidence && /\bartificers?\b/i.test(originalTitle);
  let firstMention;
  let classCandidates = 0;
  for (const block of blocks) {
    for (const match of block.value.matchAll(whole(inventor))) {
      if (isCanonical.test(match[0])) continue;
      if (!artSources.length && !/класс|инфузи|уровн|заклинани[яй]\s+изобретател|архетип/iu.test(block.value)) continue;
      const before = block.value.slice(0, match.index);
      const isClassName = /(?:класс[а-яё]*|заклинани[яй]|уровн[а-яё]*)\s*$/iu.test(before);
      classCandidates++;
      report(isClassName && (classSource || classTitle) ? 'error' : 'warning', block, match,
        `Сверьте «${match[0]}». Для класса Artificer словарь задаёт «${artificer.translation}».`, classSource ?? artSources[0]);
    }
    for (const match of block.value.matchAll(whole('artificers?'))) {
      if (isEnglishLabel(block, match)) continue;
      classCandidates++;
      report('warning', block, match, `Проверьте английское «${match[0]}». Название класса в переводе — «${artificer.translation}».`, artSources[0]);
    }
    if (!firstMention && ['paragraph', 'tableCell'].includes(block.kind)) {
      const match = [...block.value.matchAll(canonical)][0];
      if (match) firstMention = { block, match };
    }
  }
  if (blocks.length && artSources.length && !classCandidates && !blocks.some(b => isCanonical.test(b.value))) {
    report('warning', blocks[0], { index: 0, 0: '' }, `В оригинале встречается Artificer. Проверьте передачу названия класса «${artificer.translation}».`, artSources[0]);
  }
  if (firstMention && (artSources.length || gameEvidence || blocks.some(b => /класс/iu.test(b.value) && isCanonical.test(b.value)))) {
    const { block, match } = firstMention;
    const end = match.index + match[0].length;
    const gloss = /^(?:[-‑][\p{L}]+)?\s*\(\s*(artificers?)\s*\)/iu.exec(block.value.slice(end));
    if (!gloss) {
      report('error', block, match, `У первого упоминания класса укажите англоязычное название (*Artificer*).`, artSources[0]);
    } else {
      const start = end + gloss[0].toLowerCase().indexOf(gloss[1].toLowerCase());
      if (!block.italics.some(([a, b]) => a <= start && b >= start + gloss[1].length))
        report('warning', block, match, 'Выделите Artificer курсивом в скобках при первом упоминании.', artSources[0]);
    }
  }
  return findings.sort((a, b) => a.line - b.line);
}

// Russian inflection is evidence for a possible match, not proof of the intended sense.
function stems(text) {
  const tokens = keyOf(text).replace(/ё/g, 'е').match(/[\p{L}\d]+/gu) ?? [];
  return tokens.map(token => {
    if (!/^[а-я]+$/u.test(token)) return token;
    // Preserve the lexical stem of -я nouns, soft-stem neuters and short
    // nouns before trying adjective endings («струю», «Подземьем», «ядом»).
    if (/^(?:стру|стат|лад|земл|петл|недел|дол|бур|башн|песн|брон|семь)(?:я|ю|и|е|ей|ёй|ям|ями|ях)$/u.test(token))
      return token.replace(/(?:ями|ям|ях|ей|[яюие])$/u, '');
    if (/ье(?:м)?$|ья(?:ми|м|х)?$|ью$/u.test(token) && token.length > 4)
      return token.replace(/ь(?:ем?|я(?:ми|м|х)?|ю)$/u, '');
    if (/^яд(?:а|у|ом|е|ы|ов|ами|ах|ам)?$/u.test(token)) return 'яд';
    if (/^грейхок(?:а|у|ом|е)?$/u.test(token)) return 'грейхок';
    if (/^(?:[а-я]{3,})(?:ами|ями|ого|ому|ыми|ими)$/u.test(token))
      return token.slice(0,-3);
    if (/^фе(?:я|и|й|е|ю|ям|ях|ями|ей)$/u.test(token)) return 'фея';
    if (/^плам(?:я|ен[ием]*)$/u.test(token)) return 'пламя';
    if (/^люд(?:и|ей|ьми|ях|ям)$/u.test(token)) return 'человек';
    if (token.length < 4) return token;
    if (/(?:монах|страх|отдых|дух)$/u.test(token)) return token;
    if (/ией$/u.test(token)) return token.slice(0, -3);
    if (/ей$/u.test(token) && !/(?:тел|ст|н|рь|ар|т|ж|в|з|ч|л)ей$/u.test(token)) return token.slice(0, -1);
    if (!/(?:к|г|ч|щ|ш|ж)и[ей]$/u.test(token)) {
      const noun = token.replace(/(?:иям|ием|иями|иях|и[еяийю]|ь[ея])$/u, '');
      if (noun.length >= 3 && noun !== token) return noun;
    }
    const noun = token.replace(/^(.{3,}[бвгджзклмнпрстфхцчшщ])ок$/u, '$1к').replace(/([а-я])ень$/u, '$1н');
    const root = noun.replace(/(?:ями|ами|ого|его|ему|ому|ыми|ими|ая|яя|ое|ее|ие|ые|ый|ий|ой|ую|юю|ых|их|ым|им|ем|ом|ов|ев|ей|ам|ям|ах|ях|ью|[аеиоуыьяюй])$/u, '');
    return root.length < 3 ? token : root;
  });
}

function contains(tokens, forms) {
  return forms.some(parts => parts.every(part => tokens.has(part)));
}

// Words belonging to a compound term should occur together. Allow word order
// changes and short intervening modifiers, but don't join distant passages.
function phraseIndex(blocks) {
  const positions = new Map();
  for (const block of blocks) {
    const tokens = stems(block.value);
    tokens.forEach((token, index) => addGroup(positions, token, { tokens, index }));
  }
  return forms => forms.some(parts => (positions.get(parts[0]) ?? []).some(({ tokens, index }) => {
    if (parts.length === 1) return true;
    const window = tokens.slice(Math.max(0, index - parts.length - 1), index + parts.length + 2);
    return parts.every(part => window.includes(part));
  }));
}

// Count real source positions only. English labels appended from MDX for pair
// checks aren't occurrences. A position with several senses counts just once.
function occurrenceCoverage(selected, sourceLength, blocks, diagnostics) {
  const positions = new Map();
  for (const row of selected) {
    for (const { line, column, match } of row.occurrences) {
      if (line > sourceLength) continue;
      const key = [line, column, match.length].join(':');
      if (!positions.has(key)) positions.set(key, { line, column, match, rows: [] });
      positions.get(key).rows.push(row);
    }
  }
  const grouped = new Map();
  for (const hit of positions.values()) addGroup(grouped, hit.rows.map(row => row.id).join(','), hit);
  const result = { total: positions.size, candidates: 0, unmatched: 0, review: 0, forbidden: 0, groups: [] };
  if (!positions.size) return result;

  // Index the visible target once. Repeated uses of one term, including its
  // aliases and inflections, must not all be credited to one Russian word.
  const target = new Map();
  for (const block of blocks) {
    const text = block.value.replace(/\(\s*[A-Za-z][A-Za-z'’ ,.-]*\)/gu, part => ' '.repeat(part.length));
    const tokens = stems(text);
    let index = 0;
    for (const match of text.matchAll(/[\p{L}\d]+/gu)) {
      addGroup(target, tokens[index], { block, tokens, index, offset: match.index });
      index++;
    }
  }
  const used = new Map(), checkedForbidden = new Set();
  for (const hits of grouped.values()) {
    const { rows, match } = hits[0];
    const ids = rows.map(row => row.id);
    const review = rows.length > 1 || rows.some(row => row.status === 'review');
    const spots = new Set(), lines = [];
    for (const row of rows) {
      for (const value of translations(row)) {
        const parts = stems(value);
        for (const spot of target.get(parts[0]) ?? []) {
          if (parts.every((part, i) => spot.tokens[spot.index + i] === part)) spots.add(spot);
        }
      }
      if (checkedForbidden.has(row.id)) continue;
      checkedForbidden.add(row.id);
      for (const bad of row.forbidden ?? []) {
        const pattern = whole(escape(bad).replace(/\s+/g, '\\s+'));
        for (const block of blocks) for (const found of block.value.matchAll(pattern)) {
          diagnostics.push({ kind: 'forbidden', severity: 'warning', term: match, id: row.id,
            line: block.line + block.value.slice(0, found.index).split('\n').length - 1,
            actual: found[0], expected: [row.translation], context: row.context,
            excerpt: excerptAt(block.value, found.index, found[0].length),
            message: 'Сверьте нежелательный вариант «' + found[0] + '» для ' + row.original +
              ' с записью ' + row.id + ' («' + row.translation + '»).' });
          result.forbidden++;
        }
      }
    }
    for (const spot of spots) {
      if (lines.length === hits.length) break;
      const taken = used.get(spot) ?? new Set();
      if (ids.some(id => taken.has(id))) continue;
      for (const id of ids) taken.add(id);
      used.set(spot, taken);
      lines.push(spot.block.line + spot.block.value.slice(0, spot.offset).split('\n').length - 1);
    }
    result.candidates += lines.length;
    result.unmatched += hits.length - lines.length;
    if (review || hits.length > lines.length) {
      result.review += hits.length;
      result.groups.push({ ids, term: match, ambiguous: review,
        source: hits.map(({ line, column }) => [line, column]), articleLines: lines,
        shortfall: hits.length - lines.length });
    }
  }
  return result;
}

export function historyMatches(text, corpus, path, date) {
  const previous = previousTerms(corpus, text, path, date);
  const grouped = new Map();
  for (const entry of previous) {
    const key = keyOf(entry.original);
    if (!grouped.has(key)) grouped.set(key, { original: entry.original, examples: [] });
    grouped.get(key).examples.push(entry);
  }
  const rows = [...grouped.values()];
  return selectTerms(text, candidates(text, rows, glossaryIndex(rows)));
}

function addGroup(groups, key, item) {
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(item);
}

function nearName(a, b) {
  // Also catch a variant alongside a correct mention, e.g. two different initials.
  if (a === b || Math.min(a.length, b.length) < 6 || Math.abs(a.length - b.length) > 1) return false;
  let start = 0, end = 0;
  while (a[start] === b[start]) start++;
  while (a.at(-1 - end) === b.at(-1 - end)) end++;
  return start + end >= Math.max(a.length, b.length) - (start === 0 ? 2 : 1);
}

export function checkTerms(article, entries, options = {}) {
  const { sourceText = '', originalTitle = '', corpus = [], path, coverage = {} } = options;
  const blocks = visibleBlocks(article);
  const pairs = new Map(), names = [];
  for (const block of blocks) {
    for (const pair of pairsIn(block.value)) addGroup(pairs, keyOf(pair.original), { ...pair, block });
    for (const match of block.value.matchAll(/(?<!\p{L})[А-ЯЁ][а-яё]{5,}(?!\p{L})/gu)) {
      names.push({ block, index: match.index, translation: match[0], stem: stems(match[0])[0] });
    }
  }
  const source = [originalTitle, sourceText].filter(Boolean).join('\n\n');
  const sourceLength = source ? source.split('\n').length : 0;
  const text = [source, ...[...pairs.values()].map(list => list[0].original)].join('\n');
  const lines = sourceLines(source);
  const typos = sourceTypos(lines, entries);
  const relevant = relevantHistory(corpus, text, path, article.data.date);
  const ids = reviewDependencies(entries, text, typos);
  const run = () => {
    const diagnostics = specialistChecks(article, blocks, entries, sourceText, originalTitle);
    const selected = selectTerms(text, ids.map(i => entries[i]));
    const history = historyMatches(text, relevant, path, article.data.date);
    const local = {};
    compareTerms({ blocks, pairs, names, selected, history, sourceLength, entries,
      diagnostics, coverage: local, lines, typos });
    return { diagnostics, coverage: local };
  };
  let hit = true;
  const result = options.cacheRoot && path && options.raw !== undefined
    ? reviewCache(options.cacheRoot, path, JSON.stringify([options.raw, sourceText, originalTitle]),
      entries, ids, relevant, () => { hit = false; return run(); }, options.slot)
    : run();
  if (options.metrics) options.metrics.cached = Boolean(options.cacheRoot && path && options.raw !== undefined && hit);
  Object.assign(coverage, result.coverage, { glossaryEntries: entries.length });
  // Russian spell names may depend on dictionary rows absent from the English source cache key.
  return [...result.diagnostics, ...checkSpellcasting(article, entries, blocks)];
}

function compareTerms({ blocks, pairs, names, selected, history, sourceLength, entries,
  diagnostics, coverage, lines, typos }) {
  const hasPhrase = phraseIndex(blocks);
  const groups = new Map();
  // Group by the actual spelling encountered, including plural forms and aliases.
  for (const row of selected) {
    for (const key of new Set(row.occurrences.map(hit => keyOf(hit.match)))) addGroup(groups, key, row);
  }
  const previous = new Map(), firstHit = new Map();
  for (const { occurrences, examples } of history) {
    for (const hit of occurrences) {
      const key = keyOf(hit.match);
      if (!previous.has(key)) {
        previous.set(key, examples);
        firstHit.set(key, hit);
      }
    }
  }
  Object.assign(coverage, { glossaryEntries: entries.length, selected: selected.length,
    historicalTerms: history.length, paired: pairs.size, matched: 0, review: [] });
  const reported = new Set();
  for (const key of new Set([...groups.keys(), ...previous.keys()])) {
    const dictionary = groups.get(key) ?? [], examples = previous.get(key) ?? [];
    // Preserve the stricter numeric, agreement and first-mention checks above.
    if (dictionary.some(row => /^(?:dc|difficulty class|artificer)$/i.test(row.original))) continue;
    const values = dictionary.length ? dictionary : examples;
    const hit = dictionary[0]?.occurrences.find(hit => keyOf(hit.match) === key) ?? firstHit.get(key);
    const term = hit.match;
    const sourceHit = hit.line <= sourceLength ? hit : undefined;
    const expected = [...new Set(values.flatMap(entry => [entry.translation, ...(entry.variants ?? [])]))];
    const forms = values.flatMap(translations).map(stems).filter(parts => parts.length);
    for (const entry of dictionary) {
      for (const note of entry.notes?.matchAll(/(?:^|[ ,«])([А-ЯЁ]{2,6})(?=[ ,».]|$)/gu) ?? []) forms.push(stems(note[1]));
    }
    if (!forms.length) continue;
    const evidence = examples[0];
    const context = dictionary.map(d => d.context).filter(Boolean).join(' / ');
    const found = hasPhrase(forms);
    if (found) coverage.matched++;
    const label = dictionary.length ? 'По словарю' : 'В прежних переводах';
    const reference = evidence ? ' Пример — ' + evidence.reference + ':' + evidence.line + ' («' + evidence.translation + '»).' : '';
    const warn = (kind, spot, note) => {
      const block = spot?.block;
      const index = spot?.index ?? 0;
      const line = block ? block.line + block.value.slice(0, index).split('\n').length - 1 : blocks[0]?.line ?? 1;
      const id = [key, line, index].join(':');
      if (reported.has(id)) return;
      reported.add(id);
      diagnostics.push({ severity: 'warning', kind, term, expected, line, actual: spot?.translation,
        message: note + ' ' + label + ' для «' + term + '» — «' + expected.slice(0, 4).join('», «') + '».' + reference,
        ...(block && { excerpt: excerptAt(block.value, index, spot.translation.length) }),
        ...(sourceHit && { source: sourceHit.excerpt }), ...(context && { context }),
        ...(evidence && { reference: evidence.reference, referenceLine: evidence.line }) });
    };
    const explicit = pairs.get(key) ?? [];
    for (const pair of explicit) {
      const wordsHere = new Set(stems(pair.translation));
      if (contains(wordsHere, forms)) continue;
      // A multiword gloss can have a different number of words in Russian.
      const left = pair.block.value.slice(Math.max(0, pair.index - 60), pair.index).split(/[.!?(),]/).at(-1);
      const near = stems(left + ' ' + pair.translation);
      if (forms.some(parts => parts.length > 1 && parts.every(part => near.slice(-parts.length - 1).includes(part)))) continue;
      if (!dictionary.length && !examples.some(e => e.count > 1) && !/^[А-ЯЁ]/u.test(pair.translation)) {
        coverage.review.push({ term, expected, context, reference: evidence.reference, line: evidence.line,
          actual: pair.translation, articleLine: pair.block.line });
        continue;
      }
      warn('pair', pair, 'Сверьте «' + pair.translation + '».');
    }
    const possibleNames = values.filter(v => /^[А-ЯЁ][а-яё]{5,}$/u.test(v.translation) &&
      /^[A-Z][a-z]/.test(v.original) && /^[A-Z]/.test(term)).map(v => stems(v.translation)[0]);
    let variant = false;
    if (possibleNames.length) {
      for (const name of names) {
        if (!possibleNames.some(stem => nearName(stem, name.stem)) || forms.some(parts => parts.length === 1 && parts[0] === name.stem)) continue;
        warn('spelling', name, 'Проверьте написание «' + name.translation + '».');
        variant = true;
      }
    }
    if (found || explicit.length || variant) continue;
    // Terms tied to a particular sense (e.g. a place or spell named after a
    // common noun) need contextual review. Preserve them even without a gloss.
    const priorName = !dictionary.length && /^[A-Z][a-z]+(?: (?:of |the )*[A-Z][a-z]+)+$/.test(term) &&
      examples.some(e => /^[А-ЯЁ][а-яё]+ [А-ЯЁ]/u.test(e.translation));
    const highlighted = sourceHit && /(?:\*|_|\[)[A-Za-z][^*_\]\n]{0,60}(?:\*|_|\])/.test(sourceHit.excerpt) &&
      ['*', '_', '['].some(mark => keyOf(sourceHit.excerpt).includes(mark + key));
    if (priorName || dictionary.some(entry => !entry.context || highlighted || /^(?:игровой )?класс(?: D&D)?$/i.test(entry.context)) ||
        (possibleNames.length && (!dictionary.length ? evidence.count >= 2 : /имя|персонаж|сеттинг|материк/iu.test(context)))) {
      warn('missing', null, 'Не найден ожидаемый вариант.');
    } else {
      coverage.review.push({ term, expected, context, sourceLine: sourceHit?.line,
        ...(evidence && { reference: evidence.reference, line: evidence.line }) });
    }
  }
  coverage.occurrences = occurrenceCoverage(selected, sourceLength, blocks, diagnostics);
  reviewDecisions({ lines, blocks, diagnostics, coverage, typos, entries });
  diagnostics.sort((a, b) => a.line - b.line);
}

const dependencyIndexes = new WeakMap();
function reviewDependencies(entries, text, typos) {
  if (!dependencyIndexes.has(entries)) {
    const words = new Map(), fixed = new Set(), ids = new Map();
    for (const [i, row] of entries.entries()) {
      ids.set(row, i);
      if (/^(dc|difficulty class|artificer)$/i.test(row.original)) fixed.add(i);
      for (const alias of spellings(row)) {
        for (const variant of englishSpellings(alias)) {
          const first = /^[A-Za-z]+/.exec(variant)?.[0];
          if (!first || /[ſK]/u.test(variant)) fixed.add(i);
          else addGroup(words, first.toLowerCase(), i);
        }
      }
    }
    dependencyIndexes.set(entries, { words, fixed, ids });
  }
  const { words, fixed, ids } = dependencyIndexes.get(entries);
  const hits = new Set(fixed);
  for (const key of new Set(sourceLines(text).join(' ').replace(/ſ/g,'s').replace(/K/g,'k').toLowerCase().match(/[a-z]+/g)))
    for (const i of words.get(key) ?? []) hits.add(i);
  for (const hit of typos) for (const row of hit.candidates) hits.add(ids.get(row));
  // Decisions may also consult the exact canonical term even if only a typo occurred.
  for (const rule of decisions) for (const i of words.get(keyOf(rule.term).split(' ')[0]) ?? []) hits.add(i);
  return [...hits].sort((a,b) => a-b);
}

function reviewDecisions({ lines, blocks, diagnostics, coverage, typos, entries }) {
  coverage.decisions = [];
  const source = lines.join('\n');
  const add = (term, spot, actual, expected, reason, evidence, hit, context) => {
    const line = spot.block.line + spot.block.value.slice(0, spot.index).split('\n').length - 1;
    const prior = diagnostics.find(d => d.line === line && keyOf(d.term ?? '') === keyOf(term) && d.actual === actual);
    if (prior) return;
    diagnostics.push({ severity: 'warning', kind: 'variant', line, term, actual, expected: [expected], context,
      excerpt: excerptAt(spot.block.value, spot.index, actual.length), source: hit,
      reference: evidence, message: reason + ' «' + actual + '». Проверьте вариант «' + expected + '» для ' + term + '.' });
  };
  for (const rule of decisions) {
    const { term, context, evidence } = rule;
    const alias = rule.typos?.find(x => whole(escape(x), 'iu').test(source));
    const pattern = whole(escape(alias ?? rule.source ?? term), 'iu');
    const i = lines.findIndex(line => pattern.test(line));
    if (rule.source && i < 0) continue;
    const hit = i < 0 ? undefined : excerptAt(lines[i], lines[i].search(pattern), (alias ?? term).length);
    if (rule.accept) {
      // Never suppress errors or another occurrence of the same term in a different sense.
      const valid = blocks.filter(b => b.value.includes(rule.accept) && (!rule.section ||
        blocks.findLast(h => h.kind === 'heading' && h.line < b.line)?.value === rule.section));
      if (!valid.length) continue;
      const allScoped = rule.source && !whole(escape(term),'iu').test(source.replaceAll(whole(escape(rule.source)), ' '));
      for (let j = diagnostics.length - 1; j >= 0; j--) {
        const d = diagnostics[j];
        if (d.severity !== 'warning' || keyOf(d.term ?? '') !== keyOf(term)) continue;
        if ((d.kind === 'missing' && allScoped) ||
            (d.kind === 'pair' && d.actual === rule.accept && valid.some(b => b.line === d.line))) {
          coverage.decisions.push({ term, context, evidence, line: d.kind === 'missing' ? valid[0].line : d.line, finding: d });
          diagnostics.splice(j, 1);
        }
      }
      continue;
    }
    if (!rule.reject?.length && !alias) continue;
    const dictionary = entries.filter(row => spellings(row).some(name => keyOf(name) === keyOf(term)));
    if (dictionary.length && !dictionary.some(row => keyOf(row.translation) === keyOf(rule.expected))) continue;
    if (alias) coverage.review.push({ term: alias, candidate: term, sourceLine: i+1, expected: [rule.expected],
      kind: 'source-typo', context, reference: evidence });
    for (const bad of rule.reject ?? []) {
      const parts = stems(bad);
      for (const block of blocks) {
        if (!keyOf(block.value).replace(/ё/g,'е').includes(parts[0])) continue;
        const words = [...block.value.matchAll(/[а-яё]+/giu)];
        for (let j=0; j<=words.length-parts.length; j++) {
          if (!parts.every((part,k) => stems(words[j+k][0])[0] === part)) continue;
          const index = words[j].index, end = words[j+parts.length-1];
          const actual = block.value.slice(index, end.index + end[0].length);
          if (/[^\p{L}\s-]/u.test(actual)) continue;
          add(term, { block, index }, actual, rule.expected, alias ? 'В оригинале возможно ошибочное ' + alias + ', в переводе' :
            'Встречался другой перевод', evidence, hit, context);
        }
      }
    }
  }
  for (const { match, candidates, line, column } of typos) {
    if (decisions.some(d => d.typos?.some(x => keyOf(x) === keyOf(match)))) continue;
    for (const row of candidates) {
      const stem = stems(row.translation)[0];
      const spot = blocks.find(b => whole(escape(stem) + '[а-яё]*', 'iu').test(b.value));
      if (!spot) continue;
      coverage.review.push({ kind: 'source-typo', term: match, candidate: row.original,
        expected: [row.translation], context: row.context, sourceLine: line, articleLine: spot.line,
        source: excerptAt(lines[line-1], column, match.length) });
    }
  }
}
