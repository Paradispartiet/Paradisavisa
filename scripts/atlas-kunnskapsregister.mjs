import {createHash} from "node:crypto";
import {prepareSource} from "./aha-redaksjonsbro.mjs";
const hash=s=>createHash("sha256").update(s,"utf8").digest("hex");
const ensure=(ok,msg)=>{if(!ok)throw new Error(msg);};
const nonempty=(s,max)=>typeof s==="string"&&s.trim().length>0&&s.length<=max;
const hex=s=>typeof s==="string"&&/^[a-f0-9]{64}$/.test(s);
const slug=s=>typeof s==="string"&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)&&s.length<=96;
const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const atlasIds=new Set(["konfliktatlas","samfunnsatlas","kunstatlas","sportsstatistikk"]);
const kinds=new Map([["entities",new Set(["source_mention"])],["concepts",new Set(["source_mention"])],["propositions",new Set(["source_claim","interpretation","inference"])],["relations",new Set(["source_explicit","interpretation","inference"])]]);
const allowedTypes=new Set(["source_observation","attributed_claim","editorial_interpretation"]);
function https(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!u.hash;}catch{return false;}}
function classification(candidate){
 if(candidate.epistemic_status==="source_claim")return "attributed_claim";
 if(["interpretation","inference"].includes(candidate.epistemic_status))return "editorial_interpretation";
 return "source_observation";
}
export function emptyRegister(){return {schema:"paradisavisa.atlas-knowledge.v1",records:[]};}
export function validateRegister(reg){
 ensure(reg?.schema==="paradisavisa.atlas-knowledge.v1"&&Array.isArray(reg.records),"invalid_register");
 const ids=new Set(),used=new Set();
 for(const record of reg.records){
  ensure(atlasIds.has(record.atlas_id)&&slug(record.key)&&record.id===record.atlas_id+":"+record.key&&!ids.has(record.id),"invalid_or_duplicate_record");
  ids.add(record.id);ensure(Array.isArray(record.revisions)&&record.revisions.length>0,"missing_revisions");
  for(let i=0;i<record.revisions.length;i++){
   const r=record.revisions[i],source=r?.source;
   ensure(r.version===i+1&&r.supersedes===(i===0?null:i)&&allowedTypes.has(r.classification),"broken_revision_chain");
   ensure(nonempty(r.title,240)&&nonempty(r.summary,1600)&&nonempty(r.topic,120)&&nonempty(r.review_note,1000)&&nonempty(r.reviewer,120)&&date(r.reviewed_at),"invalid_review");
   ensure(https(source?.url)&&hex(source.sha256)&&date(source.published_at)&&nonempty(source.title,240)&&r.reviewed_at>=source.published_at,"invalid_source");
   ensure(hex(r.candidate_id)&&nonempty(r.analysis?.model,240)&&nonempty(r.analysis?.response_id,240)&&r.analysis.contract==="aha_semantic_model_contract_v1","missing_provenance");
   const fingerprint=[record.atlas_id,source.url,r.candidate_id].join("|");
   ensure(!used.has(fingerprint),"duplicate_candidate");used.add(fingerprint);
   ensure(Array.isArray(r.evidence)&&r.evidence.length>=1&&r.evidence.length<=3&&r.evidence.every(a=>Number.isInteger(a.start_utf16)&&Number.isInteger(a.end_utf16)&&a.start_utf16>=0&&a.end_utf16>a.start_utf16&&a.end_utf16-a.start_utf16<=320&&hex(a.sha256)&&typeof a.ambiguous==="boolean"),"invalid_evidence");
   ensure(Array.isArray(r.links)&&new Set(r.links).size===r.links.length&&r.links.every(v=>typeof v==="string"&&v!==record.id),"invalid_links");
   if(i>0)ensure(r.reviewed_at>=record.revisions[i-1].reviewed_at,"review_date_regression");
  }
 }
 for(const record of reg.records)for(const rev of record.revisions)ensure(rev.links.every(id=>ids.has(id)),"unknown_related_record");
 return reg;
}
export function approveCandidate(register,rawSource,packet,decision){
 validateRegister(register);
 const source=prepareSource(rawSource);
 ensure(packet?.schema==="paradisavisa.aha-review.v1"&&packet.status==="pending_editorial_review"&&packet.atlas_id===source.atlas_id&&packet.source?.sha256===source.sha256&&packet.source.url===source.url&&packet.source.title===source.title&&packet.source.published_at===source.published_at,"packet_source_mismatch");
 ensure(packet.policy?.automatic_publication===false&&packet.policy.canonical_write===false&&packet.policy.personal_chamber_write===false,"unsafe_packet");
 ensure(decision?.schema==="paradisavisa.atlas-review-decision.v1"&&decision.action==="approve"&&decision.evidence_checked===true&&decision.publication_rights_confirmed===true,"explicit_editorial_approval_required");
 const matches=Array.isArray(packet.candidates)?packet.candidates.filter(c=>c.id===decision.candidate_id):[];
 ensure(matches.length===1,"candidate_not_unique");
 const c=matches[0];ensure(c.status==="pending_editorial_review"&&kinds.get(c.type)?.has(c.epistemic_status)&&["high","medium","low"].includes(c.confidence),"candidate_not_eligible");
 ensure(Array.isArray(c.evidence)&&c.evidence.length>=1&&c.evidence.length<=3,"missing_evidence");
 for(const a of c.evidence){
  ensure(Number.isInteger(a.start_utf16)&&Number.isInteger(a.end_utf16)&&a.start_utf16>=0&&a.end_utf16<=source.text.length&&a.end_utf16>a.start_utf16&&a.end_utf16-a.start_utf16<=320,"invalid_anchor");
  const quote=source.text.slice(a.start_utf16,a.end_utf16);
  ensure(hash(quote)===a.sha256&&a.ambiguous===(source.text.indexOf(quote)!==source.text.lastIndexOf(quote)),"anchor_mismatch");
 }
 ensure(c.id===hash(JSON.stringify([source.sha256,c.type,c.value,c.epistemic_status,c.evidence])),"candidate_identity_mismatch");
 ensure(decision.classification===classification(c),"epistemic_promotion_blocked");
 ensure(slug(decision.record_key)&&Number.isInteger(decision.expected_version)&&decision.expected_version>=0,"invalid_record_key_or_version");
 const next=structuredClone(register);
 const id=source.atlas_id+":"+decision.record_key;
 let record=next.records.find(r=>r.id===id);
 if(!record){record={id,atlas_id:source.atlas_id,key:decision.record_key,revisions:[]};next.records.push(record);}
 const n=record.revisions.length;ensure(n===decision.expected_version,"revision_conflict");
 const r={version:n+1,supersedes:n||null,title:decision.title,summary:decision.summary,topic:decision.topic,classification:decision.classification,review_note:decision.review_note,reviewer:decision.reviewer,reviewed_at:decision.reviewed_at,source:{title:source.title,url:source.url,published_at:source.published_at,sha256:source.sha256},candidate_id:c.id,analysis:{contract:packet.analysis?.contract,model:packet.analysis?.model,response_id:packet.analysis?.response_id},evidence:c.evidence.map(a=>({start_utf16:a.start_utf16,end_utf16:a.end_utf16,sha256:a.sha256,ambiguous:a.ambiguous})),links:decision.links??[]};
 record.revisions.push(r);
 return validateRegister(next);
}
