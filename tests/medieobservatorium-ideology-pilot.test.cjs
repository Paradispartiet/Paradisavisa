"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const {profile}=require("../medieobservatorium/ideology.js");
const d=require("../medieobservatorium/ideology-pilot-2026-12-14.json");
const blob=buf=>crypto.createHash("sha1").update("blob "+buf.length+"\0").update(buf).digest("hex");
assert.equal(d.schema,1);assert.equal(d.kind,"ideologimeter-pilot");assert.equal(d.method,"ideology-paragraph-v1");assert.equal(d.status,"single_review_provisional");
assert.equal(blob(fs.readFileSync("medieobservatorium/ideology.js")),d.rubric_blob);
assert.equal(d.articles.length,2);
(async()=>{
const {verifiedSourceText}=await import("../medieobservatorium/verified-source-revision.mjs");
const expected=[[33,31,94,35],[36,31,86,43]];
for(const [i,a] of d.articles.entries()){
 const html=await verifiedSourceText(a.source_path,fs.readFileSync(a.source_path),a.source_blob,crypto.webcrypto),main=html.slice(html.indexOf("<main"),html.lastIndexOf("</main>"));
 const ps=[...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map((m,j)=>({ordinal:j+1,attrs:m[1],text:m[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim()}));
 const selected=ps.filter(p=>i===0?p.attrs==="":p.ordinal>=2&&p.ordinal<=37);
 assert.deepEqual(a.annotations.map(r=>r.source_paragraph),selected.map(p=>p.ordinal));
 assert.deepEqual(a.annotations.map(r=>r.id),selected.map((p,j)=>j+1));
 const r=profile(selected.map(p=>p.text).join("\n"),a.annotations);
 assert.deepEqual([r.counts.total,r.counts.value,r.density,a.annotations.flatMap(r=>r.labels).length],expected[i]);
 assert.equal(r.counts.unknown,0);
 assert.equal(r.counts.reviewed,r.counts.total);
}
console.log("V19: 69 kildebundne avsnitt, 62 med verdipremiss, 7 uten påvist verdipremiss, 78 aksekodinger.");

})().catch(error=>{console.error(error);process.exitCode=1;});
