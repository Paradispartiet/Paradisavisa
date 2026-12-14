import {validateCandidates} from "./kategoriatlas-kandidater.mjs";
import {validateSeries} from "./kategoriatlas-statistikk.mjs";
export function buildAtlasContext(refs,candidates,knowledge,statistics,atlasId=""){
 validateCandidates(candidates,refs);validateSeries(statistics,refs,candidates);
 if(knowledge?.schema!=="paradisavisa.atlas-knowledge.v1"||!Array.isArray(knowledge.records)||knowledge.records.some(r=>!refs.some(a=>a.id===r.atlas_id)||!Array.isArray(r.revisions)||!r.revisions.length))throw Error("invalid_knowledge");
 if(atlasId&&!refs.some(a=>a.id===atlasId))throw Error("unknown_atlas");
 const selected=id=>!atlasId||id===atlasId;
 const articles=refs.filter(a=>selected(a.id)).flatMap(a=>a.entries.map(e=>({atlas_id:a.id,title:e.title,url:new URL(e.url,"https://paradispartiet.github.io/Paradisavisa/").href,published_at:e.date,topic:e.topic})));
 const pending=candidates.candidates.filter(c=>selected(c.atlas_id)).map(c=>({id:c.id,atlas_id:c.atlas_id,title:c.title,summary:c.summary,topic:c.topic,status:c.status,aha_analysis:c.aha_analysis,sources:c.sources,related_candidates:c.related_candidates}));
 return {schema:"paradisavisa.aha-atlas-context.v1",source_app:"Paradisavisa",scope:atlasId||"all_atlases",status:"reference_context_only",article_references:articles,pending_candidates:pending,approved_records:knowledge.records.filter(r=>selected(r.atlas_id)),statistical_series:statistics.series.filter(s=>selected(s.atlas_id)),policy:{source_text_included:false,context_is_primary_evidence:false,auto_publish:false,personal_data_allowed:false},note:"Dette er redaksjonell kontekst, ikke primærkildetekst eller et ferdig AHA-resultat. Kandidater er ikke godkjent kunnskap. Kontroller originalkilder før analyse, og bevar skillet mellom observasjon og tolkning."};
}
if(typeof document!=="undefined"&&document.getElementById("ns-context-export")){
 const $=id=>document.getElementById(id),load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
 (async()=>{try{
 const data=await Promise.all(["kategoriatlas-data.json","kategoriatlas-kandidater.json","kategoriatlas-kunnskap.json","kategoriatlas-statistikk.json"].map(load));
 buildAtlasContext(...data);
 for(const a of data[0]){const o=document.createElement("option");o.value=a.id;o.textContent=a.name;$("ns-context-scope").append(o);}
 $("ns-context-export").disabled=false;$("ns-context-status").textContent="Klar for eksport av redaksjonell kontekst.";
 $("ns-context-export").addEventListener("click",()=>{try{const packet=buildAtlasContext(...data,$("ns-context-scope").value);const url=URL.createObjectURL(new Blob([JSON.stringify(packet,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="aha-atlas-kontekst-"+packet.scope+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000); }catch{$("ns-context-status").textContent="Eksport stoppet: ugyldig register."; }});
 }catch{$("ns-context-status").textContent="Kontekst utilgjengelig. Eksport er deaktivert.";}})();
}