// Public WordPress exports only. The archives and queues are immutable inputs.
import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const json = path => JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const sha = text => createHash('sha256').update(text).digest('hex');
const cache = '.wp-cache/catalog-v1.json';
const archives = [
  ['reports/cyborgsandmages-wordpress-archive', 'cyborgsandmages.wordpress.com'],
  ['reports/wordpress-archive', 'adventurersleague.wordpress.com']
];

function stamp(file) {
  const stat = statSync(file, {bigint:true});
  return [stat.size,stat.mtimeNs,stat.ctimeNs,stat.ino].join(':');
}

function verifyRecord(post, s) {
  assert.ok(post && post.ID === s.id && post.URL === s.url && post.date === s.date, 'Изменился источник ' + s.url);
  assert.equal(sha(post.content),s.sha256,'Изменился HTML ' + s.url);
  return post;
}

// For extraction always verify the HTML itself, even with a warm index.
export function readRecord(s) {
  assert.match(s.file,/^reports\/(?:cyborgsandmages-)?wordpress-archive\/raw\/(?:post|page)-\d+\.json$/);
  return verifyRecord(json(s.file).posts.find(p => p.ID === s.id),s);
}

export function scanArchive(dir, site) {
  const raw = dir + '/raw', manifest = raw + '/manifest.json';
  const stamps = {[manifest]:stamp(manifest)}, meta = json(manifest);
  assert.equal(meta.site,site,'Домен не совпадает с выгрузкой');
  assert.deepEqual(meta.collections.map(c => c.type).sort(),['page','post']);
  const rows = [], seen = new Set();
  for (const {type,pages,found} of meta.collections) {
    const start = rows.length;
    assert.ok(Number.isInteger(found) && found >= 0 && pages === Math.max(1,Math.ceil(found/100)));
    for (let i=1;i<=pages;i++) {
      const file = raw + '/' + type + '-' + i + '.json';
      stamps[file]=stamp(file);
      const batch = json(file);
      assert.equal(batch.found,found,file);
      for (const p of batch.posts) {
        assert.ok(Number.isSafeInteger(p.ID) && !seen.has(p.ID),file+' ID '+p.ID);
        assert.equal(p.type,type,file);
        assert.equal(new URL(p.URL).hostname,site,p.URL);
        seen.add(p.ID);
        rows.push({file,id:p.ID,url:p.URL,date:p.date,title:p.title,sha256:sha(p.content)});
      }
    }
    assert.equal(rows.length-start,found,'Неполная выгрузка '+site+' '+type);
  }
  for (const [file,s] of Object.entries(stamps)) assert.equal(stamp(file),s,'Архив меняется: '+file);
  return {site,fetchedAt:meta.fetchedAt,stamps,rows};
}

export function catalog(rebuild=false) {
  if (!rebuild && existsSync(cache)) {
    try {
      const index=json(cache);
      if (index.length===archives.length && index.every((v,i)=>v.site===archives[i][1] &&
        v.rows.length && Object.keys(v.stamps).length>1 &&
        Object.entries(v.stamps).every(([f,s])=>stamp(f)===s))) return index;
    } catch { /* A missing or unreadable local cache can be rebuilt without HTTP. */ }
  }
  const index=archives.map(args=>scanArchive(...args));
  mkdirSync(dirname(cache),{recursive:true});
  const tmp=cache+'.'+randomUUID()+'.tmp';
  writeFileSync(tmp,JSON.stringify(index),{flag:'wx'});
  renameSync(tmp,cache);
  return index;
}

// A changed archive must never invalidate the other queue's working files.
export function queueChecker() {
  let records;
  try {
    records = new Map(catalog().flatMap(v=>v.rows).map(r=>[r.file+'#'+r.id,r]));
  } catch { return readRecord; }
  return s => {
    const row=records.get(s.file+'#'+s.id);
    if (!row || row.sha256!==s.sha256 || row.url!==s.url || row.date!==s.date) readRecord(s);
  };
}

function main([cmd='check', arg, site]) {
  const summary=({site,fetchedAt,rows})=>({site,fetchedAt,records:rows.length});
  if (cmd==='verify') return summary(scanArchive(resolve(arg),site));
  if (cmd==='search') {
    assert.ok(arg?.trim(),'Укажи часть заголовка или URL');
    const norm=s=>s.toLowerCase().replaceAll('ё','е');
    return catalog().flatMap(v=>v.rows).filter(r=>norm(r.title+' '+r.url).includes(norm(arg)))
      .map(({title,url,id})=>({title,url,id}));
  }
  if (cmd==='extract') {
    assert.match(arg,/^WP-\d{3}$/);
    const matches=['wordpress-transfer','wordpress-transfer-2','wordpress-transfer-3','wordpress-transfer-4','wordpress-transfer-5','wordpress-transfer-6','wordpress-transfer-7']
      .map(name=>'tasks/'+name+'/queue.json').filter(existsSync)
      .flatMap(file=>json(file).items.filter(r=>r.id===arg).map(item=>({item,dir:dirname(file)})));
    assert.equal(matches.length,1,'ID должен однозначно определять статью');
    const [{item,dir}]=matches, dest=dir+'/work/'+arg;
    mkdirSync(dest,{recursive:true});
    const files=[item.source,...item.alternates].map((s,i)=>{
      const post=readRecord(s), file=dest+'/archive-'+(i+1)+'.json';
      if (existsSync(file)) assert.deepEqual(json(file),post,'Локальная копия изменена: '+file);
      else writeFileSync(file,JSON.stringify(post,null,2),{flag:'wx'});
      return file;
    });
    return {id:arg,files};
  }
  assert.ok(cmd==='check'||cmd==='index','check | index | search <строка> | extract WP-NNN | verify <папка> <домен>');
  return catalog(cmd==='check').map(summary);
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  process.chdir(root);
  console.log(JSON.stringify(main(process.argv.slice(2)),null,2));
}
