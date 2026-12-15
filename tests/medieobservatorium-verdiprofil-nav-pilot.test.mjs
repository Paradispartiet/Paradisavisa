import assert from "node:assert/strict";
import fs from "node:fs";
import {webcrypto} from "node:crypto";
import {verifyNavPilot} from "../medieobservatorium/verdiprofil-nav-pilot.mjs";
const d=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v1.json","utf8"));
const run=(data=d,load=async path=>fs.readFileSync(path))=>verifyNavPilot(data,load,webcrypto);
const r=await run(),rows=r.profiles.flatMap(p=>p.profile.rows);
assert.equal(r.profiles.length,2);assert.equal(rows.length,138);
assert.equal(r.profiles.reduce((s,p)=>s+p.summary.counts.positions,0),2070);
assert.equal(rows.filter(x=>x.state==="support").length,60);
assert.equal(rows.filter(x=>x.state==="none").length,75);
assert.equal(rows.filter(x=>x.state==="unresolved").length,3);
assert.equal(rows.filter(x=>x.axis==="freedom"&&x.state==="support").length,23);
assert.equal(rows.filter(x=>x.axis==="rule_of_law"&&x.state==="support").length,37);
for(const mutate of [x=>x.articles[0].rows.pop(),x=>x.articles[0].rows[0].evidence=["oppdiktet"],x=>x.articles[0].rows[0].axis="market",x=>x.articles[0].ordinals.reverse(),x=>x.articles[0].blob="0".repeat(40),x=>x.policy.auto_score=true]){const b=structuredClone(d);mutate(b);await assert.rejects(run(b));}
await assert.rejects(run(d,async p=>p===d.articles[0].path?Buffer.concat([fs.readFileSync(p),Buffer.from(" ")]):fs.readFileSync(p)),/Git-blob/);
console.log("V39: 138 manuelle vurderinger, 2 gjennomgåtte akser i 69 originale avsnitt, 1932 ikke gjennomgåtte posisjoner.");
