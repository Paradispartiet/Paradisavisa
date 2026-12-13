import {createHash} from "node:crypto";
const atlases=new Set(["konfliktatlas","samfunnsatlas","kunstatlas","sportsstatistikk"]);
const hash=s=>createHash("sha256").update(s,"utf8").digest("hex");
const nonempty=(s,max)=>typeof s==="string"&&s.trim().length>0&&s.length<=max;
function requireThat(ok,message){if(!ok)throw new Error(message);}
export function prepareSource(input){
 requireThat(input?.schema==="paradisavisa.editorial-source.v1"&&atlases.has(input.atlas_id),"invalid_source_schema");
 requireThat(input.rights_confirmed===true&&input.public_editorial_only===true,"rights_or_editorial_scope_missing");
 requireThat(nonempty(input.title,240)&&nonempty(input.text,8000),"full_source_required_max_8000");
 requireThat(typeof input.published_at==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(input.published_at)&&!isNaN(Date.parse(input.published_at))&&new Date(input.published_at).toISOString().slice(0,10)===input.published_at,"invalid_publication_date");
 const url=new URL(input.url);
 requireThat(url.protocol==="https:"&&!url.username&&!url.password&&!url.hash,"invalid_source_url");
 return {atlas_id:input.atlas_id,title:input.title,url:url.href,published_at:input.published_at,text:input.text,sha256:hash(input.text)};
}
export function buildRequest(source){return {format:"aha_semantic_model_output_v1",text:source.text,context:{source_app:"Paradisavisa",scope:"public_editorial",atlas_id:source.atlas_id,source_url:source.url,source_sha256:source.sha256}};}
export function reviewPacket(source,response){
 requireThat(response?.ok===true&&response.schema==="aha_semantic_model_contract_v1"&&response.analysis?.schema==="aha_semantic_model_output_v1","invalid_aha_response");
 requireThat(nonempty(response.model,240)&&nonempty(response.response_id,240),"missing_analysis_provenance");
 const policy=response.policy;
 requireThat(["source_text_returned","canonical_write","persistent_write","meta_write","synthesis_allowed"].every(k=>policy?.[k]===false),"unsafe_aha_policy");
 const analysis=response.analysis, candidates=[];
 const groups={entities:16,concepts:20,propositions:16,relations:20,unresolved_inferences:10};
 const allowedConfidence=new Set(["high","medium","low"]);
 const relations=new Set(["associated_with","part_of","influences","causes","supports","contradicts","explains","precedes","other"]);
 for(const [type,max] of Object.entries(groups)){
  requireThat(Array.isArray(analysis[type])&&analysis[type].length<=max,"invalid_"+type);
  for(const item of analysis[type]){
   requireThat(item&&allowedConfidence.has(item.confidence),"invalid_confidence");
   requireThat(Array.isArray(item.evidence_quotes)&&item.evidence_quotes.length>=1&&item.evidence_quotes.length<=3,"missing_evidence");
   const anchors=item.evidence_quotes.map(quote=>{requireThat(nonempty(quote,320)&&source.text.includes(quote),"evidence_not_in_source");const start=source.text.indexOf(quote);return {start_utf16:start,end_utf16:start+quote.length,sha256:hash(quote),ambiguous:source.text.indexOf(quote,start+1)!==-1};});
   let value,epistemic_status;
   if(type==="entities"||type==="concepts"){
    requireThat(nonempty(item.source_surface,180)&&source.text.includes(item.source_surface)&&nonempty(item.canonical_label,180),"invalid_source_surface");
    if(type==="entities")requireThat(["person","organization","place","work","event","other"].includes(item.entity_type),"invalid_entity_type");
    value={label:item.canonical_label,...(type==="entities"?{entity_type:item.entity_type}:{})};epistemic_status="source_mention";
   }else if(type==="relations"){
    requireThat(relations.has(item.relation_type)&&["source_explicit","interpretation","inference"].includes(item.epistemic_status)&&nonempty(item.from_label,180)&&nonempty(item.to_label,180),"invalid_relation");
    value={from:item.from_label,to:item.to_label,relation:item.relation_type};epistemic_status=item.epistemic_status;
   }else{
    requireThat(nonempty(item.text,800),"invalid_proposition");
    if(type==="propositions"){requireThat(["source_claim","interpretation","inference"].includes(item.kind),"invalid_proposition_kind");if(item.kind==="source_claim")requireThat(source.text.includes(item.text),"claim_not_in_source");}
    value={text:item.text};epistemic_status=type==="unresolved_inferences"?"unresolved":item.kind;
   }
   const id=hash(JSON.stringify([source.sha256,type,value,epistemic_status,anchors]));
   candidates.push({id,type,value,epistemic_status,confidence:item.confidence,evidence:anchors,status:"pending_editorial_review"});
  }
 }
 return {schema:"paradisavisa.aha-review.v1",atlas_id:source.atlas_id,source:{title:source.title,url:source.url,published_at:source.published_at,sha256:source.sha256},analysis:{contract:response.schema,model:response.model,response_id:response.response_id},status:"pending_editorial_review",candidates:[...new Map(candidates.map(c=>[c.id,c])).values()],policy:{automatic_publication:false,canonical_write:false,personal_chamber_write:false}};
}
export async function analyzeEditorialSource(input,{baseUrl,fetchImpl=globalThis.fetch,allowPaidRequest=false,timeoutMs=45000}={}){
 const source=prepareSource(input);
 requireThat(allowPaidRequest===true,"explicit_paid_request_required");
 const endpoint=new URL(baseUrl);
 requireThat(endpoint.protocol==="https:"&&!endpoint.username&&!endpoint.password&&!endpoint.search&&!endpoint.hash&&endpoint.pathname==="/","explicit_https_engine_base_required");
 const r=await fetchImpl(new URL("/api/aha-agent/semantic-document",endpoint),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(buildRequest(source)),signal:AbortSignal.timeout(timeoutMs),redirect:"error"});
 requireThat(r.ok,"aha_http_"+r.status);
 return reviewPacket(source,await r.json());
}
