const assert=require("node:assert/strict");
const {createMatcher}=require("../klisjemeter/ahaKlisjebibliotek.js");
const {measure,summarize,rankArticles,safeHttps}=require("../klisjemeter/measure.js");
const data=require("../klisjemeter/register.json");
assert.equal(data.entries.length,1000);
assert.equal(data.entries.reduce((n,e)=>n+e.variants.length,0),816);
assert.equal(new Set(data.entries.map(e=>e.id)).size,1000);
const matcher=createMatcher([{id:"a",expression:"i samme båt",variants:["i samme båt"]},{id:"b",expression:"samme båt",variants:[]}]);
const r=measure("Vi er i samme båt. I samme båt!",matcher);
assert.equal(r.words,8);assert.equal(r.hits.length,2);assert.equal(r.density,25);
assert.equal(r.hits[0].text,"i samme båt");assert.deepEqual(r.hits[0].alternatives,["b"]);
assert.deepEqual(summarize(r,new Set([0])),{count:1,unique:1,density:12.5});
assert.equal(measure("",matcher).density,null);
assert.equal(measure("i samme. båt",matcher).hits.length,0);
assert.equal(measure("Tiden leger alle sår",createMatcher(data.entries)).hits.some(h=>h.entry_id==="kl-00001"),true);
assert.equal(data.entries.reduce((n,e)=>n+e.sources.length,0),849);
assert.equal(data.entries.filter(e=>e.sources.length).length,700);
assert.ok(data.entries.every(e=>e.source_count===e.sources.length));
const rows=[{title:"A",genre:"Nyhet",words:100,confirmedCount:3,confirmedDensity:3},{title:"B",genre:"Nyhet",words:200,confirmedCount:8,confirmedDensity:4},{title:"C",genre:"Kommentar",words:100,confirmedCount:10,confirmedDensity:10}];
assert.deepEqual(rankArticles(rows,"Nyhet").map(r=>r.title),["B","A"]);
assert.deepEqual(rankArticles(rows).map(r=>r.title),["C","B","A"]);
assert.equal(safeHttps("javascript:alert(1)"),null);
assert.equal(safeHttps("https://user:pass@example.org"),null);
assert.equal(safeHttps("https://example.org/sak"),"https://example.org/sak");
const observations=require("../klisjemeter/observations.json");
assert.equal(observations.observations.length,4);
assert.equal(new Set(observations.observations.map(o=>o.id)).size,4);
for(const o of observations.observations){
 assert.ok(safeHttps(o.url));
 assert.ok(data.entries.some(e=>e.id===o.entry_id));
 assert.ok(createMatcher(data.entries)(o.quote).some(h=>h.entry_id===o.entry_id));
 assert.ok(o.voice&&o.placement&&o.analysis);
}
const pilot=require("../klisjemeter/pilot.json");
assert.equal(pilot.revision,data.revision);
assert.equal(pilot.articles.length,3);
for(const p of pilot.articles){
 assert.ok(safeHttps(p.url));assert.ok(p.editorial_words>0);assert.ok(p.quote_words>=0);
 for(const hit of [...p.editorial_candidates,...p.quote_candidates])assert.ok(createMatcher(data.entries)(hit.quote).some(h=>h.entry_id===hit.entry_id));
 for(const phrase of p.missing_candidates)assert.equal(createMatcher(data.entries)(phrase).length,0);
}
const audit=require("../klisjemeter/pilot-audit.json");
assert.equal(audit.baseline_revision,data.revision);
assert.equal(audit.cases.length,6);
for(const c of audit.cases){
 assert.equal(createMatcher(data.entries)(c.phrase).length,0);
 assert.equal(c.old.length,0);assert.ok(c.candidate.length>0);
}
assert.equal(audit.source_checks.length,4);
for(const s of audit.source_checks)assert.ok(safeHttps(s.url));
console.log("Klisjemeter: regression checks passed");
