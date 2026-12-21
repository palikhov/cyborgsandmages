// Work on copies of the original illustrations only. Never modify the published site here.
import { readFileSync, existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { cachedFetch } from '../../.agents/skills/translate-publish-article/scripts/source-cache.mjs';
import { commitFiles, imageInfo, safePath, sharp } from '../../.agents/skills/translate-publish-article/scripts/publication-lib.mjs';

const root=fileURLToPath(new URL('../../',import.meta.url));
const queue=JSON.parse(readFileSync(new URL('./queue.json',import.meta.url),'utf8'));
const [mode='status',key,cacheDir]=process.argv.slice(2);
const sha=b=>createHash('sha256').update(b).digest('hex');
const fail=message=>{throw new Error(message)};
const hosts=new Set(['blogger.googleusercontent.com','i0.wp.com','slyflourish.com','www.thealexandrian.net',
  'www.roleplayingtips.com','images.squarespace-cdn.com','site.pelgranepress.com','burnafterrunningrpg.com',
  'gnomestew.com','pelgranepress.com']);
function permitted(url) {
  const u=new URL(url);
  if(!hosts.has(u.hostname)||!['https:','http:'].includes(u.protocol)||u.username||u.password||u.port)
    fail('Check original media URL '+url);
  return u.href;
}
async function request(url,options) {
  for(let n=0;n<6;n++){
    let r=await fetch(permitted(url),{...options,redirect:'manual'});
    if(![301,302,303,307,308].includes(r.status))return r;
    await r.body?.cancel();
    const location=r.headers.get('location');
    if(!location)fail('Redirect without location');
    url=new URL(location,url).href;
  }
  fail('Redirect limit reached');
}
async function inspect(bytes) {
  const meta=await imageInfo(bytes);
  await sharp(bytes,{animated:true,failOn:'error'}).stats();
  return meta;
}
const list=key?queue.items.filter(x=>x.id===Number(key)):queue.items;
if(!list.length||!['status','fetch','seed'].includes(mode)||(mode==='seed'&&(!key||!cacheDir)))
  fail('Usage: node tasks/translation-100-2/media.mjs status [ID] | fetch [ID] | seed ID CACHE_DIR');
const summary={articles:list.length,snapshots:0,captures:0,htmlOnly:[],unavailable:[],attachments:0,
  illustrations:0,preferred:0,alternatives:0,missing:0,downloaded:0,seeded:0,errors:[],remaining:[]};
const network=new Map();
for(const item of list){
 const id=item.id, folder='originals/'+(item.archiveSlug??item.slug)+'/';
 const file=f=>safePath(root,folder+f);
 const has=f=>existsSync(file(f));
 const bytes=f=>readFileSync(file(f));
 const read=f=>JSON.parse(bytes(f).toString('utf8').replace(/^\uFEFF/,''));
 try{
   if(has('source.json')){
     const snap=read('source.json'),imgs=read('images.json');
     if(snap.sourceUrl!==item.url||sha(snap.text)!==snap.sha256||JSON.stringify(snap.images)!==JSON.stringify(imgs.map(m=>m.source)))fail('Invalid archive');
     for(const im of imgs){const data=bytes(im.file);if(sha(data)!==im.sha256||(await inspect(data)).mime!==im.mime)fail('Invalid archived image '+im.file)}
     summary.snapshots++;
   }
   if(has('attachments.json'))for(const entry of read('attachments.json')){
     const data=bytes(entry.file);
     if(sha(data)!==entry.sha256||data.subarray(0,5).toString()!=='%PDF-'||!data.subarray(-2048).includes('%%EOF'))fail('Invalid PDF '+entry.file);
     summary.attachments++;
   }
   if(!has('capture.json')){
     if(!has('source.json'))(has('index.html')?summary.htmlOnly:summary.unavailable).push(id);
     continue;
   }
   const cap=read('capture.json');
   if(cap.id!==id||cap.sourceUrl!==item.url||sha(cap.text)!==cap.sha256)fail('Capture identity or text mismatch');
   summary.captures++;
   const media=has('media.json')?read('media.json'):[];
   let before=has('media.json')?bytes('media.json'):null;
   const seeded=new Set();
   for(const entry of media){
     const pic=cap.images.find(p=>p.number===entry.number);
     if(!pic||![pic.url,...pic.alternatives].includes(entry.url))fail('Unknown image '+entry.file);
     const data=bytes(entry.file);
     if(sha(data)!==entry.sha256)fail('Changed file '+entry.file);
     const meta=await inspect(data);
     if(meta.width!==entry.width||meta.height!==entry.height)fail('Dimensions changed '+entry.file);
     if(mode==='seed'&&!seeded.has(entry.url)){
       const cached=await cachedFetch(entry.url,{cacheDir:resolve(cacheDir)},async()=>new Response(data,{headers:{'content-type':meta.mime}}));
       if(cached.sha256!==entry.sha256)fail('Cache conflict '+entry.file);
       seeded.add(entry.url);summary.seeded++;
     }
   }
   const pending=[];
   let workspace;
   for(const im of cap.images){
     const number=im.number;
     summary.illustrations++;
     const present=()=>media.some(m=>m.number===number&&m.url===im.url);
     const host=new URL(im.url).hostname;
     if(mode==='fetch'&&!has('source.json')&&!present()&&!network.has(host)){
       try{
         workspace??=mkdtempSync(join(tmpdir(),'illustrations-'+id+'-'));
         const copy=media.find(m=>m.url===im.url);
         const r=copy?{bytes:bytes(copy.file)}:await cachedFetch(im.url,{cacheDir:workspace},request);
         const info=await inspect(r.bytes);
         if(r.contentType&&r.contentType.split(';')[0].trim().toLowerCase()!==info.mime)fail('MIME mismatch');
         const digest=sha(r.bytes),dest='media/'+number+'-'+digest.slice(0,12)+'.'+info.ext;
         const changes=[];
         if(has(dest)){if(sha(bytes(dest))!==digest)fail('Existing file differs '+dest)}
         else changes.push({path:folder+dest,before:null,after:r.bytes});
         let entry={number,url:im.url,file:dest,sha256:digest,width:info.width,height:info.height};
         const after=Buffer.from(JSON.stringify([...media,entry],null,2)+'\n');
         changes.push({path:folder+'media.json',before,after});
         commitFiles(root,changes);
         before=after;media.push(entry);summary.downloaded++;
       }catch(e){
         const reason=e.cause?.code??e.message;
         if(['ENOTFOUND','EAI_AGAIN','EACCES','ENETUNREACH'].includes(reason))network.set(host,reason);
         else summary.errors.push({id,number,reason});
       }
     }
     if(present())summary.preferred++;
     else{
       if(media.some(m=>m.number===number))summary.alternatives++;else summary.missing++;
       pending.push(number);
     }
   }
   if(pending.length&&!has('source.json'))summary.remaining.push({id,numbers:pending});
 }catch(e){summary.errors.push({id,reason:e.message})}
}
summary.network=Object.fromEntries(network);
console.log(JSON.stringify(summary,null,2));
if(summary.errors.length||network.size||summary.unavailable.length)process.exitCode=1;
