"use strict";
const assert=require("node:assert/strict"),crypto=require("node:crypto"),vm=require("node:vm"),{execFileSync}=require("node:child_process");
const snapshot=require("../redaksjon/klisjemeter/egenkontroll-2026-12-05.json");
const pinned="8449e5375f3079622cf515f73cf6409049a95914";
assert.equal(snapshot.source_revision,pinned);
const read=path=>execFileSync("git",["show",pinned+":"+path],{maxBuffer:8*1024*1024});
function load(path){const module={exports:{}};vm.runInNewContext(read(path).toString("utf8"),{module,URL,TextDecoder},{timeout:3000});return module.exports;}
const register=JSON.parse(read("klisjemeter/register.json"));
const {createMatcher}=load("klisjemeter/ahaKlisjebibliotek.js"),{measure}=load("klisjemeter/measure.js");
function blob(buffer){return crypto.createHash("sha1").update("blob "+buffer.length+"\0").update(buffer).digest("hex");}
function plain(html){assert.ok(!/&(?!(?:amp|lt|gt|quot|apos|nbsp);)[a-z#][\w#]*;/i.test(html),"unknown entity");return html.replace(/<[^>]*>/g,"").replace(/&(amp|lt|gt|quot|apos|nbsp);/g,(_,x)=>({amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" "})[x]).replace(/\s+/gu," ").trim();}
function extract(html){
 const body=html.split('<div class="av-prosa">');assert.equal(body.length,2);
 const parts=body[1].split('<section class="av-kilder-samlet"');assert.equal(parts.length,2);
 const p=[];let excluded=0;for(const m of parts[0].matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)){if(m[1]===' class="av-kilde-note"'){excluded++;continue}assert.equal(m[1],"","unclassified paragraph");p.push(plain(m[2]));}
 assert.equal(p.length+excluded,[...parts[0].matchAll(/<p(?:\s[^>]*)?>/g)].length);
 const title=html.match(/<h1>([\s\S]*?)<\/h1>/);assert.ok(title&&p.length);
 return {title:plain(title[1]),paragraphs:p,excluded};
}
function verify(){
 assert.equal(register.revision,snapshot.register_revision);assert.equal(blob(read("klisjemeter/register.json")),snapshot.register_blob);
 const entries=JSON.parse(read("Kulturhjul.json")).filter(x=>x.seksjon==="sprak"&&(x.date||x.dato)==="2026-12-05");
 assert.deepEqual(entries.map(x=>x.url).sort(),snapshot.articles.map(x=>x.path).sort());
 const matcher=createMatcher(register.entries),measureText=t=>{const r=measure(t,matcher);return {words:r.words,ids:Array.from(r.hits,h=>h.entry_id)};};
 for(const row of snapshot.articles){
  const bytes=read(row.path);assert.equal(blob(bytes),row.source_blob);
  const a=extract(bytes.toString("utf8")),parts=a.paragraphs.map(measureText),h=measureText(a.title);
  assert.equal(a.title,row.title);assert.equal(parts.length,row.paragraphs);assert.equal(a.excluded,row.excluded_source_notes);
  assert.equal(parts.reduce((n,p)=>n+p.words,0),row.body_words);assert.deepEqual(parts.flatMap(p=>p.ids),row.body_candidate_ids);
  assert.equal(h.words,row.headline_words);assert.deepEqual(h.ids,row.headline_candidate_ids);
 }
 const rows=snapshot.articles;assert.deepEqual(snapshot.summary,{articles:rows.length,paragraphs:rows.reduce((n,x)=>n+x.paragraphs,0),excluded_source_notes:rows.reduce((n,x)=>n+x.excluded_source_notes,0),body_words:rows.reduce((n,x)=>n+x.body_words,0),body_candidates:rows.reduce((n,x)=>n+x.body_candidate_ids.length,0),headline_words:rows.reduce((n,x)=>n+x.headline_words,0),headline_candidates:rows.reduce((n,x)=>n+x.headline_candidate_ids.length,0)});
 console.log("Egenkontroll: "+rows.length+" kildefiler og alle kandidatmålinger verifisert");
}
if(require.main===module)verify();
