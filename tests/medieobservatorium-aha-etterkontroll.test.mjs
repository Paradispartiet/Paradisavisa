import assert from "node:assert/strict";
import {validateTrialImport,reviewItems,reviewCandidate,validateReviews} from "../medieobservatorium/aha-ideologi-etterkontroll.mjs";
const text="Et normativt utsagn om frihet.";
const c={id:"test-1",url:"https://example.org/artikkel",source_blob:"a".repeat(40),sha256:"b".repeat(64),text,units:[{id:4,source_paragraph:7,text,manual_status:"value"}]};
const item={id:1,kind:"inference",text:"Konstruert forslag om frihet.",confidence:"medium",evidence:["utsagn om frihet"],status:"candidate_only",paragraph:1,article_paragraph:4,source_paragraph:7,manual_status:"value"};
const r={chunk_id:c.id,source:{url:c.url,blob:c.source_blob,sha256:c.sha256},model:"fixture",response_id:"test",status:"pending_editorial_review",mapped:[item],unmapped:[],relations:[{relation_type:"associated_with",from_label:"frihet",to_label:"norm",epistemic_status:"interpretation",evidence_quotes:["utsagn om frihet"],confidence:"medium"}],score:null};
const raw={schema:"paradisavisa.aha-ideology-trial.v1",status:"pending_editorial_review",results:[r]};
const result=validateTrialImport(raw,[c]);assert.deepEqual(result,[r]);const items=reviewItems(result);assert.equal(items.length,2);
const review=reviewCandidate(items,{key:items[0].key,decision:"supported",note:"Kilden støtter den avgrensede fortolkningen.",voice_confirmed:true});
assert.equal(review.score,null);assert.equal(review.status,"manual_provisional");assert.deepEqual(validateReviews(items,[review]),[review]);
assert.throws(()=>reviewCandidate(items,{...review,voice_confirmed:false}));
assert.throws(()=>validateReviews(items,[review,review]));
assert.throws(()=>validateTrialImport({...raw,results:[r,r]},[c]));
for(const mutate of [x=>x.source.sha256="x",x=>x.source.blob="x",x=>x.mapped[0].evidence=["oppdiktet"],x=>x.mapped[0].source_paragraph=9,x=>x.mapped[0].manual_status="none",x=>x.mapped[0].kind="source_claim",x=>x.relations[0].evidence_quotes=["ikke i kilden"],x=>x.score=100]){
 const bad=structuredClone(raw);mutate(bad.results[0]);assert.throws(()=>validateTrialImport(bad,[c]));
}
const amb={...c,text:text+"\n"+text,units:[...c.units,{...c.units[0],id:5,source_paragraph:8}]};
assert.throws(()=>validateTrialImport(raw,[amb]));
const unresolved=structuredClone(raw);unresolved.results[0].mapped[0].kind="unresolved";
assert.throws(()=>reviewCandidate(reviewItems(validateTrialImport(unresolved,[c])),{...review,voice_confirmed:true}));
console.log("V31: lokal gjenopptakelse, kildebelegg, avsnitt, duplikater og manuell etterkontroll. Ingen nettverkskall.");
