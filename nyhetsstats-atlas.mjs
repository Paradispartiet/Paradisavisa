import {validateCandidates,sourceAccessOverview} from "./kategoriatlas-kandidater.mjs";
export function atlasOverview(refs,candidates,knowledge){
 validateCandidates(candidates,refs);
 if(knowledge?.schema!=="paradisavisa.atlas-knowledge.v1"||!Array.isArray(knowledge.records))throw Error("invalid_knowledge_register");
 const ids=new Set(refs.map(a=>a.id));if(ids.size!==refs.length||knowledge.records.some(r=>!ids.has(r.atlas_id)||!Array.isArray(r.revisions)||!r.revisions.length)||new Set(knowledge.records.map(r=>r.id)).size!==knowledge.records.length)throw Error("invalid_atlas_identity");
 const rows=refs.map(a=>{const c=candidates.candidates.filter(v=>v.atlas_id===a.id),k=knowledge.records.filter(v=>v.atlas_id===a.id);return {id:a.id,name:a.name,category:a.category,articles:new Set(a.entries.map(e=>e.url)).size,candidates:c.length,approved:k.length,revisions:k.reduce((n,r)=>n+r.revisions.length,0),links:c.reduce((n,r)=>n+r.related_candidates.length,0),sources:new Set(c.flatMap(r=>r.sources.map(s=>s.url))).size,analyzed:c.filter(r=>r.aha_analysis==="completed").length};});
 const totals=Object.fromEntries(["articles","candidates","approved","revisions","links","analyzed"].map(k=>[k,rows.reduce((n,r)=>n+r[k],0)]));
 totals.uniqueArticles=new Set(refs.flatMap(a=>a.entries.map(e=>e.url))).size;
 totals.uniqueSources=new Set(candidates.candidates.flatMap(c=>c.sources.map(s=>s.url))).size;
 totals.crossAtlasLinks=candidates.candidates.reduce((n,c)=>n+c.related_candidates.filter(id=>!id.startsWith(c.atlas_id+":")).length,0);
 return {rows,totals};
}
if(typeof document!=="undefined"&&document.getElementById("ns-atlas-status")){
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
 (async()=>{try{
 const [refs,candidates,knowledge]=await Promise.all(["kategoriatlas-data.json","kategoriatlas-kandidater.json","kategoriatlas-kunnskap.json"].map(load));const {rows,totals}=atlasOverview(refs,candidates,knowledge);
 for(const [label,n] of [["Unike artikkelreferanser",totals.uniqueArticles],["Kildekandidater",totals.candidates],["Godkjente fagoppføringer",totals.approved],["Unike kildelenker",totals.uniqueSources],["Registrerte fagkoblinger",totals.links],["Koblinger på tvers av atlas",totals.crossAtlasLinks]]){const card=el("section","");card.append(el("h3",label),el("p",n.toLocaleString("nb-NO")));$("ns-atlas-kpis").append(card);}
 for(const r of rows){const tr=el("tr",""),cell=el("td",""),link=el("a",r.name);link.href=r.id+".html";cell.append(link);tr.append(cell);for(const v of [r.articles,r.candidates,r.approved,r.revisions,r.links,r.sources])tr.append(el("td",v));$("ns-atlas-rows").append(tr);}
 const access=sourceAccessOverview(candidates,refs);
 if($("ns-access-rows")){
 for(const row of access.rows){const tr=el("tr",""),cell=el("td",""),link=el("a",row.name);link.href=row.id+".html#candidate-heading";cell.append(link);tr.append(cell);for(const n of [row.excerpt_recheck,row.access_unspecified,row.access_documented,row.total])tr.append(el("td",n));$("ns-access-rows").append(tr);}
 const tr=el("tr","");tr.append(el("th","Totalt"));for(const n of [access.totals.excerpt_recheck,access.totals.access_unspecified,access.totals.access_documented,access.totals.total])tr.append(el("td",n));$("ns-access-rows").append(tr);
 $("ns-access-status").textContent="Alle kandidater er med; kategoriene beskriver registrert tilgang, ikke faglig godkjenning.";
 }
 $("ns-atlas-status").textContent="Beregnet fra atlasenes egne registre. Kildekandidater er ikke godkjente fagoppføringer. Kildelenker er URL-er, ikke nødvendigvis uavhengige kilder.";
 }catch{$("ns-atlas-status").textContent="Atlasoversikten kunne ikke lastes. Ingen erstatningstall vises.";}})();
}
