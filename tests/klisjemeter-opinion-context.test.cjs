"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionContextReview}=require("../klisjemeter/measure.js"),sample=require("../klisjemeter/opinion-sample-2026-12-13.json"),review=require("../klisjemeter/opinion-context-2026-12-13.json");
test("all five observed hits reviewed; context exclusions distinguished",()=>{const r=opinionContextReview(sample,review);assert.equal(r.total,10);assert.equal(r.reviewed,5);assert.equal(r.confirmed,1);assert.equal(r.excluded,4);});
test("reject duplicate and unknown candidate",()=>{assert.throws(()=>opinionContextReview(sample,{...review,rows:[review.rows[0],review.rows[0]]}));assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],entry_id:"unknown"}]}));});
test("reject cross-revision review and allow incomplete future review",()=>{assert.throws(()=>opinionContextReview(sample,{...review,register_revision:"other"}));assert.equal(opinionContextReview(sample,{...review,rows:[]}).reviewed,0);});

const {opinionAuthorStats}=require("../klisjemeter/measure.js"),data=require("../klisjemeter/opinion-campaign.json");
test("commentator aggregates exclude institutional editorials and keep blocked authors",()=>{
 const rows=opinionAuthorStats(data,sample,review);
 assert.equal(rows.reduce((n,r)=>n+r.measured,0),10);
 assert.equal(rows.reduce((n,r)=>n+r.words,0),9044);
 assert.equal(rows.reduce((n,r)=>n+r.candidates,0),8);
 assert.equal(rows.reduce((n,r)=>n+r.confirmed,0),1);
 assert.equal(rows.reduce((n,r)=>n+r.excluded,0),3);
 assert.ok(rows.every(r=>r.author));
 const t=rows.find(r=>r.author==="Thomas Vermes"&&r.medium==="ABC Nyheter");assert.equal(t.measured,5);assert.equal(t.words,4470);assert.equal(t.candidates,5);assert.equal(t.excluded,2);assert.equal(t.confirmedDensity,null);
 const blocked=rows.find(r=>r.author==="Anita Hoemsnes");assert.equal(blocked.measured,0);assert.equal(blocked.candidateDensity,null);assert.equal(blocked.confirmedDensity,null);
});
test("unreviewed candidates prevent confirmed density and use weighted counts",()=>{
 const rows=opinionAuthorStats(data,sample,{...review,rows:[]});
 const t=rows.find(r=>r.author==="Thomas Vermes");assert.equal(t.unreviewed,5);assert.equal(t.confirmedDensity,null);assert.equal(t.candidateDensity,500/4470);
});
test("unknown review decision cannot be counted",()=>assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],decision:"unknown"}]})));
