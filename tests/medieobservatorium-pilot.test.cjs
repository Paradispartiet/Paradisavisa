"use strict";
const assert=require("node:assert/strict");
const d=require("../medieobservatorium/pilot-2026-12-14.json");
assert.equal(d.schema,1);
assert.equal(d.kind,"medieobservatorium-pilot");
assert.equal(d.source.blob,"967b48803a2010d49f1847275fc8a4702b5e8ec7");
assert.equal(d.articles.length,37);
assert.equal(new Set(d.articles.map(a=>a.url)).size,37);
assert.equal(d.articles.filter(a=>a.access==="open_manual").length,13);
assert.equal(d.articles.filter(a=>a.access==="paywall").length,22);
assert.equal(d.articles.filter(a=>a.access==="permission_pending").length,2);
assert.deepEqual(d.reviews.map(r=>r.url),d.articles.filter(a=>a.access==="open_manual").map(a=>a.url));
for(const a of d.articles){
 assert.ok(["Leder","Kommentar"].includes(a.genre));
 assert.equal(new URL(a.url).protocol,"https:");
 assert.equal(a.status,d.reviews.some(r=>r.url===a.url)?"qualitative_review":"unmeasured");
 assert.ok(!Object.hasOwn(a,"score"));
}
for(const r of d.reviews){
 assert.equal(r.findings.length,2);
 for(const f of r.findings){
  assert.equal(f.status,"qualitative_candidate");
  assert.ok(f.evidence&&f.interpretation&&f.alternative&&f.question);
  assert.ok(!Object.hasOwn(f,"score"));
 }
}
console.log("Pilotutvalg: 37 metadataoppføringer, 13 kvalitative lesninger, ingen komplette profiler.");

const supplemental=require("../medieobservatorium/pilot-supplement-2026-12-14.json");
assert.equal(supplemental.schema,1);
assert.equal(supplemental.kind,"medieobservatorium-pilot");
assert.equal(supplemental.articles.length,8);
assert.equal(new Set([...d.articles,...supplemental.articles].map(a=>a.url)).size,45);
assert.equal(supplemental.articles.filter(a=>a.access==="paywall").length,3);
assert.equal(supplemental.articles.filter(a=>a.access==="open_manual").length,5);
assert.deepEqual(supplemental.reviews.map(r=>r.url),supplemental.articles.filter(a=>a.access==="open_manual").map(a=>a.url));
for(const a of supplemental.articles){
 assert.equal(new URL(a.url).protocol,"https:");
 assert.ok(a.selection_source&&a.role&&a.genre_basis);
 assert.equal(a.status,a.access==="open_manual"?"qualitative_review":"unmeasured");
 assert.ok(!Object.hasOwn(a,"score"));
}
for(const r of supplemental.reviews){
 assert.equal(r.findings.length,2);
 for(const f of r.findings){
  assert.equal(f.status,"qualitative_candidate");
  assert.ok(f.evidence&&f.interpretation&&f.alternative&&f.question);
  assert.ok(!Object.hasOwn(f,"score"));
 }
}
assert.equal(supplemental.reviews.flatMap(r=>r.findings).length,10);
console.log("V9: åtte nye kildeoppføringer, fem kvalitative lesninger, tre betalingsmurer.");
