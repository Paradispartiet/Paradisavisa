import test from "node:test";import assert from "node:assert/strict";import {summarize} from "../nyhetsstats.mjs";
const a={url:"https://example.org/a",medium:"A",genre:"Leder",access:"paywall"};
const b={url:"https://example.org/b",medium:"B",genre:"Kommentar",access:"permission_pending"};
const c={articles:[a,a,b]};const s={articles:[{...a,status:"candidate_measurement",editorial:{words:100}},{...b,status:"unmeasured",editorial:{words:500}}]};
test("deduplication, coverage and filters",()=>{assert.deepEqual(summarize(c,s).total,{registered:2,paywall:1,pending:1,measured:1,words:100});assert.equal(summarize(c,s,"B","Kommentar").total.measured,0);assert.equal(summarize(c,s,"A","Kommentar").rows.length,0);});
test("no false measurement for mismatched metadata",()=>{assert.equal(summarize(c,{articles:[{...s.articles[0],genre:"Kommentar"}]}).total.measured,0);assert.throws(()=>summarize({},s));});