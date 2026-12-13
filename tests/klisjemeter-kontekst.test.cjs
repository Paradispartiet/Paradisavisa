"use strict";
const assert=require("node:assert/strict"),test=require("node:test"),fs=require("node:fs"),crypto=require("node:crypto");
const snapshot=require("../redaksjon/klisjemeter/egenkontroll-2026-12-05.json");
const review=require("../redaksjon/klisjemeter/egenkontroll-2026-12-05-kontekst.json");
test("each original candidate is reviewed exactly once, including repeats",()=>{
 const expected=snapshot.articles.flatMap(a=>["body","headline"].flatMap(field=>a[field+"_candidate_ids"].map(id=>JSON.stringify([a.path,a.source_blob,field,id])))).sort();
 const actual=review.judgments.map(x=>JSON.stringify([x.path,x.source_blob,x.field,x.entry_id])).sort();
 assert.deepEqual(actual,expected);
 assert.equal(review.source_revision,snapshot.source_revision);assert.equal(review.register_revision,snapshot.register_revision);
 const bytes=fs.readFileSync("redaksjon/klisjemeter/egenkontroll-2026-12-05.json");assert.equal(crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"),review.candidate_snapshot_blob);
});
test("context categories, unique occurrence locations and aggregates",()=>{
 const keys=new Set(),totals={reviewed:0,fagterm:0,omtale:0,direkte_sitat:0,confirmed_editorial:0};
 for(const x of review.judgments){
  const a=snapshot.articles.find(a=>a.path===x.path);
  assert.ok(a);assert.ok(["body","headline"].includes(x.field));
  if(x.field==="body")assert.ok(Number.isInteger(x.paragraph)&&x.paragraph>=1&&x.paragraph<=a.paragraphs);else assert.equal(x.paragraph,null);
  const k=JSON.stringify([x.path,x.field,x.paragraph,x.entry_id]);assert.ok(!keys.has(k));keys.add(k);
  assert.ok(["fagterm","omtale","direkte_sitat"].includes(x.classification));assert.ok(x.reason.length>20);
  assert.equal(x.confirmed_editorial,false);totals.reviewed++;totals[x.classification]++;
 }
 assert.deepEqual(totals,review.totals);
});
