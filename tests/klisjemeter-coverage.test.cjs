"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const {measure}=require("../klisjemeter/measure.js"),{createMatcher}=require("../klisjemeter/ahaKlisjebibliotek.js");
const audit=require("../redaksjon/klisjemeter/dekningskontroll-v20.json"),reg=require("../klisjemeter/register.json");
test("source-grounded phrases reproduce local matcher coverage",()=>{const bytes=fs.readFileSync("klisjemeter/register.json");if(crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex")!==audit.local_blob){assert.notEqual(reg.revision,audit.local_revision);return;}const matcher=createMatcher(reg.entries);assert.equal(audit.rows.length,10);for(const row of audit.rows)assert.deepEqual(measure(row.form,matcher).hits.map(h=>h.entry_id),row.local_ids);});
