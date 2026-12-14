const $=id=>document.getElementById(id),el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
export function validateAtlas(atlas,queue,pilot){
 const valid=(condition,message)=>{if(!condition)throw Error(message);};
 valid(atlas?.schema===1&&atlas.kind==="paradisavisa.value-atlas"&&atlas.version==="value-atlas-v1"&&atlas.status==="method_pilot","Ukjent atlas");
 valid(atlas.policy?.automatic_scoring===false&&atlas.policy.retroactive_reclassification===false&&atlas.policy.person_classification===false&&atlas.policy.original_evidence_required===true,"Ugyldig metodepolitikk");
 valid(Array.isArray(atlas.families)&&Array.isArray(atlas.axes)&&atlas.families.length===4,"Ugyldige familier");
 const families=new Set(atlas.families.map(f=>f.id)),ids=new Set(atlas.axes.map(a=>a.id));
 valid(families.size===4&&ids.size===atlas.axes.length,"Duplisert ID");
 for(const a of atlas.axes)valid(families.has(a.family)&&typeof a.definition==="string"&&a.definition.length>=20&&typeof a.exclude==="string"&&a.exclude.length>=10&&Array.isArray(a.related)&&a.related.every(x=>ids.has(x)&&x!==a.id)&&((a.origin==="ideology-v1"&&a.status==="legacy_reference")||(a.origin==="value-atlas-v1"&&a.status==="candidate_method")),"Ugyldig akse");
 const newIds=new Set(atlas.axes.filter(a=>a.origin==="value-atlas-v1").map(a=>a.id));
 valid(atlas.axes.length===30&&newIds.size===16,"Ukjent akseversjon");
 valid(queue?.kind==="value-atlas-review-queue"&&queue.schema===1&&queue.version===atlas.version&&queue.status==="pending_original_review"&&queue.policy?.notes_are_evidence===false&&queue.policy.auto_reclassify===false&&queue.policy.score_included===false,"Ugyldig etterkontroll");
 valid(pilot?.method==="ideology-web-block-v1"&&pilot.rubric_blob===atlas.legacy_rubric_blob&&Array.isArray(pilot.articles),"Ukjent kildepilot");
 const rows=new Map(pilot.articles.flatMap(a=>a.annotations.filter(r=>r.status==="unknown").map(r=>[a.url+"#"+r.id,{r,a}])));
 valid(Array.isArray(queue.entries)&&queue.entries.length===rows.size,"Ufullstendig kø");
 const seen=new Set();
 for(const e of queue.entries){const k=e.url+"#"+e.annotation_id,src=rows.get(k);valid(src&&!seen.has(k)&&e.article_title===src.a.title&&e.source_line===src.r.source_line&&e.prior_note===src.r.note&&e.prior_status==="unknown"&&e.status==="pending_original_review"&&Array.isArray(e.suggested_axes)&&new Set(e.suggested_axes).size===e.suggested_axes.length&&e.suggested_axes.every(x=>newIds.has(x)),"Ugyldig køoppføring");seen.add(k);}
 return {axes:atlas.axes.length,newAxes:newIds.size,queue:queue.entries.length,suggested:queue.entries.filter(e=>e.suggested_axes.length).length};
}
if(typeof document!=="undefined")(async()=>{
 const status=$("va-status"),qs=$("va-queue-status");
 try{
 const load=async path=>{const r=await fetch(path,{credentials:"same-origin"});if(!r.ok)throw Error("Kilden utilgjengelig");return r.json();};
 const [atlas,queue,pilot]=await Promise.all(["medieobservatorium/verdiatlas-v1.json","medieobservatorium/verdiatlas-review-queue-v1.json","medieobservatorium/ideology-external-pilot-2026-12-14.json"].map(load));
 const counts=validateAtlas(atlas,queue,pilot),axisMap=new Map(atlas.axes.map(a=>[a.id,a.name]));
 const family=$("va-family"),origin=$("va-origin"),only=$("va-suggested");
 for(const f of atlas.families){const option=el("option",f.name);option.value=f.id;family.append(option);}
 function renderAxes(){const root=$("va-results");root.replaceChildren();for(const f of atlas.families.filter(f=>!family.value||family.value===f.id)){const rows=atlas.axes.filter(a=>a.family===f.id&&(!origin.value||a.origin===origin.value));if(!rows.length)continue;const group=el("section");group.append(el("h3",f.name),el("p",f.description));for(const a of rows){const card=el("details");card.append(el("summary",a.name),el("p",a.status==="legacy_reference"?"Opprinnelig referanse – V1 uendret":"Nytt metodeforslag – ikke kalibrert"),el("p",a.definition),el("p","Avgrensning: "+a.exclude));if(a.related.length)card.append(el("p","Beslektede akser: "+a.related.map(id=>axisMap.get(id)).join(" · ")));group.append(card);}root.append(group);}}
 function renderQueue(){const root=$("va-queue");root.replaceChildren();const rows=queue.entries.filter(e=>!only.checked||e.suggested_axes.length);for(const e of rows){const item=el("details"),url=new URL(e.url);if(url.protocol!=="https:"||url.username||url.password)throw Error("Ugyldig lenke");const link=el("a","Åpne originalkilde");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";item.append(el("summary",e.article_title+" · enhet "+e.annotation_id),el("p","Tidligere kodingsnotat: "+e.prior_note),el("p",e.suggested_axes.length?"Mulige akser: "+e.suggested_axes.map(id=>axisMap.get(id)).join(" · "):"Ingen ny akse foreslått fra notatet alene."),el("p",e.reason),link);root.append(item);}qs.textContent=rows.length+" viste enheter. Alle avventer originalkontroll.";}
 family.addEventListener("change",renderAxes);origin.addEventListener("change",renderAxes);only.addEventListener("change",renderQueue);renderAxes();renderQueue();status.textContent=counts.axes+" akser · "+counts.newAxes+" nye metodeforslag. "+counts.queue+" uavklarte enheter, "+counts.suggested+" med mulige nye akser.";
 }catch{$("va-results").replaceChildren();$("va-queue").replaceChildren();status.textContent="Verdiatlaset kunne ikke valideres. Ingen erstatningstall vises.";qs.textContent="Etterkontroll utilgjengelig.";}
})();
