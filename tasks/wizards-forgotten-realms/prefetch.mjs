// Run from the repository root: node tasks/wizards-forgotten-realms/prefetch.mjs [RL-018] [12] [--offline]
// Manifests are candidates for human verification, never publication decisions.
import { createHash, randomUUID } from 'node:crypto';
import { isUtf8 } from 'node:buffer';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { basename, sep } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import sharp from 'sharp';
import { cachedFetch } from '../../.agents/skills/translate-publish-article/scripts/source-cache.mjs';

const root = 'tasks/wizards-forgotten-realms';
const originals = 'originals/wizards-forgotten-realms';
const cache = '.agent-tmp/wizards-fr-job/ahead';
const json = file => JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const { items } = json(root + '/queue.json');
const index = json(originals + '/index.json');
const progress = json(root + '/progress.json');
const argv = process.argv.slice(2);
const offline = argv.includes('--offline');
const args = argv.filter(a => a !== '--offline');
const start = args[0]?.includes('-') ? args.shift() : null;
const count = Number(args.shift() ?? 12);
const pos = start ? items.findIndex(i => i.id === start) : 0;
if (pos < 0 || args.length || !Number.isInteger(count) || count < 1 || count > items.length)
  throw Error('Expected [first ID] [count up to queue length] [--offline]');
const window = items.slice(pos).filter(i => start || !progress[i.id] || progress[i.id].state === 'pending').slice(0, count);
mkdirSync(cache, { recursive: true });

function save(path, data) {
  const bytes = JSON.stringify(data, null, 2) + '\n';
  if (existsSync(path) && readFileSync(path, 'utf8') === bytes) return;
  const temp = path + '.' + randomUUID() + '.tmp';
  writeFileSync(temp, bytes, { flag: 'wx' });
  renameSync(temp, path);
}
function verified(file, dir, expected) {
  if (!realpathSync(file).startsWith(realpathSync(dir) + sep)) throw Error('Unexpected path: ' + file);
  const bytes = readFileSync(file);
  if (expected && expected !== sha(bytes)) throw Error('SHA-256 mismatch: ' + file);
  return bytes;
}
function blob(bytes, suffix) {
  const hash = sha(bytes), file = cache + '/' + hash + '.' + suffix;
  if (!existsSync(file)) writeFileSync(file, bytes, { flag: 'wx' });
  verified(file, cache, hash);
  return file;
}

// Deduplicate exact URLs across issues, including verified images from earlier recoveries.
const known = new Map(), pending = new Map();
function assetKey(url) {
  const u = new URL(url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+(?:im_|id_)?\//, ''));
  if (!['www.wizards.com','archive.wizards.com','wizards.com'].includes(u.hostname) || u.port || u.search) return null;
  // Two case variants in the surviving Wizards captures.
  return u.pathname.replace('/dnd/images/Dragon_72dpi.gif', '/dnd/images/dragon_72dpi.gif')
    .replace('/ForgottenRealms/images/author_schend_1.jpg','/forgottenrealms/images/author_schend_1.jpg');
}
for (const dir of [root + '/results', cache]) {
  for (const entry of readdirSync(dir)) {
    if (!/^[A-Z]{2}-\d{3}(?:\.json)?$/.test(entry)) continue;
    const restored = dir === cache ? dir + '/' + entry : dir + '/' + entry + '/restored-images.json';
    if (!existsSync(restored)) continue;
    const obj = json(restored);
    for (const m of Array.isArray(obj) ? obj : [...(obj.images ?? []), ...(obj.linkedImages ?? [])]) {
      if (!m.sha256 || !(m.path || m.file)) continue;
      const key = assetKey(m.sourceUrl ?? m.url);
      if (key) known.set(key, { file: m.path ?? m.file, sha256: m.sha256, sourceUrl: m.sourceUrl ?? m.url });
    }
  }
}

// Shared, persistent backoff. Never retry a throttled archive through another host.
const limit = cache + '/rate-limit.json';
let last = 0;
async function request(url) {
  const { bytes } = await cachedFetch(url, { cacheDir: cache, maxBytes: 16 * 1024 * 1024 }, async (u, opts) => {
    if (offline) throw Error('offline');
    const until = existsSync(limit) ? json(limit).until : 0;
    if (Date.now() < until) throw Error('Archive cooldown until ' + new Date(until).toISOString());
    await sleep(Math.max(0, last + 2500 - Date.now()));
    last = Date.now();
    const res = await fetch(u, { ...opts, redirect: 'error', signal: AbortSignal.timeout(18000) });
    if (res.status === 429) {
      const retry = res.headers.get('retry-after');
      const after = Number.isFinite(Number(retry)) ? Date.now() + Number(retry) * 1000 : Date.parse(retry);
      save(limit, { until: Math.max(Date.now() + 30 * 60 * 1000, after || 0) });
    }
    return res;
  });
  return bytes;
}
async function lookup(path) {
  for (const host of ['archive.wizards.com', 'www.wizards.com']) {
    const query = new URLSearchParams({ url: host + path, timestamp: '20161101' });
    const answer = JSON.parse(await request('https://archive.org/wayback/available?' + query));
    const closest = answer.archived_snapshots?.closest;
    if (!closest?.available || String(closest.status) !== '200' || !/^\d{14}$/.test(closest.timestamp)) continue;
    if (assetKey(closest.url) !== path) continue;
    const sourceUrl = 'https://web.archive.org/web/' + closest.timestamp + 'id_/http://' + host + path;
    return { sourceUrl, bytes: await request(sourceUrl) };
  }
  throw Error('No matching snapshot');
}

const ui = /^(?:ectppswizards\.gif|lights2004\.gif|box_(?:seperator|bullet)|spacer|dnd_(?:r_1a|fr_|s\d|bl2|l1|cb_line|nav_|red_|terminator)|cleardot|new_red_dot|lower_dot|(?:printerfriendly|download|email|boards)_tiny|d20_sm|(?:rl|rp|advloc)_sm1|fp_logotest|search\.gif|yod_bug|sx\.jpg|menuarrow|topnav_|s\.gif)/i;
function references(html, base) {
  const result = [];
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const src = /\bsrc\s*=\s*["']?([^\s"'<>]+)/i.exec(tag)?.[1];
    if (!src || !/\.(jpg|jpeg|png|gif|webp)$/i.test(src)) continue;
    const u = new URL(src, base);
    const path = assetKey(u.href);
    if (!path || !/^\/(?:dnd|forgottenrealms|global)\/images\/[a-z0-9_.-]+$/i.test(path) || ui.test(basename(path))) continue;
    const size = key => Number(new RegExp('\\b' + key + '\\s*=\\s*["\']?(\\d+)', 'i').exec(tag)?.[1]) || null;
    result.push({ url: u.href, width: size('width'), height: size('height') });
  }
  return result;
}
// RL-024 (and several RT pages) is a binary WebArchive despite the .html suffix.
// Parse only URL records with matching data/post delimiters. Reject truncated records.
function unpack(archive, src, base) {
  let page;
  const entries = archive.toString('latin1').matchAll(/url [\s\S]{4}(https?:\/\/(?:www\.)?wizards\.com\/[^\0]+)\0/g);
  for (const { index: i, 1: url } of entries) {
    const start = i + archive.readUInt32BE(i - 4) + 8;
    const end = archive.indexOf('post\0\0\0\x04', start);
    if (start <= i || end <= start || archive.toString('ascii', start - 8, start) !== 'data\0\0\0\0') continue;
    const bytes = archive.subarray(start, end);
    if (url === base) {
      page = { ...src, container: src.file, containerSha256: src.sha256,
        file: blob(bytes, 'html'), sha256: sha(bytes), sourceUrl: url };
    } else if (/\.(gif|jpe?g|png)$/i.test(url) && !ui.test(basename(url))) {
      const key = assetKey(url);
      if (key && key.startsWith('/dnd/images/') && !known.has(key))
        known.set(key, { file: blob(bytes, basename(url).split('.').at(-1)), sha256: sha(bytes), sourceUrl: url });
    }
  }
  if (!page) throw Error('WAF did not contain ' + base);
  return page;
}

// A container may hold the only surviving copy of an image used in an earlier part.
if (window.some(i => /^RL-02[345]$/.test(i.id))) {
  const [src] = index['RL-024'];
  const bytes = verified(src.file, originals, src.sha256);
  if (bytes.subarray(0,4).toString() === '.WAF')
    index['RL-024'] = [unpack(bytes, src, 'http://www.wizards.com/default.asp?x=dnd/rl/20040414a')];
}

// Files saved under the chapter title in the original collection.
const localArt = {
  '/forgottenrealms/images/Turnst_1.jpg': "MC/Mintiper's Chapbook-Part 1.jpg",
  '/forgottenrealms/images/Mint3_2.jpg': "MC/Mintiper's Chapbook-Part 3.jpg",
  '/forgottenrealms/images/Mint_4.jpg': "MC/Mintiper's Chapbook-Part 4.jpg",
  '/forgottenrealms/images/mint5.JPG': "MC/Mintiper's Chapbook-Part 5.JPG",
  '/dnd/images/grandfather_tree.jpg': "MC/Mintiper's Chapbook-Part 8.jpg",
  '/dnd/images/hall_of_mists.jpg': "MC/Mintiper's Chapbook-Part 9.jpg",
  '/dnd/images/Wyrms_North_territories.jpg': 'WN/By Dragons Ruled & Divided.jpg'
};
async function obtain(url, series) {
  const path = assetKey(url), name = basename(path);
  const old = known.get(path);
  let sourceUrl = url, file, bytes;
  if (old && existsSync(old.file)) {
    file = old.file;
    bytes = verified(file, file.startsWith('public/images/') ? 'public/images' : file.startsWith(originals + '/') ? originals : cache, old.sha256);
    sourceUrl = old.sourceUrl;
  } else if (existsSync(originals + '/' + series + '/' + name)) {
    file = originals + '/' + series + '/' + name;
    bytes = verified(file, originals);
  } else if (localArt[path]) {
    file = originals + '/' + localArt[path];
    bytes = verified(file, originals);
  } else {
    const local = [path.slice(1).replaceAll('/', '_'), name].map(n => cache + '/' + n)
      .find(f => existsSync(f) && existsSync(f + '.url') && assetKey(readFileSync(f + '.url','utf8').trim()) === path);
    if (local) {
      sourceUrl = readFileSync(local + '.url','utf8').trim();
      bytes = verified(local, cache);
    } else ({ bytes, sourceUrl } = await lookup(path));
  }
  const image = sharp(bytes, { limitInputPixels: 32e6 });
  const { width, height, format } = await image.metadata();
  if (!['jpeg','png','gif','webp'].includes(format)) throw Error('Unexpected image format');
  await image.resize(32,32).raw().toBuffer();
  file ??= blob(bytes, format === 'jpeg' ? 'jpg' : format);
  return { file, sourceUrl, sha256: sha(bytes), width, height, format };
}

const recovered = json(root + '/recovered-sources.json');

async function prepare(item) {
  const { id, url } = item;
  const sources = [], images = [], linkedImages = [], issues = [];
  const list = index[id] ?? [];
  const refs = new Map();
  const base = url.replace(/^https:\/\/web\.archive\.org\/web\/2016\/http:\/\/archive\./, 'http://www.');
  const recovery = recovered[id];
  if (recovery) {
    const { sourceUrl, sha256 } = recovery;
    try {
      const candidate = sourceUrl.match(/^https:\/\/web\.archive\.org\/web\/\d{14}id_\/(https?:\/\/.+)$/)?.[1];
      if (!candidate || new URL(candidate).href.replace('archive.', 'www.').toLowerCase() !== base.toLowerCase())
        throw Error('Source URL mismatch');
      const local = cache + '/' + id + '.html';
      const saved = cache + '/' + sha256 + '.html';
      const body = existsSync(saved) ? verified(saved, cache, sha256)
        : existsSync(local) ? verified(local, cache, sha256) : await request(sourceUrl);
      if (sha(body) !== sha256 || !/<html[\s>]/i.test(body.toString('latin1'))) throw Error('Unexpected archive response');
      const prior = list[0];
      if (prior) verified(prior.file, originals, prior.sha256);
      list.splice(0, list.length, { file: blob(body, 'html'), sourceUrl, sha256, title: prior?.title ?? item.title,
        printId: base.split('?x=')[1] ?? null, ...(prior ? { textCopy: prior } : {}) });
    } catch (e) { issues.push(e.message); }
  } else if (!list.length) issues.push('No verified local source or exact snapshot URL');
  for (const src of list) {
    try {
      if (!/^[a-f0-9]{64}$/.test(src.sha256)) throw Error('Missing checksum: ' + src.file);
      const body = verified(src.file, src.sourceUrl ? cache : originals, src.sha256);
      const encoding = src.encoding ?? (isUtf8(body) ? 'utf-8' : 'windows-1252');
      const text = new TextDecoder(encoding, { fatal:true }).decode(body);
      sources.push({ ...src, encoding, type: /<(html|body|table)[\s>]/i.test(text) ? 'html' : 'text' });
      for (const ref of references(text, base)) refs.set(ref.url, ref);
      for (const [, href] of text.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']?([^"'\s<>]+\.(?:jpe?g|png|gif))(?=["' >])/gi)) {
        const url = new URL(href, base).href;
        if (assetKey(url) && !refs.has(url)) refs.set(url, { url, linked: true });
      }
    } catch (e) { issues.push(e.message); }
  }
  for (const ref of refs.values()) {
    const target = ref.linked ? linkedImages : images;
    try {
      const key = assetKey(ref.url);
      if (!pending.has(key)) pending.set(key, obtain(ref.url, id.slice(0,2)));
      const media = await pending.get(key);
      const scaled = key === '/dnd/images/3E_Dragon_Wall_sm.jpg' && media.width === 88 &&
        media.height === 76 && ref.width === 87 && ref.height === 76;
      const mismatch = !scaled && ['width','height'].some(k => ref[k] && ref[k] !== media[k]);
      if (mismatch) issues.push('Verify displayed size of ' + ref.url);
      target.push({ url: ref.url, ...media, ...(scaled ? { displayWidth: 87, displayHeight: 76 } : {}), status: mismatch ? 'review' : 'ready' });
    } catch (e) {
      issues.push(ref.url + ': ' + e.message);
      target.push({ ...ref, file:null, status:'missing' });
    }
  }
  save(cache + '/' + id + '.json', { id, url, sources, images, linkedImages, issues });
  console.log(id, sources.length, 'source(s),', images.length, 'image(s)', issues.join(' '));
}

for (const item of window) await prepare(item);

// The rolling queue also checks completed handoffs. Explicit prefetch windows
// and offline archive tests stay independent of the live drafts.
if (!argv.length && existsSync('.agent-tmp/wizards-fr-job/drafts')) {
  await import('./intake.mjs');
}

