import {validateCandidates,candidateAccess} from "../kategoriatlas-kandidater.mjs";
import {validateSeries} from "../kategoriatlas-statistikk.mjs";
import {sourceHash} from "./atlas-source-hash.mjs";

const cmp=(a,b)=>a<b?-1:a>b?1:0;
const sorted=values=>[...new Set(values)].sort(cmp);
// This is a preparation queue, not an evidence assessment or a model request.
export function buildReviewQueue(refs,registry,statistics,{limit=25,atlas=null,offset=0}={}){
 validateCandidates(registry,refs);validateSeries(statistics,refs,registry);
 if(!Number.isInteger(limit)||limit<1||limit>100)throw Error("invalid_review_limit");
 if(!Number.isSafeInteger(offset)||offset<0)throw Error("invalid_review_offset");
 if(atlas!==null&&!refs.some(r=>r.id===atlas))throw Error("invalid_review_atlas");
 const incoming=new Map(),seriesByCandidate=new Map();
 for(const c of registry.candidates)for(const id of c.related_candidates){
  if(!incoming.has(id))incoming.set(id,new Set());incoming.get(id).add(c.id);
 }
 for(const s of statistics.series)for(const id of new Set(s.related_candidates)){
  if(!seriesByCandidate.has(id))seriesByCandidate.set(id,[]);
  seriesByCandidate.get(id).push(s.id);
 }
 const selected=registry.candidates.filter(c=>!atlas||c.atlas_id===atlas);
 const items=selected.map(c=>{
  const access=candidateAccess(c),series_ids=sorted(seriesByCandidate.get(c.id)??[]);
  const relation_ids=sorted([...c.related_candidates,...(incoming.get(c.id)??[])]);
  const source_urls=sorted(c.sources.map(s=>s.url));
  const requires_source_recheck=access!=="access_documented";
  const metadata_only=c.id==="samfunnsatlas:nr-09174-omfang";
  const priority=requires_source_recheck?0:metadata_only?1:series_ids.length?2:3;
  return {candidate_id:c.id,atlas_id:c.atlas_id,title:c.title,topic:c.topic,summary:c.summary,
   candidate_sha256:sourceHash(JSON.stringify(c)),access,source_urls,series_ids,relation_ids,
   priority,metadata_only,state:"pending_evidence_review",aha_analysis:"not_run",
   required_checks:["retrieve_original_source","confirm_scope_and_version","check_claim_against_source","record_evidence_anchor","confirm_publication_rights",...(series_ids.length?["check_linked_series_units_periods_and_values"]:[])]};
 }).sort((a,b)=>a.priority-b.priority||b.series_ids.length-a.series_ids.length||b.relation_ids.length-a.relation_ids.length||cmp(a.candidate_id,b.candidate_id));
 const groups=new Map();
 for(const item of items)for(const url of item.source_urls){
  const key=JSON.stringify([item.atlas_id,url]);
  if(!groups.has(key))groups.set(key,{atlas_id:item.atlas_id,url,candidate_ids:[]});
  groups.get(key).candidate_ids.push(item.candidate_id);
 }
 const source_groups=[...groups.values()].map(g=>({...g,candidate_ids:sorted(g.candidate_ids)})).sort((a,b)=>cmp(a.atlas_id,b.atlas_id)||cmp(a.url,b.url));
 return {schema:"paradisavisa.atlas-review-queue.v1",scope:atlas??"all",totals:{candidates:items.length,source_groups:source_groups.length,distinct_source_urls:new Set(source_groups.map(g=>g.url)).size,linked_to_series:items.filter(x=>x.series_ids.length).length,source_recheck:items.filter(x=>x.priority===0).length,metadata_only:items.filter(x=>x.metadata_only).length},policy:{network_requests:false,paid_model_calls:false,automatic_approval:false,automatic_publication:false},offset,batch:items.slice(offset,offset+limit),next_offset:offset+limit<items.length?offset+limit:null,remaining:Math.max(0,items.length-offset-limit),source_groups};
}
