import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import {validateExternalSample} from "../medieobservatorium/verdiatlas-external-source-sample.mjs";
const read=n=>JSON.parse(fs.readFileSync("medieobservatorium/"+n,"utf8"));
const d=read("verdiatlas-external-source-sample-v1.json"),a=read("verdiatlas-v1.json"),p=read("ideology-external-pilot-2026-12-14.json");
const blob=path=>{const b=fs.readFileSync(path);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
assert.equal(d.atlas.blob,blob(d.atlas.path));assert.equal(d.prior.blob,blob(d.prior.path));
const r=validateExternalSample(d,a,p);assert.equal(r.sources,5);assert.equal(r.records,12);assert.equal(r.positive,4);assert.equal(r.priorUnknown,5);
assert.equal(r.axes.reduce((n,x)=>n+x.support,0),8);assert.equal(r.axes.reduce((n,x)=>n+x.not_supported,0),4);
const earlier=[read("verdiatlas-calibration-v1.json"),read("verdiatlas-source-sample-v1.json")];
const all=[...earlier.flatMap(x=>x.records),...d.records];assert.equal(all.length,75);assert.equal(all.filter(x=>x.decision==="support").length,57);assert.equal(new Set(all.filter(x=>x.decision==="support").map(x=>x.axis)).size,16);
for(const edit of [x=>x.records.push(x.records[0]),x=>x.records[0].voice="reported",x=>x.records[0].axis="market",x=>x.records[0].evidence="ord ".repeat(26),x=>x.records.find(r=>r.prior_annotation).prior_annotation.id=999,x=>x.sources[0].prior_profile=false,x=>x.policy.article_profile_complete=true,x=>x.sources[0].url="javascript:alert(1)"]){const b=structuredClone(d);edit(b);assert.throws(()=>validateExternalSample(b,a,p));}
console.log("V37: 12 manuelt kildeleste, strukturelt validerte eksterne prøver. Alle 16 nye akser har foreløpige støttebelegg på tvers av puljene. Ingen fullartikkelkoding.");
