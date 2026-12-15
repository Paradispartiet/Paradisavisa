import assert from "node:assert/strict";
import fs from "node:fs";
import {webcrypto} from "node:crypto";
import {validateSourceSample} from "../medieobservatorium/verdiatlas-source-sample.mjs";
const read=n=>JSON.parse(fs.readFileSync("medieobservatorium/"+n,"utf8"));
const d=read("verdiatlas-source-sample-v1.json"),prior=read("verdiatlas-calibration-v1.json");
const run=(v=d,load=async p=>fs.readFileSync(p))=>validateSourceSample(v,load,webcrypto);
const r=await run();assert.equal(r.records,29);assert.equal(r.sources,6);assert.equal(r.positive,11);
assert.equal(r.axes.reduce((n,x)=>n+x.support,0),23);assert.equal(r.axes.reduce((n,x)=>n+x.not_supported,0),6);
assert.equal(new Set([...prior.records,...d.records].filter(x=>x.decision==="support").map(x=>x.axis)).size,12);
assert.equal(new Set([...prior.records,...d.records].map(x=>x.axis)).size,16);
for(const mutate of [x=>x.records[0].evidence="oppdiktet belegg",x=>x.records[0].voice="reported",x=>x.records[0].axis="market",x=>x.records.push(x.records[0]),x=>x.policy.article_profile_complete=true,x=>x.sources[0].title="Urett tittel",x=>x.records[0].alternative="kort"]){const b=structuredClone(d);mutate(b);await assert.rejects(run(b));}
await assert.rejects(run(d,async p=>p===d.sources[0].path?Buffer.concat([fs.readFileSync(p),Buffer.from(" ")]):fs.readFileSync(p)),/Git-blob/);
console.log("V36: 29 avgrensede kildeprøver fra seks artikler; 12 av 16 akser med støttebelegg samlet med V35.");
