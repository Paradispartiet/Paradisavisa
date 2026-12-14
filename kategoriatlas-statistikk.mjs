export function validateSeries(reg,refs,candidates){
 if(reg?.schema!=="paradisavisa.atlas-statistics.v1"||!Array.isArray(reg.series))throw Error("invalid_series");
 const ids=new Set(),candidateIds=new Set(candidates.candidates.map(c=>c.id));
 for(const s of reg.series){
 if(typeof s.id!=="string"||!/^[a-z0-9-]+$/.test(s.id)||ids.has(s.id)||!refs.some(r=>r.id===s.atlas_id)||![s.title,s.unit,s.coverage,s.source?.publisher,s.source?.reference].every(v=>typeof v==="string"&&v.trim()))throw Error("invalid_series_identity");
 ids.add(s.id);
 for(const url of [s.source.url,...(s.source.additional_url?[s.source.additional_url]:[])]){const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password)throw Error("invalid_source");}
 if(!["table_text","official_search_excerpt"].includes(s.source.access)||!/^\d{4}-\d{2}-\d{2}$/.test(s.source.checked_at)||!Array.isArray(s.points)||!s.points.length)throw Error("invalid_series_source");
 let last=0;for(const p of s.points){if(!Number.isInteger(p.year)||p.year<=last||!Number.isFinite(p.value)||p.value<0)throw Error("invalid_series_point");last=p.year;}
 if(!Array.isArray(s.related_candidates)||!s.related_candidates.length||!s.related_candidates.every(id=>candidateIds.has(id)&&id.startsWith(s.atlas_id+":")))throw Error("invalid_series_link");
 }return reg;
}
if(typeof document!=="undefined"&&document.getElementById("atlas-series-status")){
 const $=id=>document.getElementById(id),el=(tag,v)=>{const n=document.createElement(tag);n.textContent=v;return n;},load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
 (async()=>{try{
 const [data,refs,candidates]=await Promise.all(["kategoriatlas-statistikk.json","kategoriatlas-data.json","kategoriatlas-kandidater.json"].map(load));validateSeries(data,refs,candidates);
 const list=document.body.dataset.atlas?data.series.filter(s=>s.atlas_id===document.body.dataset.atlas):data.series;
 $("atlas-series-status").textContent=list.length+" dokumenterte historiske serier · "+list.reduce((n,s)=>n+s.points.length,0)+" datapunkter. Ikke løpende oppdatering.";
 for(const s of list){const card=el("section",""),h=el("h3",s.title);card.append(h,el("p",s.coverage+" Enhet: "+s.unit+"."));const table=el("table",""),caption=el("caption",s.title+" ("+s.unit+")"),head=el("thead",""),hr=el("tr","");hr.append(el("th","År"),el("th","Verdi"));head.append(hr);table.append(caption,head);const body=el("tbody","");for(const p of s.points){const tr=el("tr","");tr.append(el("td",p.year),el("td",p.value.toLocaleString("nb-NO")));body.append(tr);}table.append(body);const wrap=el("div","");wrap.style.overflowX="auto";wrap.append(table);card.append(wrap);const a=el("a",s.source.publisher+" – "+s.source.reference);a.href=s.source.url;card.append(a,el("p","Kontrollert "+s.source.checked_at+" · "+(s.source.access==="table_text"?"kildetabell":"offisielt søkeutdrag, fulltekst ikke tilgjengelig")));if(s.source.additional_url){const b=el("a","Supplerende kilde");b.href=s.source.additional_url;card.append(b);}const links=el("ul","");for(const id of s.related_candidates){const c=candidates.candidates.find(v=>v.id===id),li=el("li",""),a=el("a",c.title);a.href=c.atlas_id+".html#kandidat-"+c.key;li.append(a);links.append(li);}card.append(links);$("atlas-series-results").append(card);}
 }catch{$("atlas-series-status").textContent="Statistikk kunne ikke lastes. Ingen erstatningstall vises.";}})();
}