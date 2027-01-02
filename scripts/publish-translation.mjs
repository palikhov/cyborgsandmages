import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  articlePath, commitFiles, parseArticle, repositoryRoot, validateArticle,
} from '../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';
import { planPublication } from '../.agents/skills/translate-publish-article/scripts/publish-article.mjs';
import { saveLocal } from './translation-packet.mjs';
import { withTerminology } from './publication-terms.mjs';

export async function publishTranslation(root, manifest, mode) {
  if (!['validate', 'preview', 'apply', 'check'].includes(mode)) throw new Error('Unknown publication mode');
  const path = manifest.article;
  const file = articlePath(root, path);
  const before = readFileSync(file, 'utf8');
  const validateOnly = mode === 'validate';
  const parsed = parseArticle(before);
  const preflight = withTerminology(root, path, parsed, manifest, { ok: true });
  if (!validateOnly && !preflight.ok) return { ...preflight, mode, article: path };
  const plan = validateOnly ? null : await planPublication(root, manifest);
  if (readFileSync(file, 'utf8') !== before) throw new Error('Article changed while planning: ' + path);
  const finalText = plan?.changes.find(change => change.path === path)?.after ?? before;
  const report = plan?.report ?? await validateArticle(root, path, manifest, before);
  let checked = report;
  if (!report.terminology) {
    checked = finalText === before
      ? { ...report, ok: report.ok && preflight.ok, errors: [...(report.errors ?? []), ...preflight.errors],
          warnings: [...report.warnings, ...preflight.warnings], terminology: preflight.terminology }
      : withTerminology(root, path, parseArticle(finalText), manifest, report);
  }
  if (mode === 'check' && plan.changes.length) {
    return { ...checked, mode, ok: false, errors: [...(checked.errors ?? []), 'Publication/registries still need the listed changes'] };
  }
  if (checked.ok && mode === 'apply') commitFiles(root, plan.changes);
  return { ...checked, mode };
}

// Only read-only stages may share an invocation. apply always requires a
// separate explicit command after the editorial and registry checks.
export async function preflight(root, manifest) {
  const checks = {};
  for (const mode of ['validate', 'preview']) {
    checks[mode] = await publishTranslation(root, manifest, mode);
    if (!checks[mode].ok) break;
  }
  const reports = Object.values(checks);
  const folder = saveLocal(root, Object.fromEntries(Object.entries(checks)
    .map(([mode, report]) => [mode + '.json', JSON.stringify(report)])));
  return {
    ok: reports.every(r => r.ok), folder, modes: Object.keys(checks),
    sourceChecked: reports.every(r => r.terminology?.sourceChecked),
    changedFiles: checks.preview?.changedFiles,
    errors: [...new Set(reports.flatMap(r => r.errors ?? []))],
    warnings: [...new Set(reports.flatMap(r => r.warnings ?? []))],
    counts: reports.map(r => {
      const { total, unmatched, review, forbidden } = r.terminology?.coverage?.occurrences ?? {};
      return { mode: r.mode, total, unmatched, review, forbidden };
    }),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [mode, file, root = repositoryRoot] = process.argv.slice(2);
    if (!file) throw new Error('Usage: publish-translation.mjs <validate|preview|preflight|apply|check> <manifest.json|-> [repository-root]');
    const manifest = JSON.parse(readFileSync(file === '-' ? 0 : file, 'utf8').replace(/^\uFEFF/, ''));
    const result = mode === 'preflight' ? await preflight(root, manifest) : await publishTranslation(root, manifest, mode);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  } catch (error) {
    console.error(JSON.stringify({ ok: false, errors: [error.message] }));
    process.exitCode = 1;
  }
}
