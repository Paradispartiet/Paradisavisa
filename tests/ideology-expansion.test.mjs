import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import {summarizeExpansion} from "../medieobservatorium/ideology-expansion.mjs";
const read=n=>JSON.parse(fs.readFileSync("medieobservatorium/"+n,"utf8"));
const d=read("ideology-expansion-2026-12-15.json"),prior=[read("ideology-pilot-2026-12-14.json"),read("ideology-external-pilot-2026-12-14.json")];
const b=fs.readFileSync("medieobservatorium/ideology.js");assert.equal(d.rubric_blob,crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"));
const rows=summarizeExpansion(d,prior);
assert.deepEqual(rows.map(a=>[a.counts.total,a.counts.value,a.counts.unknown]),[[20,6,4],[8,0,5],[31,0,11],[29,4,9],[8,0,2],[8,4,3],[19,2,4]]);
assert.equal(rows.filter(a=>a.coverage==="excerpt").length,1);
assert.equal(rows.filter(a=>a.genre==="Leder").length,4);
assert.throws(()=>summarizeExpansion({...d,articles:[...d.articles,d.articles[0]]},prior));
assert.throws(()=>summarizeExpansion(d,[...prior,d]));
const bad=structuredClone(d);bad.articles[0].annotations[0].status="unknown";bad.articles[0].annotations[0].labels=[{axis:"market",stance:"support"}];assert.throws(()=>summarizeExpansion(bad,prior));
const access=read("ideology-expansion-access-2026-12-15.json");
assert.equal(access.entries.length,5);
assert.equal(new Set(access.entries.map(a=>a.url)).size,5);
for(const a of access.entries){assert.ok(["paywall","body_unavailable"].includes(a.access));assert.equal(a.measurement,"not_reviewed");assert.ok(![...rows,...prior.flatMap(p=>p.articles)].some(r=>r.url===a.url));}
console.log("V33: syv utvidelsesprofiler, 123 nettuttrekkblokker og fem utilgjengelige kilder; strukturell kontroll, ikke uavhengig kildekoding.");
