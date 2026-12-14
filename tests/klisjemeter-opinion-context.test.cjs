"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionContextReview}=require("../klisjemeter/measure.js"),sample=require("../klisjemeter/opinion-sample-2026-12-13.json"),review=require("../klisjemeter/opinion-context-2026-12-13.json");
test("two observed hits separately reviewed; book title excluded",()=>{const r=opinionContextReview(sample,review);assert.equal(r.total,5);assert.equal(r.reviewed,2);assert.equal(r.confirmed,1);assert.equal(r.excluded,1);});
test("reject duplicate and unknown candidate",()=>{assert.throws(()=>opinionContextReview(sample,{...review,rows:[review.rows[0],review.rows[0]]}));assert.throws(()=>opinionContextReview(sample,{...review,rows:[{...review.rows[0],entry_id:"unknown"}]}));});
test("reject cross-revision review and allow incomplete future review",()=>{assert.throws(()=>opinionContextReview(sample,{...review,register_revision:"other"}));assert.equal(opinionContextReview(sample,{...review,rows:[]}).reviewed,0);});
