// The glossary owns the translations. The two editorial checks below only describe
// how to recognize the pilot terms and common errors in their Russian context.
const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const whole = (pattern, flags = 'giu') =>
  new RegExp(`(?<![\\p{L}\\p{N}_])(?:${pattern})(?![\\p{L}_])`, flags);

export function parseGlossary(markdown) {
  const entries = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const [original, translation, context = '', notes = ''] = line.trim()
      .split(/(?<!\\)\|/).slice(1, -1).map(cell => cell.trim().replace(/\\\|/g, '|'));
    if (!original || !translation || original === 'Оригинал' || /^[:-]+$/.test(original)) continue;
    entries.push({ original, translation, context, notes });
  }
  return entries;
}

function englishSpellings(term) {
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
  entries.forEach(({ original }, i) => {
    const keys = new Set();
    for (const name of original.split(/\s*[,;/]\s*/).filter(Boolean)) {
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
  return entries.filter(({ original }, i) => hits.has(i) &&
    original.split(/\s*[,;/]\s*/).some(name => englishSpellings(name).some(variant => {
      const literal = variant.replace(/’/g, "'").replace(/\s+/g, ' ');
      return /[^\x00-\x7F]/.test(literal) || plain.includes(literal.toLowerCase());
    })));
}

function sourceLines(source) {
  // Keep the original line numbers while ignoring fenced/inline code and destinations.
  let fence = '';
  return source.split(/\r?\n/).map(line => {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.[0] === fence[0] && marker.length >= fence.length) fence = '';
      return '';
    }
    if (marker) { fence = marker; return ''; }
    return line.replace(/(`+).*?\1/g, ' ').replace(/\]\([^)]*\)/g, ']').replace(/https?:\/\/[^\s<>]+/gi, ' ')
      .replace(/\bAC\s*\/\s*DC\b|\bDC\s+Comics\b|\bWashington,?\s+DC\b/gi, ' ');
  });
}

function excerptAt(line, index, length) {
  const start = Math.max(0, index - 75);
  const end = Math.min(line.length, index + length + 75);
  return (start ? '…' : '') + line.slice(start, end).trim() + (end < line.length ? '…' : '');
}

export function selectTerms(sourceText, entries) {
  const lines = sourceLines(sourceText);
  const selected = [];
  for (const entry of entries) {
    const occurrences = [];
    for (const name of entry.original.split(/\s*[,;/]\s*/).filter(Boolean)) {
      const regex = whole(englishPattern(name), /^[A-Z]{2,}$/.test(name) ? 'gu' : 'giu');
      for (const [i, line] of lines.entries()) {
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
    if (occurrences.length) selected.push({ ...entry, occurrences });
  }
  return selected;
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
  'КС\\s+(?:равна|составляла|была|указана|повысилась|снизилась)',
].join('|'));

export function checkTerms(article, entries, { sourceText = '', originalTitle = '' } = {}) {
  const blocks = visibleBlocks(article);
  const supported = entries.filter(e => ['dc', 'difficulty class', 'artificer'].includes(e.original.toLowerCase()));
  const byName = name => supported.find(e => e.original.toLowerCase() === name);
  const sources = selectTerms([originalTitle, sourceText].filter(Boolean).join('\n'), supported);
  const sourceHits = name => sources.find(e => e.original.toLowerCase() === name)?.occurrences ?? [];
  const dc = byName('dc'), difficulty = byName('difficulty class'), artificer = byName('artificer');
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
      if (/\bAC\s*\/\s*$|\bWashington,?\s*$|(?:Пугало\s+из|издательств[ао]|комикс(?:ы|ах|ов)|вселенн(?:ая|ой))\s*$/iu.test(before) || /^\s+Comics\b/i.test(after)) continue;
      // Abbreviations in parentheses may legitimately identify the English term.
      if (/^DC/i.test(match[0]) && /\(\s*$/.test(before) && /^\s*\)/.test(after)) continue;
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
      const before = block.value.slice(0, match.index);
      if (/\(\s*$/.test(before) && /^\s*\)/.test(block.value.slice(match.index + match[0].length))) continue;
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
