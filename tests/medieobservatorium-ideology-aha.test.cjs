"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),{webcrypto}=require("node:crypto");
const {segment,profile}=require("../medieobservatorium/ideology.js");
const {hashSource,importSuggestions}=require("../medieobservatorium/ideology-aha.js");
const source="Alle skal få hjelp ved behov.\nEt vedtak ble fattet i 2020.\nAlle skal få hjelp ved behov.\nRettighetene skal komme først.";
const policy={source_text_returned:false,canonical_write:false,persistent_write:false,meta_write:false,synthesis_allowed:false};
const row=(q,kind="inference")=>({kind,text:"Mulig norm om rettigheter",confidence:"medium",evidence_quotes:[q]});
async function packet(text=source){return {schema:"aha.paradisavisa.editorial-result.v1",status:"pending_editorial_review",analysis_focus:"ideological_premises",source:{title:"Konstruert prøve",url:"https://example.org/a",sha256:await hashSource(text,webcrypto)},response:{ok:true,schema:"aha_semantic_model_contract_v1",model:"test",response_id:"fixture",policy:{...policy},analysis:{schema:"aha_semantic_model_output_v1",propositions:[row("Rettighetene skal komme først.")],unresolved_inferences:[]}}};}
const run=(p,t=source)=>importSuggestions(p,t,segment,webcrypto);
test("unique evidence maps to original paragraph; no grading",async()=>{const p=await run(await packet());assert.equal(p.mapped[0].paragraph,4);assert.equal(p.mapped[0].status,"candidate_only");assert.equal(profile(source,[]).density,null);assert.equal(profile(source,[]).counts.unknown,4);assert.ok(!Object.hasOwn(p.mapped[0],"level"));});
test("changed source rejected",async()=>assert.rejects(run(await packet(),source+" "),/Kildeteksten/));
test("repeated evidence stays unassigned",async()=>{const p=await packet();p.response.analysis.propositions=[row("Alle skal få hjelp ved behov.")];const r=await run(p);assert.equal(r.mapped.length,0);assert.equal(r.unmapped.length,1);});
test("evidence spanning paragraphs stays unassigned",async()=>{const p=await packet();p.response.analysis.propositions=[row("Alle skal få hjelp ved behov.\nEt vedtak")];assert.equal((await run(p)).unmapped.length,1);});
test("quotes in different paragraphs stay unassigned",async()=>{const p=await packet();p.response.analysis.propositions[0].evidence_quotes.push("Et vedtak ble fattet i 2020.");assert.equal((await run(p)).unmapped.length,1);});
test("invented evidence rejects whole packet",async()=>{const p=await packet();p.response.analysis.propositions.push(row("Oppdiktet"));await assert.rejects(run(p),/tekstbelegg/);});
test("wrong focus and unsafe policy rejected",async()=>{const p=await packet();await assert.rejects(run({...p,analysis_focus:"general"}));p.response.policy.canonical_write=true;await assert.rejects(run(p));});
test("source claims must be exact",async()=>{const p=await packet();p.response.analysis.propositions[0].kind="source_claim";await assert.rejects(run(p),/Kildepåstand/);});
test("unresolved inferences remain candidates",async()=>{const p=await packet();p.response.analysis.unresolved_inferences=[row("Rettighetene skal komme først.")];const r=await run(p);assert.equal(r.mapped[1].kind,"unresolved");assert.equal(r.mapped[1].status,"candidate_only");});
test("source length is bounded",async()=>assert.rejects(hashSource("a".repeat(8001),webcrypto)));
