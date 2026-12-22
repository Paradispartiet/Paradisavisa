"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const {measure}=require("../klisjemeter/measure.js"),{createMatcher}=require("../klisjemeter/ahaKlisjebibliotek.js");
const audit=require("../redaksjon/klisjemeter/dekningskontroll-v20.json"),reg=require("../klisjemeter/register.json");
test("source-grounded phrases reproduce local matcher coverage",()=>{const bytes=fs.readFileSync("klisjemeter/register.json");if(crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!==audit.local_blob){assert.notEqual(reg.revision,audit.local_revision);return;}const matcher=createMatcher(reg.entries);assert.equal(audit.rows.length,10);for(const row of audit.rows)assert.deepEqual(measure(row.form,matcher).hits.map(h=>h.entry_id),row.local_ids);});

const {discover}=require("../klisjemeter/experimental-coverage.js");
const v37=require("../redaksjon/klisjemeter/fagvurdering-v37.json");
const v38=require("../redaksjon/klisjemeter/kildeport-v38.json");
const v39=require("../redaksjon/klisjemeter/kildeko-v39.json");
test("V37 and V38 never activate candidate scoring",()=>{assert.equal(v37.rows.length,8);assert.equal(new Set(v37.rows.map(r=>r.family)).size,7);assert.equal(v38.families.length,7);assert.ok([...v37.rows,...v38.families].every(r=>r.approved_for_scoring===false));});
for(const fixture of v37.synthetic_context_fixtures)test("experimental surface: "+fixture.family+" / "+fixture.expected,()=>{const hits=discover(fixture.text); const expected=fixture.expected==="candidate_for_context_review" || (fixture.expected==="exclude_literal"&&fixture.family!=="kurs");assert.equal(hits.length,expected?1:0);if(expected)assert.equal(hits[0].family,fixture.family);assert.ok(hits.every(h=>h.approved_for_scoring===false&&h.decision==="context_review_required"));});
test("variant spelling and repeated occurrences remain distinct",()=>{const hits=discover("Stake ut redaksjonell kurs. Snu skuten. Sjakkmatt, sjakk matt.");assert.deepEqual(hits.map(h=>h.family),["kurs","snu-skuta","sjakkmatt","sjakkmatt"]);});
test("V39 archive candidates are not measured and do not enter the active campaign",()=>{const campaign=require("../klisjemeter/opinion-campaign.json");assert.equal(v39.sources.length,3);assert.equal(new Set(v39.sources.map(r=>r.url)).size,3);for(const row of v39.sources){assert.equal(row.eligible_for_campaign,false);assert.equal(row.measurement_status,"not_measured");assert.equal(row.access_status,"unverified_current");assert.ok(!campaign.articles.some(a=>a.url===row.url));}});
