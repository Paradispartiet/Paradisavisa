"use strict";
const assert=require("node:assert/strict");
const {groups}=require("../medieobservatorium/measure.js");
const d=require("../medieobservatorium/calibration-2026-12-14.json");
const crypto=require("node:crypto"),fs=require("node:fs");
assert.equal(d.kind,"medieobservatorium-calibration");
assert.equal(d.method,"manual-rubric-v1");
assert.equal(d.status,"single_review_provisional");
const rubric=fs.readFileSync(require.resolve("../medieobservatorium/measure.js"));
assert.equal(crypto.createHash("sha1").update("blob "+rubric.length+"\0").update(rubric).digest("hex"),d.rubric_blob);
assert.equal(d.articles.length,2);
const ids=groups.flatMap(g=>g.criteria.map(c=>c[0]));
for(const a of d.articles){
 assert.deepEqual(a.ratings.map(r=>r.id),ids);
 assert.ok(a.values.length&&a.source_path&&/^[a-f0-9]{40}$/.test(a.source_blob));
 assert.ok(!Object.hasOwn(a,"score"));
 for(const r of a.ratings){
  assert.ok(r.level===null||Number.isInteger(r.level)&&r.level>=0&&r.level<=3);
  assert.ok(r.note.length>=10);
  if(r.level>0){assert.ok(r.evidence.length>=8);assert.ok(["headline","body"].includes(r.evidence_scope));}
 }
}
const rows=d.articles.flatMap(a=>a.ratings);
assert.equal(rows.length,68);
assert.equal(rows.filter(r=>r.level!==null).length,62);
assert.equal(rows.filter(r=>r.level===null).length,6);
assert.equal(rows.filter(r=>r.level>0).length,3);
console.log("V10: 68 kriterieposisjoner, 62 gradert, 6 uavklart, 3 positive utslag.");
