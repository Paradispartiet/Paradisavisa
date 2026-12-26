"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionContextReview}=require("../klisjemeter/measure.js"),sample=require("../klisjemeter/opinion-sample-2026-12-13.json"),review=require("../klisjemeter/opinion-context-2026-12-13.json");
test("seventeen candidates reviewed",()=>{const r=opinionContextReview(sample,review);assert.equal(r.total,17);assert.equal(r.reviewed,17);assert.equal(r.confirmed,4);assert.equal(r.excluded,13);});
test("reject duplicate and unknown candidate",()=>{assert.throws(()=>opinionContextReview(sample,{...review,rows:[review.rows[0],review.rows[0]]}));assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],entry_id:"unknown"}]}));});
test("reject cross-revision review and allow incomplete future review",()=>{assert.throws(()=>opinionContextReview(sample,{...review,register_revision:"other"}));assert.equal(opinionContextReview(sample,{...review,rows:[]}).reviewed,0);});

const {opinionAuthorStats}=require("../klisjemeter/measure.js"),data=require("../klisjemeter/opinion-campaign.json");
test("commentator aggregates exclude institutional editorials and keep blocked authors",()=>{
 const rows=opinionAuthorStats(data,sample,review);
 assert.equal(rows.reduce((n,r)=>n+r.measured,0),27);
 assert.equal(rows.reduce((n,r)=>n+r.words,0),22866);
 assert.equal(rows.reduce((n,r)=>n+r.candidates,0),14);
 assert.equal(rows.reduce((n,r)=>n+r.confirmed,0),3);
 assert.equal(rows.reduce((n,r)=>n+r.excluded,0),11);
 assert.ok(rows.every(r=>r.author));
 const t=rows.find(r=>r.author==="Thomas Vermes"&&r.medium==="ABC Nyheter");assert.equal(t.measured,5);assert.equal(t.words,4470);assert.equal(t.candidates,5);assert.equal(t.excluded,4);assert.equal(t.confirmedDensity,100/4470);
 assert.ok(!rows.some(r=>r.author==="Anita Hoemsnes"));
});
test("unreviewed candidates prevent confirmed density and use weighted counts",()=>{
 const rows=opinionAuthorStats(data,sample,{...review,rows:[]});
 const t=rows.find(r=>r.author==="Thomas Vermes");assert.equal(t.unreviewed,5);assert.equal(t.confirmedDensity,null);assert.equal(t.candidateDensity,500/4470);
});
test("unknown review decision cannot be counted",()=>assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],decision:"unknown"}]})));

test("direct quote exclusion cannot be attached to editorial field",()=>{
 const row=review.rows.find(r=>r.decision==="excluded_direct_quote");
 assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],decision:"excluded_direct_quote"}]}));
 assert.equal(opinionContextReview(sample,{...review,rows:[row]}).excluded,1);
});
const {opinionMeasurementPreparation}=require("../klisjemeter/measure.js");
test("pending opinion metadata prepares empty text without claiming access",()=>{
 for(const a of data.articles){const m=opinionMeasurementPreparation(a);assert.equal(m.title,a.title);assert.equal(m.medium,a.medium);assert.equal(m.genre,a.genre);assert.equal(m.date,a.published);assert.equal(m.editorial,"");assert.equal(m.quotes,"");assert.equal(m.requiresAuthorizedText,a.access!=="open_manual");}
});
test("preparation rejects unsafe URLs and unsupported genre",()=>{
 assert.throws(()=>opinionMeasurementPreparation({...data.articles[0],url:"javascript:alert(1)"}));
 assert.throws(()=>opinionMeasurementPreparation({...data.articles[0],genre:"Nyhet"}));
});

test("preparation rejects closed and uncertain access",()=>{for(const access of ["paywall","permission_pending","available_authorized"])assert.throws(()=>opinionMeasurementPreparation({...data.articles[0],access}));});

test("V43 no candidates leaves all historical context decisions intact",()=>{const r=opinionContextReview(sample,review);assert.equal(r.total,17);assert.equal(r.reviewed,17);assert.equal(review.checked_date,"2026-12-26");assert.equal(review.sample_blob,"6a57806d19b82aec2d305b0ac0c9e8342fe40396");});
