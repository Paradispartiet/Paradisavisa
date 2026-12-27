import {verifiedSourceText} from "../medieobservatorium/verified-source-revision.mjs";
import assert from "node:assert/strict";
import fs from "node:fs";
import crypto from "node:crypto";
import {validateRelationPilot} from "../medieobservatorium/verdiprioriteringer-page.mjs";
import {reviewValueRelation} from "../medieobservatorium/verdikonflikter-page.mjs";
const read=n=>JSON.parse(fs.readFileSync("medieobservatorium/"+n,"utf8"));
const d=read("verdiprioriteringer-pilot-v1.json"),reg=read("verdikonflikter-v1.json"),own=read("ideology-pilot-2026-12-14.json"),external=read("ideology-external-pilot-2026-12-14.json");
const blob=path=>{const b=fs.readFileSync(path);return crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");};
for(const s of d.source_registers)assert.equal(blob(s.path),s.blob);
assert.deepEqual(validateRelationPilot(d,reg,own,external),{articles:18,relations:14,positions:252,reviewed:11,both_prior_axes:1,one_prior_axis:47,no_prior_axis:193});
for(const a of own.articles){
 const html=await verifiedSourceText(a.source_path,fs.readFileSync(a.source_path),a.source_blob,crypto.webcrypto),main=html.slice(html.indexOf("<main"),html.lastIndexOf("</main>"));
 const p=[...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(x=>x[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim());
 const text=a.annotations.map(r=>p[r.source_paragraph-1]).join("\n");
 for(const r of d.reviews.filter(r=>r.url===a.url)){
  for(const v of Object.values(r.evidence))assert.ok(p[v.source_paragraph-1].includes(v.text));
  const result=reviewValueRelation(reg.entries.find(e=>e.id===r.relation_id),text,{status:r.status,voice:r.voice,leftEvidence:r.evidence.left.text,rightEvidence:r.evidence.right.text,relationEvidence:r.evidence.relation.text,reason:r.reason,alternative:r.alternative});
  assert.equal(result.status,r.status);assert.equal(result.score,null);
 }
}
assert.equal(d.reviews.filter(r=>r.status==="reconciles").length,5);
assert.equal(d.reviews.filter(r=>r.status==="prioritizes_right").length,5);
assert.equal(d.reviews.filter(r=>r.status==="tension").length,1);
assert.equal(d.reviews.filter(r=>r.source_method==="web_extract_manual").length,2);
const badExternal=structuredClone(d);badExternal.reviews.find(r=>r.source_method).evidence.left.source_line=99999;assert.throws(()=>validateRelationPilot(badExternal,reg,own,external));
const badMethod=structuredClone(d);badMethod.reviews.find(r=>r.source_method).source_method="verified_html";assert.throws(()=>validateRelationPilot(badMethod,reg,own,external));
const bad=structuredClone(d);bad.queue.find(q=>q.status==="pending_original_review").status="reviewed_provisional";assert.throws(()=>validateRelationPilot(bad,reg,own,external));
assert.throws(()=>validateRelationPilot({...d,queue:d.queue.slice(1)},reg,own,external));
const duplicate=structuredClone(d);duplicate.queue[0]=duplicate.queue[1];assert.throws(()=>validateRelationPilot(duplicate,reg,own,external));
console.log("V29: 9 originalavsnittsbaserte og 2 manuelt kildekontrollerte eksterne relasjonsvurderinger, 241 åpne posisjoner, full arbeidsmatrise.");
