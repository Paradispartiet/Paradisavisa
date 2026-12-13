"use strict";
const assert=require("node:assert/strict");
const {groups}=require("../medieobservatorium/measure.js");
const {detect,rules}=require("../medieobservatorium/candidates.js");
const {models,analyzePremises}=require("../medieobservatorium/premises.js");
assert.equal(new Set(models.map(m=>m[0])).size,models.length);
for(const [id,hypothesis,alternative,question] of models){
 const pattern=rules.find(r=>r[0]===id)[1].split("|")[0];
 const text="Test: "+pattern+".";
 const hits=detect(text,groups),rows=analyzePremises(text,hits);
 const row=rows.find(r=>r.id===id);
 assert.ok(row,id);
 assert.equal(row.status,"unconfirmed");
 assert.equal(row.intent,"unknown");
 assert.equal(text.slice(row.start,row.end),row.evidence);
 assert.equal(row.hypothesis,hypothesis);
 assert.equal(row.alternative,alternative);
 assert.equal(row.question,question);
}
const text="Hun avviser at markedet vet best.";
const hits=detect(text,groups),rows=analyzePremises(text,hits);
assert.ok(rows[0].flags.length);
assert.equal(rows[0].status,"unconfirmed");
assert.equal(analyzePremises(text,[...hits,...hits]).length,rows.length);
assert.equal(analyzePremises(text,[{...hits[0],start:999}]).length,0);
assert.equal(analyzePremises(text,[{...hits[0],context:"oppdiktet "+hits[0].match}]).length,0);
assert.deepEqual(analyzePremises("Det regnet i går.",[]),[]);
assert.throws(()=>analyzePremises("a".repeat(50001),[]));
console.log("19 premissmodeller og 8 kontrolltilfeller bestått.");
