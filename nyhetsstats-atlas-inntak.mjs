import {validateCandidates} from "./kategoriatlas-kandidater.mjs";
export const wheelNames=["Nyhetshjul.json","Kulturhjul.json","Sportshjul.json"];
const validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!Number.isNaN(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
const validPath=v=>typeof v==="string"&&/^artikler\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.html$/.test(v);
const text=v=>typeof v==="string"&&v.trim().length>0;
const route=(name,a)=>name==="Sportshjul.json"?"sportsstatistikk":name==="Kulturhjul.json"?(a.seksjon==="sprak"?"sprak-kommentar":"kunstatlas"):a.geografi==="innenriks"?"samfunnsatlas":"needs_editorial_routing";
export function buildNewsQueue(wheels,refs,candidates){
 validateCandidates(candidates,refs);
 const records=new Map();
 for(const name of wheelNames){
  if(!Array.isArray(wheels[name]))throw Error("missing_wheel:"+name);
  for(const a of wheels[name]){
   if(!validPath(a?.url)||!text(a.title)||!validDate(a.date))throw Error("invalid_article_metadata:"+name);
   if(name==="Nyhetshjul.json"&&!["innenriks","utenriks"].includes(a.geografi))throw Error("invalid_news_geography");
   const old=records.get(a.url);
   if(old&&(old.title!==a.title||old.date!==a.date))throw Error("conflicting_article_metadata:"+a.url);
   const item=old||{url:a.url,title:a.title,date:a.date,wheels:[],suggested_routes:[]};
   if(!item.wheels.includes(name))item.wheels.push(name);
   const suggested=route(name,a);if(!item.suggested_routes.includes(suggested))item.suggested_routes.push(suggested);
   records.set(a.url,item);
  }
 }
 const index=new Map(),counts=new Map();
 for(const a of refs)for(const e of a.entries){const list=index.get(e.url)||[];if(!list.includes(a.id))list.push(a.id);index.set(e.url,list);}
 for(const c of candidates.candidates){const url=c.related_article.url;counts.set(url,(counts.get(url)||0)+1);}
 const articles=[...records.values()].map(a=>{
  const atlas_ids=index.get(a.url)||[],candidate_count=counts.get(a.url)||0;
  const state=candidate_count?"has_pending_candidates":atlas_ids.length?"indexed_no_candidates":a.suggested_routes.every(r=>r==="sprak-kommentar")?"language_track":"awaiting_routing";
  return {...a,atlas_ids,candidate_count,state};
 }).sort((a,b)=>b.date.localeCompare(a.date)||a.url.localeCompare(b.url));
 const totals={articles:articles.length,indexed:articles.filter(a=>a.atlas_ids.length).length,with_candidates:articles.filter(a=>a.candidate_count).length,indexed_no_candidates:articles.filter(a=>a.state==="indexed_no_candidates").length,awaiting_routing:articles.filter(a=>a.state==="awaiting_routing").length,language_track:articles.filter(a=>a.state==="language_track").length,archived_refs:[...index.keys()].filter(u=>!records.has(u)).length};
 return {schema:"paradisavisa.atlas-intake.v1",scope:"current_editorial_wheels_only",articles,totals,policy:{suggestions_only:true,source_text_included:false,automatic_analysis:false,automatic_publication:false}};
}
export function filterNewsQueue(queue,{state="",route="",query=""}={}){
 const q=query.trim().toLocaleLowerCase("nb");
 return queue.articles.filter(a=>(!state||a.state===state)&&(!route||a.suggested_routes.includes(route)||a.atlas_ids.includes(route))&&(!q||a.title.toLocaleLowerCase("nb").includes(q)));
}
if(typeof document!=="undefined"&&document.getElementById("ns-intake-status")){
 const $=id=>document.getElementById(id),el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
 const load=async path=>{const r=await fetch(path);if(!r.ok)throw Error();return r.json();};
 const names={samfunnsatlas:"Samfunnsatlaset",kunstatlas:"Kunstatlaset",sportsstatistikk:"Sportsstatistikk",konfliktatlas:"Konfliktatlaset","sprak-kommentar":"Språk og kommentar",needs_editorial_routing:"Manuell fagplassering"};
 const labels={has_pending_candidates:"Har fagkandidater",indexed_no_candidates:"Indeksert – uten fagkandidater",language_track:"Språksporet",awaiting_routing:"Avventer fagplassering"};
 (async()=>{try{
  const [nw,kw,sw,refs,candidates]=await Promise.all([...wheelNames,"kategoriatlas-data.json","kategoriatlas-kandidater.json"].map(load));
  const queue=buildNewsQueue(Object.fromEntries(wheelNames.map((n,i)=>[n,[nw,kw,sw][i]])),refs,candidates);
  const t=queue.totals;
  for(const [label,n] of [["Artikler i hjulene",t.articles],["Med fagkandidater",t.with_candidates],["Indeksert uten kandidater",t.indexed_no_candidates],["Avventer fagplassering",t.awaiting_routing],["Eget språkspor",t.language_track]]){const card=el("section","");card.append(el("h3",label),el("p",n.toLocaleString("nb-NO")));$("ns-intake-kpis").append(card);}
  function render(){const list=filterNewsQueue(queue,{state:$("ns-intake-filter").value,query:$("ns-intake-query").value});const rows=$("ns-intake-rows");rows.replaceChildren();for(const a of list){const tr=el("tr",""),td=el("td",""),link=el("a",a.title);link.href=a.url;td.append(link);tr.append(td,el("td",a.date),el("td",labels[a.state]),el("td",a.atlas_ids.length?a.atlas_ids.map(x=>names[x]).join(", "):a.suggested_routes.map(x=>names[x]).join(", ")),el("td",a.candidate_count));rows.append(tr);}if(!list.length){const tr=el("tr",""),td=el("td","Ingen artikler i dette utvalget.");td.colSpan=5;tr.append(td);rows.append(tr);}$("ns-intake-status").textContent=list.length+" av "+t.articles+" artikler i gjeldende hjul. "+t.archived_refs+" atlasreferanser ligger utenfor hjulene og er bevart. Kandidater er ikke godkjent kunnskap.";}
  $("ns-intake-filter").addEventListener("change",render);$("ns-intake-query").addEventListener("input",render);render();
  $("ns-intake-export").disabled=false;$("ns-intake-export").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(queue,null,2)],{type:"application/json"})),a=el("a","");a.href=url;a.download="atlas-redaksjonsko.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 }catch{$("ns-intake-status").textContent="Køen kunne ikke beregnes. Ingen erstatningstall vises.";}})();
}
