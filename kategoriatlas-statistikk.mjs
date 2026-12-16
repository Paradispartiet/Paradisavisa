// Legacy annual records retain {year,value}; subannual records use ISO-like period keys.
export function seriesFrequency(s){return s.frequency===undefined?"annual":s.frequency;}
export function periodLabel(s,p){const f=seriesFrequency(s);if(f==="annual")return String(p.year);if(f==="monthly")return p.period;return p.period.slice(6)+". kvartal "+p.period.slice(0,4);}
export function selectSeries(series,frequency=""){return series.filter(s=>!frequency||seriesFrequency(s)===frequency);}
function periodOrdinal(s,p){const f=seriesFrequency(s);if(f==="annual"){if(Object.hasOwn(p,"period")||!Number.isInteger(p.year)||p.year<1||p.year>9999)throw Error("invalid_series_point");return p.year;}if(Object.hasOwn(p,"year")||typeof p.period!=="string")throw Error("invalid_series_point");const m=(f==="monthly"?/^([0-9]{4})-(0[1-9]|1[0-2])$/:/^([0-9]{4})-Q([1-4])$/).exec(p.period);if(!m||Number(m[1])<1)throw Error("invalid_series_point");return Number(m[1])*12+Number(m[2]);}
export function validateSeries(reg,refs,candidates){
 if(reg?.schema!=="paradisavisa.atlas-statistics.v1"||!Array.isArray(reg.series))throw Error("invalid_series");
 const ids=new Set(),candidateIds=new Set(candidates.candidates.map(c=>c.id));
 for(const s of reg.series){
 if(typeof s.id!=="string"||!/^[a-z0-9-]+$/.test(s.id)||ids.has(s.id)||!refs.some(r=>r.id===s.atlas_id)||![s.title,s.unit,s.coverage,s.source?.publisher,s.source?.reference].every(v=>typeof v==="string"&&v.trim()))throw Error("invalid_series_identity");
 ids.add(s.id);
 for(const url of [s.source.url,...(s.source.additional_url?[s.source.additional_url]:[])]){const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password)throw Error("invalid_source");}
 if(!["table_text","full_text","official_search_excerpt"].includes(s.source.access)||!/^\d{4}-\d{2}-\d{2}$/.test(s.source.checked_at)||!Array.isArray(s.points)||!s.points.length)throw Error("invalid_series_source");
 const frequency=seriesFrequency(s);if(!["annual","monthly","quarterly"].includes(frequency)||!(s.value_domain===undefined||s.value_domain==="nonnegative"||s.value_domain==="signed"))throw Error("invalid_series_frequency_or_domain");
 let last=0;for(const p of s.points){const order=periodOrdinal(s,p);if(order<=last||!Number.isFinite(p.value)||(p.value<0&&s.value_domain!=="signed"))throw Error("invalid_series_point");last=order;}
 if(!Array.isArray(s.related_candidates)||!s.related_candidates.length||!s.related_candidates.every(id=>candidateIds.has(id)&&id.startsWith(s.atlas_id+":")))throw Error("invalid_series_link");
 }return reg;
}
if(typeof document!=="undefined"&&document.getElementById("atlas-series-status")){
 const $=id=>document.getElementById(id),el=(tag,v)=>{const n=document.createElement(tag);n.textContent=v;return n;},load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
 (async()=>{try{
 const [data,refs,candidates]=await Promise.all(["kategoriatlas-statistikk.json","kategoriatlas-data.json","kategoriatlas-kandidater.json"].map(load));validateSeries(data,refs,candidates);
 const all=document.body.dataset.atlas?data.series.filter(s=>s.atlas_id===document.body.dataset.atlas):data.series;
 const filter=el("select","");filter.id="atlas-series-frequency";const label=el("label","Tidsoppløsning ");for(const [value,name] of [["","Alle"],["annual","År"],["quarterly","Kvartal"],["monthly","Måned"]]){const o=el("option",name);o.value=value;filter.append(o);}label.append(filter);$("atlas-series-status").before(label);
 function render(){const list=selectSeries(all,filter.value);$("atlas-series-results").replaceChildren();
 $("atlas-series-status").textContent=list.length+" dokumenterte historiske serier · "+list.reduce((n,s)=>n+s.points.length,0)+" datapunkter. Ikke løpende oppdatering.";
 for(const s of list){const card=el("section",""),h=el("h3",s.title);card.append(h,el("p",s.coverage+" Enhet: "+s.unit+"."));const table=el("table",""),caption=el("caption",s.title+" ("+s.unit+")"),head=el("thead",""),hr=el("tr","");hr.append(el("th",seriesFrequency(s)==="annual"?"År":seriesFrequency(s)==="monthly"?"Måned":"Kvartal"),el("th","Verdi"));head.append(hr);table.append(caption,head);const body=el("tbody","");for(const p of s.points){const tr=el("tr","");tr.append(el("td",periodLabel(s,p)),el("td",p.value.toLocaleString("nb-NO")));body.append(tr);}table.append(body);const wrap=el("div","");wrap.style.overflowX="auto";wrap.append(table);card.append(wrap);const a=el("a",s.source.publisher+" – "+s.source.reference);a.href=s.source.url;card.append(a,el("p","Kontrollert "+s.source.checked_at+" · "+(s.source.access==="table_text"?"kildetabell":s.source.access==="full_text"?"fulltekst":"offisielt søkeutdrag, fulltekst ikke tilgjengelig")));if(s.source.additional_url){const b=el("a","Supplerende kilde");b.href=s.source.additional_url;card.append(b);}const links=el("ul","");for(const id of s.related_candidates){const c=candidates.candidates.find(v=>v.id===id),li=el("li",""),a=el("a",c.title);a.href=c.atlas_id+".html#kandidat-"+c.key;li.append(a);links.append(li);}card.append(links);$("atlas-series-results").append(card);}
 }filter.addEventListener("change",render);render();
 }catch{$("atlas-series-status").textContent="Statistikk kunne ikke lastes. Ingen erstatningstall vises.";}})();
}