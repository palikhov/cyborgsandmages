// Run from the repository root. The queue is immutable. Progress records are keyed by catalogue id.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lookupRegistries, normalizeUrl } from '../../.agents/skills/translate-publish-article/scripts/lookup-registries.mjs';
import { cachedFetch, readSource } from '../../.agents/skills/translate-publish-article/scripts/source-cache.mjs';

const dir=fileURLToPath(new URL('./',import.meta.url)), root=resolve(dir,'../..');
const read=p=>readFileSync(join(root,p),'utf8').replace(/^\uFEFF/,'');
const json=name=>JSON.parse(readFileSync(join(dir,name),'utf8').replace(/^\uFEFF/,''));
const queue=json('queue.json'), items=queue.items, progress=json('progress.json');
const sha=b=>createHash('sha256').update(b).digest('hex');
const output=x=>console.log(JSON.stringify(x,null,2));
const requireTrue=(condition,msg)=>{if(!condition) throw new Error(msg)};
const archivePath=x=>'originals/'+(x.archiveSlug??x.slug);
const articlePath=x=>'src/content/posts/'+queue.category+'/'+x.slug+'.mdx';
const matchKey=u=>normalizeUrl(u).replace(/^https?:\/\/(www\.)?/,'').replace(/\?m=[01]$/,'');
const registry=input=>lookupRegistries(input,read('translated-articles.md'),read('external-links.md'));
const ids=new Map(items.map(x=>[x.id,x]));
const urls=items.map(x=>x.url);
const selected=Number(process.argv[3]);
const mode=process.argv[2]??'status';

function validate() {
  const md=read(queue.catalog).replaceAll('\r','');
  const catalog=new Map([...md.matchAll(/^### (\d+)\. (.+)\n\n\*\*Место (\d+)\*\* · Очередь (\d) · (.+?) · \[(.+)\]\((https?:\/\/.+)\)$/gm)]
    .map(([,id,workingTitle,rank,wave,site,title,url])=>[+id,{workingTitle,rank:+rank,wave:+wave,site,title,url}]));
  const first=[...md.matchAll(/^\d+\. \[.+\]\((https?:\/\/.+)\) — /gm)].map(m=>m[1]);
  requireTrue(items.length===100 && ids.size===100 && catalog.size===100 && first.length===15,'Expected 100 catalogue IDs and 15 priorities');
  requireTrue(new Set(urls.map(matchKey)).size===100 && new Set(items.map(x=>x.slug)).size===100,'Duplicate URL or slug');
  items.forEach((x,i)=>{
    const ref=catalog.get(x.id);
    requireTrue(x.position===i+1 && x.position===ref?.rank && x.wave===(i<15?1:i<50?2:3) && x.wave===ref.wave &&
      x.url===ref.url && x.titleHint===ref.title && x.workingTitle===ref.workingTitle && x.site===ref.site &&
      (i>=15||first[i]===x.url) && [x.slug,x.archiveSlug??x.slug].every(s=>/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)),'Queue mismatch for '+x.id);
  });
  requireTrue(Object.values(progress).filter(p=>p.state==='working').length<=1,'Multiple working entries');
  for (const [key,entry] of Object.entries(progress)) {
    requireTrue(ids.has(+key) && String(+key)===key && ['working','blocked','duplicate','done'].includes(entry.state),'Bad progress entry '+key);
    if(entry.state==='blocked') requireTrue(entry.reason?.trim(),'Explain blocker '+key);
    if(entry.state==='duplicate') requireTrue(entry.existingUrl?.startsWith('https://cyborgsandmages.com/posts/'),'Missing translation URL '+key);
    if(entry.state==='done') {
      for (const field of ['fidelity','proofreading','recheck']) {
        const result=entry.editorial?.[field];
        requireTrue(typeof result==='string' && result.trim().length>0,'Missing editorial.'+field+' for '+key);
      }
      requireTrue(['validate','preview','apply','check'].every(k=>entry.technical?.[k]==='passed') && entry.report==='tasks/translation-100-2/results/'+key+'/report.md' && existsSync(join(root,entry.report)) && existsSync(join(dir,'results',key,'publication.json')) && existsSync(join(root,articlePath(ids.get(+key)))) &&
        ['source.json','images.json'].every(f=>existsSync(join(root,archivePath(ids.get(+key)),f))),'Incomplete record '+key);
    }
  }
}

function status() {
  const result=registry({articleUrl:urls[0],links:urls.slice(1)});
  const rows=[result.article,...result.links];
  const originals=JSON.parse(read('originals/index.json'));
  const sourceLinks=new Map(), slugs=new Set();
  for(const file of readdirSync(join(root,'src/content/posts'),{recursive:true}).filter(x=>/\.mdx?$/.test(x))){
    slugs.add(file.split(/[\\/]/).at(-1).replace(/\.mdx?$/,''));
    const body=read('src/content/posts/'+file);
    for(const m of body.matchAll(/\[(?:Оригинал|Original)(?: статьи)?\]\(<?(https?:\/\/[^)\s>]+)/gi)){
      const k=matchKey(m[1]);sourceLinks.set(k,[...(sourceLinks.get(k)??[]),file]);
    }
  }
  const matches=[], archived=[], references=[], variants=[];
  for (const [i,x] of items.entries()){
    const r=rows[i],id=x.id, k=matchKey(x.url);
    const found=originals.filter(o=>[o.url,o.canonicalUrl].some(u=>u&&matchKey(u)===k));
    if(found.length||existsSync(join(root,archivePath(x))))archived.push({id,folders:found.map(o=>o.slug),snapshot:existsSync(join(root,archivePath(x),'source.json'))});
    if(r.translations.length||r.needsVerification.translations.length||slugs.has(x.slug)||sourceLinks.has(k))
      matches.push({id,slugTaken:slugs.has(x.slug),posts:sourceLinks.get(k),registry:r.translations,verify:r.needsVerification.translations});
    if(r.externalReferences.length)references.push(id);
    if(r.needsVerification.externalReferences.length)variants.push(id);
  }
  const state=x=>progress[x.id]?.state??'pending';
  const next=items.find(x=>state(x)==='working')??items.find(x=>state(x)==='pending');
  output({total:items.length,sites:new Set(items.map(x=>x.site)).size,
    counts:Object.fromEntries(['pending','working','blocked','duplicate','done'].map(s=>[s,items.filter(x=>state(x)===s).length])),
    matches,archived,references,variants,blocked:items.filter(x=>state(x)==='blocked').map(x=>({id:x.id,reason:progress[x.id].reason})),verifyAuthor:items.filter(x=>!x.authorHint).map(x=>x.id),
    next:next?{...next,article:articlePath(next),archive:archivePath(next),progress:progress[next.id]}:null});
}

async function restore(x,cacheDir) {
  requireTrue(cacheDir,'Expected cacheDir from source-cache init');
  const {imageInfo,safePath,sharp}=await import('../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs');
  const path=archivePath(x);
  const snapshot=JSON.parse(read(path+'/source.json'));
  requireTrue(snapshot.sourceUrl===x.url && sha(snapshot.text)===snapshot.sha256,'Invalid source');
  const images=JSON.parse(read(path+'/images.json'));
  requireTrue(JSON.stringify(snapshot.images)===JSON.stringify(images.map(i=>i.source)),'Check image order');
  for(const im of images){
    const bytes=readFileSync(safePath(root,path+'/'+im.file));
    requireTrue(sha(bytes)===im.sha256 && (await imageInfo(bytes)).mime===im.mime,'Invalid image '+im.file);
    await sharp(bytes,{animated:true,failOn:"error"}).stats();
    const cached=await cachedFetch(im.source,{cacheDir},async()=>new Response(bytes,{headers:{'content-type':im.mime}}));
    requireTrue(cached.sha256===im.sha256,'Different cached image '+im.file);
  }
  output({sourceSnapshot:path+'/source.json',images:snapshot.images,cacheDir,slug:x.slug});
}

async function archive(x,cacheDir) {
  requireTrue(cacheDir,'Expected cacheDir from source-cache init');
  const meta=readSource({cacheDir,sourceUrl:x.url});
  requireTrue(meta.sourceUrl===x.url && meta.characters>0 && meta.author?.trim(),'Check snapshot identity, author and text');
  const lookup=registry({articleUrl:meta.canonicalUrl,links:[x.url,...meta.links],verifiedAliases:meta.verifiedAliases});
  for(const r of [lookup.article,...lookup.links.filter(r=>r.url===x.url)]) {
    requireTrue(!r.translations.length&&!r.needsVerification.translations.length,'Check existing translation before archiving '+r.url);
  }
  const {imageInfo,safePath,commitFiles,sharp}=await import('../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs');
  const path=archivePath(x), changes=[],images=[];
  const previous=JSON.parse(read('originals/index.json')).find(o=>path==='originals/'+o.slug && normalizeUrl(o.canonicalUrl)===normalizeUrl(meta.canonicalUrl))?.images??[];
  function stage(name,bytes){
    const dest=path+'/'+name,absolute=safePath(root,dest);
    if(existsSync(absolute))requireTrue(readFileSync(absolute).equals(bytes),'Different archived file '+dest);
    else changes.push({path:dest,before:null,after:bytes});
  }
  for(const [i,url] of meta.images.entries()){
    const local=previous.find(o=>o.source===url);
    const response=await cachedFetch(url,{cacheDir},local?async()=>{
      const bytes=readFileSync(safePath(root,path+'/'+local.file));
      const mime=(await imageInfo(bytes)).mime;
      return new Response(bytes,{headers:{'content-type':mime}});
    }:undefined);
    const info=await imageInfo(response.bytes);
    await sharp(response.bytes,{animated:true,failOn:"error"}).stats();
    requireTrue(info.mime===response.contentType.split(';')[0].trim().toLowerCase(),'MIME mismatch '+url);
    const file=local?.file??'images/'+x.slug+'-'+(i+1)+'.'+info.ext;
    stage(file,response.bytes);
    images.push({file,source:url,finalUrl:response.finalUrl,sha256:sha(response.bytes),...info});
  }
  stage('images.json',Buffer.from(JSON.stringify(images,null,2)+'\n'));
  stage('source.json',readFileSync(meta.snapshot));
  output({written:commitFiles(root,changes),images:images.length,sourceSnapshot:path+'/source.json',
    article:articlePath(x),canonicalUrl:meta.canonicalUrl,originalTitle:meta.title,verifiedAliases:meta.verifiedAliases});
}

try {
  validate();
  if(mode==='status')status();
  else {
    const x=ids.get(selected);
    requireTrue(x,'Expected catalogue ID 1–100');
    if(mode==='show')output({...x,article:articlePath(x),archive:archivePath(x),progress:progress[x.id],lookup:registry({articleUrl:x.url}).article});
    else if(mode==='restore')await restore(x,process.argv[4]);
    else if(mode==='archive')await archive(x,process.argv[4]);
    else throw new Error('Usage: node tasks/translation-100-2/batch.mjs status | show ID | archive ID CACHE_DIR | restore ID CACHE_DIR');
  }
} catch(error) { console.error(error.message); process.exitCode=1; }
