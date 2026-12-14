"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const {axes}=require("../medieobservatorium/ideology.js");
const d=require("../medieobservatorium/ideology-external-pilot-2026-12-14.json");
const main=require("../medieobservatorium/pilot-2026-12-14.json");
const supplement=require("../medieobservatorium/pilot-supplement-2026-12-14.json");
const bytes=fs.readFileSync("medieobservatorium/ideology.js");
assert.equal(d.rubric_blob,crypto.createHash("sha1").update("blob "+bytes.length+"\0").update(bytes).digest("hex"));
assert.equal(d.kind,"ideologimeter-external-pilot");assert.equal(d.method,"ideology-web-block-v1");
assert.equal(d.status,"single_review_provisional");
assert.deepEqual(d.articles.map(a=>a.url),[...main.articles.filter(a=>a.access==="open_manual").slice(0,6),...supplement.articles.filter(a=>a.access==="open_manual"&&a.medium!=="Paradisavisa"),...["690830","10607491","691671","1752975","1715662","1684870","10667742"].map(id=>main.articles.find(a=>a.access==="open_manual"&&a.url.endsWith("/"+id)))].map(a=>a.url));
const own=require("../medieobservatorium/ideology-pilot-2026-12-14.json");
const available=[...main.articles,...supplement.articles].filter(a=>a.access==="open_manual").map(a=>a.url).sort();
const measured=[...own.articles,...d.articles].map(a=>a.url).sort();
assert.equal(available.length,18);assert.equal(new Set(measured).size,18);assert.deepEqual(measured,available);
const axisIds=new Set(axes.map(a=>a[0]));
for(const a of d.articles){
 assert.ok(["Leder","Kommentar"].includes(a.genre));assert.equal(new URL(a.url).protocol,"https:");
 let last=0;
 for(const [i,r] of a.annotations.entries()){
  assert.equal(r.id,i+1);assert.ok(Number.isInteger(r.source_line)&&r.source_line>last);last=r.source_line;
  assert.ok(["value","none","unknown"].includes(r.status));assert.ok(r.note.length>=10);
  if(r.status==="value"){assert.ok(r.evidence.length>=8);assert.ok(r.labels.length>0);}else{assert.equal(r.labels.length,0);assert.equal(r.evidence,undefined);}
  assert.equal(new Set(r.labels.map(l=>l.axis)).size,r.labels.length);
  for(const l of r.labels){assert.ok(axisIds.has(l.axis));assert.ok(["support","critique","mixed"].includes(l.stance));}
 }
 assert.ok(a.annotations.filter(r=>r.evidence).map(r=>r.evidence).join(" ").trim().split(/\s+/).length<=25);
}
const rows=d.articles.flatMap(a=>a.annotations);
assert.equal(rows.length,375);assert.equal(rows.filter(r=>r.status==="value").length,42);assert.equal(rows.filter(r=>r.status==="unknown").length,41);assert.equal(rows.flatMap(r=>r.labels).length,48);
console.log("V24: strukturell kontroll av 375 eksterne tekstblokker. Ingen uavhengig kontroll av netttekst eller fortolkning.");
