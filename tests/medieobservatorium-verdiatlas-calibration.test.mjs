import assert from "node:assert/strict";
import fs from "node:fs";
import {webcrypto} from "node:crypto";
import {validateCalibration} from "../medieobservatorium/verdiatlas-calibration.mjs";
const read=n=>JSON.parse(fs.readFileSync("medieobservatorium/"+n,"utf8"));
const d=read("verdiatlas-calibration-v1.json"),a=read("verdiatlas-v1.json"),p=read("ideology-pilot-2026-12-14.json");
const run=(data=d,load=async path=>fs.readFileSync(path))=>validateCalibration(data,a,p,load,webcrypto);
const r=await run();
assert.equal(r.records,34);assert.equal(r.articles,2);assert.equal(r.tested,16);assert.equal(r.positive,8);
assert.equal(r.axes.reduce((n,x)=>n+x.support,0),26);
assert.equal(r.axes.reduce((n,x)=>n+x.not_supported,0),8);
for(const edit of [x=>x.records[0].evidence="oppdiktet belegg",x=>x.records[0].axis="market",x=>x.records[0].source_paragraph=1,x=>x.records.push(x.records[0]),x=>x.policy.auto_score=true,x=>x.atlas.blob="0".repeat(40),x=>x.records[0].decision="absence"]){const bad=structuredClone(d);edit(bad);await assert.rejects(run(bad));}
await assert.rejects(run(d,async path=>path===p.articles[0].source_path?Buffer.concat([fs.readFileSync(path),Buffer.from(" ")]):fs.readFileSync(path)),/Git-blob/);
console.log("V35: 34 kildefilkontrollerte akseprøver, 16 akser, 26 støttebelegg, 8 avgrensninger; ingen endring av V1.");
