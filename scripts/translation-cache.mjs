import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export function digest(...values) {
  const hash = createHash('sha256');
  for (const value of values) hash.update(String(Buffer.byteLength(value)) + ':').update(value);
  return hash.digest('hex');
}

// A single replaceable entry per logical slot. A cache miss or a damaged
// cache is never an error in the source and must not suppress validation.
export function cached(slot, key, compute, root = '.agent-tmp/translation-cache') {
  if (process.env.TRANSLATION_NO_CACHE === '1') return compute();
  const file = join(root, digest(slot) + '.json');
  const tmp = file + '.' + randomUUID();
  try {
    const record = JSON.parse(readFileSync(file, 'utf8'));
    if (record.key === key && record.sum === digest(key, JSON.stringify(record.value))) return record.value;
  } catch { /* recompute */ }
  const value = compute();
  try {
    mkdirSync(root, { recursive: true });
    const sum = digest(key, JSON.stringify(value));
    writeFileSync(tmp, JSON.stringify({ key, sum, value }), { flag: 'wx' });
    renameSync(tmp, file);
  } catch {
    try { unlinkSync(tmp); } catch { /* read-only or unavailable cache */ }
  }
  return value;
}
