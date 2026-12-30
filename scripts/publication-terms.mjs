import { readGlossaryFile } from './translation-glossary.mjs';
import { safePath } from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { readSourceSnapshot } from './audit-translation-terms.mjs';
import { checkTerms, parseGlossary } from './translation-terminology.mjs';
import { loadConcordance } from './translation-concordance.mjs';

// Old publication manifests can still be checked offline after their source cache expires.
export function publicationTerms(root, article, manifest) {
  const glossary = parseGlossary(readGlossaryFile(safePath(root, 'translation-glossary.jsonl')));
  const snapshot = manifest.sourceSnapshot
    ? readSourceSnapshot(manifest.sourceSnapshot, manifest.canonicalUrl ?? article.original?.url, manifest.verifiedAliases)
    : undefined;
  const coverage = {};
  const diagnostics = checkTerms(article, glossary, {
    coverage, path: manifest.article, corpus: loadConcordance(root), cacheRoot: root, raw: article.text,
    originalTitle: snapshot?.title ?? manifest.originalTitle ?? '',
    sourceText: snapshot?.text ?? '',
  });
  return { sourceChecked: Boolean(snapshot), coverage, diagnostics };
}

export function formatFinding(path, finding) {
  const source = finding.source ? ' | Оригинал: ' + finding.source : '';
  return path + ':' + finding.line + ' — ' + finding.message + source;
}

export function withTerminology(root, path, article, manifest, report) {
  const terminology = publicationTerms(root, article, manifest);
  const errors = [...(report.errors ?? [])];
  const warnings = [...(report.warnings ?? [])];
  for (const finding of terminology.diagnostics) {
    (finding.severity === 'error' ? errors : warnings).push(formatFinding(path, finding));
  }
  return { ...report, ok: report.ok && !errors.length, errors, warnings, terminology };
}
