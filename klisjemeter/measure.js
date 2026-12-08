// Measurement adapter for the versioned AHA matcher. Candidates are not confirmed clichés.
(function(root){
"use strict";
function measure(text,matcher){
  text=String(text??"");
  const words=Array.from(text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)).length;
  const hits=matcher(text).sort((a,b)=> (b.end-b.start)-(a.end-a.start)||a.start-b.start||a.entry_id.localeCompare(b.entry_id));
  const selected=[];
  for(const hit of hits){
    if(!selected.some(x=>hit.start<x.end&&hit.end>x.start)) selected.push({...hit,alternatives:hits.filter(x=>x.start<hit.end&&x.end>hit.start&&x.entry_id!==hit.entry_id).map(x=>x.entry_id).filter((v,i,a)=>a.indexOf(v)===i)});
  }
  selected.sort((a,b)=>a.start-b.start);
  return {words,hits:selected,density:words?100*selected.length/words:null};
}
function summarize(result,confirmed){
  const hits=result.hits.filter((_,i)=>confirmed.has(i));
  return {count:hits.length,unique:new Set(hits.map(h=>h.entry_id)).size,density:result.words?100*hits.length/result.words:null};
}
function rankArticles(rows,genre=""){
 return rows.filter(r=>(!genre||r.genre===genre)&&r.words>0&&Number.isFinite(r.confirmedDensity)).slice().sort((a,b)=>b.confirmedDensity-a.confirmedDensity||b.confirmedCount-a.confirmedCount||a.title.localeCompare(b.title,"nb"));
}
function safeHttps(value){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
const api={measure,summarize,rankArticles,safeHttps};
root.Klisjemeter=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
