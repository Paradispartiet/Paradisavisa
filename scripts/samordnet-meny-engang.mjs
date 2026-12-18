import fs from "node:fs";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
const main="19818e36ac826834b690891d114f83c48e7b30d6";
const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:64*1024*1024});
const read=p=>fs.readFileSync(p,"utf8"),write=(p,s)=>fs.writeFileSync(p,s,"utf8");
const hash=s=>{const b=Buffer.from(s);return createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};
const original=p=>git("show",main+":"+p);
const articleMenu=/<nav aria-label="Hovedmeny">[\s\S]*?<\/nav>/g;
const strip=s=>s.replace(articleMenu,"");
const cleanSha=s=>s.replace(/"[a-f0-9]{40}"/g,'"SHA"');
const paths=git("ls-files","artikler/*.html").trim().split("\n").filter(p=>/^artikler\/[^/]+\.html$/.test(p));
assert.equal(paths.length,89,"Artikkelsett endret; stopp for ny kontroll");
const map=new Map(),changed=new Set();
function link(s,prefix){
 const a='<a href="'+prefix+'nyhetsstats.html">Nyhetsstats</a>';
 const b='<a href="'+prefix+'medieobservatorium.html">Medieobservatoriet</a>';
 assert.ok(s.includes(a)&&!s.includes(b),"Menyanker mangler eller er duplisert");
 return s.replace(a,a+"\n        "+b);
}
function register(old,next){if(old===next)return;assert.ok(!map.has(old)||map.get(old)===next,"Motstridende kildehash "+old);map.set(old,next);}
for(const p of paths){
 const before=read(p),old=original(p);
 assert.equal((before.match(articleMenu)||[]).length,1,p);
 assert.equal((old.match(articleMenu)||[]).length,1,p);
 assert.equal(strip(before),strip(old),p+": innhold utenfor meny avviker");
 const after=link(before,"../");
 assert.equal(strip(after),strip(old),p+": innhold utenfor meny endret");
 write(p,after);changed.add(p);register(hash(before),hash(after));register(hash(old),hash(after));
}
for(const p of ["header.html","index.html","paradisoslo.html","kulturkalender.html"]){
 const before=read(p);
 // Limit change to a grouped menu, not similarly named links elsewhere.
 const a='<a href="nyhetsstats.html">Nyhetsstats</a>\n        <a href="ideologimeter.html">Ideologimeteret</a>';
 assert.equal(before.split(a).length,2,p);
 const after=before.replace(a,link(a,""));
 write(p,after);changed.add(p);
}
const header=read("header.html"),nav=header.match(/<nav id="avis-hovedmeny"[^>]*>([\s\S]*?)<\/nav>/)?.[1];assert.ok(nav);
const nf="nyhetsfinner.html",nfOld=read(nf);
assert.equal(nfOld,original(nf),"Aktiv Nyhetsfinner må bevares");
const marker="<span>Redaksjon</span></header>";
assert.ok(nfOld.includes(marker));
write(nf,nfOld.replace(marker,'<details class="nf-menu"><summary>Meny</summary><nav aria-label="Hovedmeny">'+nav+'</nav></details></header>'));changed.add(nf);
const css="nyhetsfinner.css";
write(css,read(css)+'\n.nf-menu{position:relative}.nf-menu summary{cursor:pointer;min-height:44px;display:grid;align-items:center;padding:0 .75rem;border:1px solid #aaa;border-radius:5px}.nf-menu nav{position:absolute;z-index:30;right:0;top:100%;width:min(400px,calc(100vw - 2rem));max-height:70vh;overflow:auto;background:#fff;border:1px solid #ccc;padding:.75rem;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem;box-shadow:0 12px 32px #0003}.nf-menu nav a{display:block;font:inherit;font-size:.9rem;padding:.5rem;overflow-wrap:anywhere}.nf-menu nav h2{font:600 .75rem system-ui,sans-serif;color:#64532f;text-transform:uppercase}.nf-menu:not([open]) nav{display:none}\n');changed.add(css);
const validator="scripts/valider-artikler.cjs",val=read(validator);
assert.ok(val.includes('"nyhetsfinner.html","nyhetsstats.html",'));
write(validator,val.replace('"nyhetsfinner.html","nyhetsstats.html",','"nyhetsfinner.html","nyhetsstats.html","medieobservatorium.html",'));changed.add(validator);
// Earlier editorial recategorization is independent of the current menu update.
const recat="artikler/2026-12-05-sannheten-ligger-ikke-i-midten-20261204.html";
const legacy="3cb815d9887dd7441ad8d2803e7b97b41f392463";
const historical=git("cat-file","blob",legacy);
const recategorized=historical.replace('KULTUR / SPRÅK / KLISJEANALYSE','KOMMENTAR / SPRÅK / KLISJEANALYSE').replace('Paradisavisa · Klisjeanalyse ·','Paradisavisa · Kommentar · Klisjeanalyse ·').replace('<a href="../sprak.html">Til språkseksjonen</a>','<a href="../index.html#kommentarer">Til kommentarene</a>');
assert.equal(recategorized,original(recat),"Historisk kilde avviker utover dokumentert sjanger og footer");
register(legacy,hash(read(recat)));
console.log("Historisk kilde: eksakt kontroll av tidligere sjangerendring og footer, uendret ingress og brødtekst.");

const jsonPaths=git("ls-files","medieobservatorium/*.json").trim().split("\n");
const sourceChanges=new Set(),baseline=new Map();
for(const p of jsonPaths){const current=read(p);let old;try{old=original(p)}catch{old=null}baseline.set(p,{current,old});}
// Repoint exact known local source hashes only. Cascading register references
// converge without touching analysis fields or source paragraphs.
function resolve(x){const seen=new Set();while(map.has(x)){assert.ok(!seen.has(x),"Syklisk hashreferanse");seen.add(x);x=map.get(x);}return x;}
for(let i=0;i<40;i++){
 let n=0;
 for(const p of jsonPaths){
  const current=read(p);
  const next=current.replace(/"([a-f0-9]{40})"/g,(match,h)=>'"'+resolve(h)+'"');
  if(current===next)continue;
  assert.equal(cleanSha(current),cleanSha(next),p+": analyseinnhold endret");
  JSON.parse(next);
  write(p,next);sourceChanges.add(p);changed.add(p);n++;
  const oldHash=hash(current),nextHash=hash(next);register(oldHash,nextHash);
  const old=baseline.get(p).old;
  if(old!==null&&cleanSha(old)===cleanSha(current)){
   const oldMainHash=hash(old);
   if(!map.has(oldMainHash))register(oldMainHash,nextHash);
  }
 }
 if(n===0)break;
 assert.ok(i<39,"Avhengigheter konvergerte ikke");
}
for(const p of sourceChanges)assert.equal(cleanSha(read(p)),cleanSha(baseline.get(p).current),p);
// Only exact pin values are changed, never verifier logic. The JSON records
// and original article content have already been compared above.
const codePaths=git("ls-files","medieobservatorium/*.mjs","medieobservatorium/*.js").trim().split("\n");
for(const p of codePaths){
 const old=read(p),next=old.replace(/"([a-f0-9]{40})"/g,(match,h)=>'"'+resolve(h)+'"');
 if(next===old)continue;
 assert.equal(cleanSha(old),cleanSha(next),p);
 write(p,next);changed.add(p);console.log("Oppdatert eksisterende kontrollsum i "+p);
}
console.log(JSON.stringify({articlesUnchangedOutsideMenu:paths.length,menuPages:paths.length+5,sourceRegistersUpdated:sourceChanges.size,sourceRegisters:[...sourceChanges],changed:[...changed]},null,2));
