// Use the publication helper for image validation and final placement.
// Cached responses are keyed by URL (including query), never by filename.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cachedFetch } from '../.agents/skills/translate-publish-article/scripts/source-cache.mjs';
import { downloadImages } from '../.agents/skills/translate-publish-article/scripts/download-images.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const shared=resolve(root,'.wp-cache/http');
const digest=text=>createHash('sha256').update(text).digest('hex');
const read=f=>JSON.parse(readFileSync(f,'utf8').replace(/^\uFEFF/,''));
function previousCaches() {
  const files=new Map();
  for (const task of ['wordpress-transfer','wordpress-transfer-2','wordpress-transfer-3','wordpress-transfer-4','wordpress-transfer-5','wordpress-transfer-6','wordpress-transfer-7']) {
    const work=resolve(root,'tasks',task,'work');
    if (!existsSync(work)) continue;
    for (const entry of readdirSync(work,{withFileTypes:true})) {
      if (!entry.isDirectory() || !/^WP-\d+$/.test(entry.name)) continue;
      const dir=resolve(work,entry.name);
      for (const name of readdirSync(dir)) {
        if (/^http-[a-f0-9]{64}\.json$/.test(name)) files.set(name,dir);
      }
    }
  }
  return files;
}

export async function media(input, target, {offline=false,fetcher=fetch}={}) {
  if (!target) throw new Error('Укажи рабочий каталог назначения');
  const previous=previousCaches(), hits=new Set();
  const miss=async url=>{throw new Error('Нет локальной копии: '+url);};
  async function response(url) {
    const key=new URL(url);
    if (key.username || key.password) throw new Error('Только публичные URL');
    key.hash='';
    const name='http-'+digest(key.href)+'.json';
    const old=previous.get(name);
    const dir=existsSync(resolve(shared,name)) || !old ? shared : old;
    const record=await cachedFetch(key.href,{
      cacheDir:input.refresh ? shared : dir,
      maxBytes:input.maxBytes,refresh:input.refresh
    },offline ? miss : fetcher);
    if (record.cached) hits.add(url);
    return new Response(record.bytes,{headers:{'content-type':record.contentType}});
  }
  // The response above already went through source-cache. Do not write another
  // copy under the individual article, nor mix its snapshot with other articles.
  const result=await downloadImages(target,{...input,cacheDir:undefined},response);
  for (const img of result.images) {
    const url=new URL(img.sourceUrl);
    url.hash='';
    img.cached=hits.has(url.href);
  }
  return result;
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [file,target,flag]=process.argv.slice(2);
    if (!file || !target || (flag && flag!=='--offline'))
      throw new Error('node tools/wordpress-media.mjs <images.json> <work/site> [--offline]');
    console.log(JSON.stringify(await media(read(file),target,{offline:flag==='--offline'}),null,2));
  } catch (e) {console.error(e.message);process.exitCode=1;}
}
