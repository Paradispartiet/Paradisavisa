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
function searchTerms(query=""){
 return String(query).normalize("NFC").toLocaleLowerCase("nb").trim().split(/\s+/u).filter(Boolean);
}
function matchesTerms(parts,terms){
 const haystack=parts.filter(v=>v!=null).join(" ").normalize("NFC").toLocaleLowerCase("nb");
 return terms.every(term=>haystack.includes(term));
}
function pointSearchParts(e,register){
 const entry=register?.get(e.entry_id);
 return [e.display,e.entry_id,e.date,e.year,e.kind,e.note,entry?.expression,...(entry?.variants||[]),...e.sources.flatMap(s=>[s.title,s.evidence])];
}
function filterJourneys(data,query="",register){
 const terms=searchTerms(query),points=new Map(data.entries.map(e=>[e.id,e]));
 return (data.journeys||[]).filter(j=>matchesTerms([j.title,j.description,...j.steps.flatMap(s=>{const e=points.get(s.point_id);return [s.role,...(e?pointSearchParts(e,register):[])];})],terms)).slice().sort((a,b)=>a.title.localeCompare(b.title,"nb"));
}
function paginateTimeline(data,era="",family="",page=0,query="",provenance="",register){
 const families=data.families||[],selected=families.find(f=>f.id===family),tagged=new Set(families.flatMap(f=>f.entry_ids));
 const terms=searchTerms(query);
 const visible=data.entries.filter(e=>(!era||e.period===era)&&(!family||(family==="untagged"?!tagged.has(e.entry_id):selected?.entry_ids.includes(e.entry_id)))&&(!provenance||(provenance==="research"?e.sources.some(s=>s.provenance==="timeline_research"):provenance==="aha"?!e.sources.some(s=>s.provenance==="timeline_research"):false))&&matchesTerms(pointSearchParts(e,register),terms));
 const pageSize=20,pageCount=Math.max(1,Math.ceil(visible.length/pageSize)),index=Math.min(pageCount-1,Math.max(0,Number.isInteger(page)?page:0));
 return {total:visible.length,unique:new Set(visible.map(e=>e.entry_id)).size,index,pageCount,items:visible.slice(index*pageSize,(index+1)*pageSize)};
}
// Descriptive sample statistics: never a population estimate or automatic media ranking.
function comparisonStats(rows,{genre="",period="month",revision=""}={}){
 if(!["day","week","month"].includes(period))throw new Error("Ugyldig tidsinndeling");
 if(!genre||!revision)return [];
 const groups=new Map(),seen=new Set();
 for(const r of rows){
  if(r.genre!==genre||r.revision!==revision)continue;
  const url=safeHttps(r.url),date=typeof r.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?new Date(r.date+"T00:00:00Z"):null;
  if(!url||!date||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==r.date||typeof r.medium!=="string"||!r.medium.trim()||!Number.isSafeInteger(r.words)||r.words<=0||!Number.isSafeInteger(r.candidates)||!Number.isSafeInteger(r.confirmedCount)||r.confirmedCount<0||r.candidates<r.confirmedCount||r.candidates>r.words)continue;
  const canonical=new URL(url);canonical.hash="";
  if(seen.has(canonical.href))continue;seen.add(canonical.href);
  let start=r.date;
  if(period==="week"){date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);start=date.toISOString().slice(0,10);}
  if(period==="month")start=r.date.slice(0,7);
  const medium=r.medium.trim(),key=JSON.stringify([start,medium]);
  const g=groups.get(key)||{period:start,medium,genre,revision,articles:0,words:0,candidates:0,confirmed:0};
  g.articles++;g.words+=r.words;g.candidates+=r.candidates;g.confirmed+=r.confirmedCount;groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,density:100*g.confirmed/g.words})).sort((a,b)=>b.period.localeCompare(a.period)||a.medium.localeCompare(b.medium,"nb"));
}
// Separate explicitly attributed fields; blank lines separate noncontiguous excerpts.
function measureSegments(text,matcher){
 text=String(text??"");
 let words=0,hits=[],start=0;
 function append(end){const part=measure(text.slice(start,end),matcher);words+=part.words;hits.push(...part.hits.map(h=>({...h,start:h.start+start,end:h.end+start})));}
 for(const gap of text.matchAll(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g)){append(gap.index);start=gap.index+gap[0].length;}
 append(text.length);
 return {words,hits,density:words?100*hits.length/words:null};
}
function measureArticle(fields,matcher){
 return Object.fromEntries(["editorial","quotes","headline"].map(key=>[key,measureSegments(fields[key],matcher)]));
}
function summarizeArticle(article,confirmed={}){
 return Object.fromEntries(["editorial","quotes","headline"].map(key=>[key,{words:article[key].words,candidates:article[key].hits.length,...summarize(article[key],confirmed[key]||new Set())}]));
}
const api={measure,summarize,rankArticles,safeHttps,paginateTimeline,filterJourneys,comparisonStats,measureSegments,measureArticle,summarizeArticle};
root.Klisjemeter=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
