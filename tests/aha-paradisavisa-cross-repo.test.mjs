import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {buildAtlasContext} from "../nyhetsstats-aha-kontekst.mjs";
import {receiveAhaEditorialResult} from "../scripts/motta-aha-redaksjonsresultat.mjs";
import {approveCandidate,emptyRegister,validateRegister} from "../scripts/atlas-kunnskapsregister.mjs";
const checkout=process.env.AHA_CHECKOUT_DIR;
if(!checkout)throw Error("AHA_CHECKOUT_DIR required: run against the pinned AHA checkout");
const {importEditorialContext,analyzeEditorialContext}=await import(pathToFileURL(path.resolve(checkout,"js/ahaParadisEditorialContext.mjs")).href);
const {createSemanticModelHandler}=await import(pathToFileURL(path.resolve(checkout,"server/ahaSemanticModelEndpoint.js")).href);
const read=name=>JSON.parse(fs.readFileSync(new URL("../"+name,import.meta.url),"utf8"));
const regs=["kategoriatlas-data.json","kategoriatlas-kandidater.json","kategoriatlas-kunnskap.json","kategoriatlas-statistikk.json"].map(read);
const raw=buildAtlasContext(...regs);
const source={schema:"paradisavisa.editorial-source.v1",atlas_id:"kunstatlas",title:"Fiktiv integrasjonstest",url:"https://example.org/editorial-fixture",published_at:"2026-12-14",text:"Museet åpnet en utstilling. Utstillingen varte i tre uker.",rights_confirmed:true,public_editorial_only:true};
const candidate=raw.pending_candidates.find(c=>c.atlas_id===source.atlas_id);
assert.ok(candidate,"real atlas candidate required");
const input={...source,reference_ids:["candidate:"+candidate.id]};
const modelPayload={schema:"aha_semantic_model_output_v1",entities:[],concepts:[],relations:[],unresolved_inferences:[],propositions:[{kind:"source_claim",text:"Museet åpnet en utstilling.",evidence_quotes:["Museet åpnet en utstilling."],confidence:"high"},{kind:"interpretation",text:"Utstillingen kan ha gitt et kulturelt tilbud.",evidence_quotes:["Museet åpnet en utstilling."],confidence:"low"}]};
function transport(payload=modelPayload){
 let calls=0;
 const handler=createSemanticModelHandler({hasOpenAIKey:true,model:"fixture-model",openai:{responses:{create:async()=>{calls++;return {output_parsed:payload,id:"fixture-cross-repo",model:"fixture-model"};}}}});
 return {get calls(){return calls;},fetch:async(url,init)=>{assert.equal(url.pathname,"/api/aha-agent/semantic-document");assert.equal(init.credentials,"omit");let status=200,body;await handler({body:JSON.parse(init.body)},{status(n){status=n;return this;},json(v){body=v;return this;}});return {ok:status>=200&&status<300,status,json:async()=>body};}};
}
const decide=(c,override={})=>({schema:"paradisavisa.atlas-review-decision.v1",action:"approve",candidate_id:c.id,evidence_checked:true,publication_rights_confirmed:true,record_key:"cross-repo-fixture",expected_version:0,title:"Integrasjonstest",summary:"Fiktiv testkilde beskriver en utstilling.",topic:"Test",classification:"attributed_claim",review_note:"Kun test, aldri publisering.",reviewer:"ci-fixture",reviewed_at:"2026-12-14",links:[],...override});
test("actual atlas export imports into pinned AHA, including all scopes",()=>{const context=importEditorialContext(raw);assert.equal(context.candidates.length,regs[1].candidates.length);assert.equal(context.series.length,regs[3].series.length);for(const atlas of regs[0]){const c=importEditorialContext(buildAtlasContext(...regs,atlas.id));assert.ok(c.candidates.every(x=>x.atlas_id===atlas.id));assert.ok(c.series.every(x=>x.atlas_id===atlas.id));}});
test("real AHA endpoint contract and return adapter: source-bound review and append-only approval",async()=>{const t=transport(),c=importEditorialContext(raw);const original=emptyRegister();const result=await analyzeEditorialContext(c,input,{baseUrl:"https://example.org",allowPaidRequest:true,fetchImpl:t.fetch});assert.equal(t.calls,1);const p=receiveAhaEditorialResult(source,result);assert.equal(p.candidates.length,2);assert.equal(p.analysis.reference_ids[0],input.reference_ids[0]);assert.equal(p.policy.automatic_publication,false);assert.throws(()=>approveCandidate(original,source,p,decide(p.candidates[0],{evidence_checked:false})));const next=approveCandidate(original,source,p,decide(p.candidates[0]));assert.equal(original.records.length,0);assert.equal(next.records.length,1);const revised=approveCandidate(next,source,p,decide(p.candidates[1],{classification:"editorial_interpretation",expected_version:1,summary:"Fiktiv redaksjonell tolkning."}));validateRegister(revised);assert.deepEqual(revised.records[0].revisions[0],next.records[0].revisions[0]);assert.equal(revised.records[0].revisions[1].version,2);assert.throws(()=>receiveAhaEditorialResult({...source,text:source.text+" endret"},result));assert.throws(()=>approveCandidate(next,source,p,decide(p.candidates[0],{expected_version:1})),/duplicate_candidate/);});
test("references cannot replace source evidence; opt-in required",async()=>{const c=importEditorialContext(raw),bad=structuredClone(modelPayload);bad.propositions[0].evidence_quotes=[candidate.summary];const t=transport(bad);await assert.rejects(analyzeEditorialContext(c,input,{baseUrl:"https://example.org",fetchImpl:t.fetch}));assert.equal(t.calls,0);await assert.rejects(analyzeEditorialContext(c,input,{baseUrl:"https://example.org",allowPaidRequest:true,fetchImpl:t.fetch}));assert.equal(t.calls,1);});
test("production registry does not contain integration test objects",()=>{assert.ok(regs[2].records.every(r=>r.key!=="cross-repo-fixture"&&r.revisions.every(v=>v.analysis.response_id!=="fixture-cross-repo")));});

test("actual AHA import preserves all statistical periods, signed values and legacy points",()=>{const context=importEditorialContext(raw);for(const series of raw.statistical_series){const imported=context.series.find(s=>s.id===series.id);assert.deepEqual(imported.points,series.points);assert.equal(imported.frequency,series.frequency);assert.equal(imported.value_domain,series.value_domain);}assert.ok(context.series.some(s=>s.frequency==="monthly"));assert.ok(context.series.some(s=>s.frequency==="quarterly"&&s.points.some(p=>p.value<0)));});
