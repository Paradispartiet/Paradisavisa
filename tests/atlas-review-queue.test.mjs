import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {buildReviewQueue} from "../scripts/atlas-review-queue.mjs";
const read=p=>JSON.parse(fs.readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const refs=read("kategoriatlas-data.json"),reg=read("kategoriatlas-kandidater.json"),stats=read("kategoriatlas-statistikk.json");
test("live review queue covers every candidate and does not mutate registers",()=>{
 const before=JSON.stringify([reg,stats]),q=buildReviewQueue(refs,reg,stats);
 assert.equal(q.totals.candidates,reg.candidates.length);assert.equal(q.batch.length,25);
 assert.equal(q.remaining,reg.candidates.length-25);assert.equal(JSON.stringify([reg,stats]),before);
 assert.deepEqual(q.policy,{network_requests:false,paid_model_calls:false,automatic_approval:false,automatic_publication:false});
 assert.equal(new Set(q.source_groups.flatMap(g=>g.candidate_ids)).size,reg.candidates.length);
 assert.ok(q.batch.every(x=>x.state==="pending_evidence_review"&&x.aha_analysis==="not_run"&&/^[a-f0-9]{64}$/.test(x.candidate_sha256)));
});
test("metadata-only item cannot be confused with imported statistics",()=>{
 const q=buildReviewQueue(refs,reg,stats,{limit:100});
 const m=q.batch.find(x=>x.candidate_id==="samfunnsatlas:nr-09174-omfang");
 assert.equal(m.metadata_only,true);assert.equal(m.priority,1);assert.equal(m.series_ids.length,0);
});
test("deterministic batches, scope and unique source grouping",()=>{
 const q=buildReviewQueue(refs,reg,stats,{atlas:"sportsstatistikk",limit:10});
 assert.equal(q.totals.candidates,reg.candidates.filter(c=>c.atlas_id==="sportsstatistikk").length);
 assert.deepEqual(q,buildReviewQueue(refs,reg,stats,{atlas:"sportsstatistikk",limit:10}));
 assert.equal(new Set(q.source_groups.map(g=>JSON.stringify([g.atlas_id,g.url]))).size,q.source_groups.length);
 for(const x of q.batch)for(const id of x.series_ids)assert.ok(stats.series.find(s=>s.id===id).related_candidates.includes(x.candidate_id));
});
test("missing access has priority without approval, invalid scope and limits fail closed",()=>{
 const copy=structuredClone(reg);copy.candidates[0].sources[0].access="search_excerpt";
 const q=buildReviewQueue(refs,copy,stats,{limit:1});assert.equal(q.batch[0].candidate_id,copy.candidates[0].id);
 assert.equal(q.batch[0].priority,0);assert.equal(q.batch[0].state,"pending_evidence_review");
 for(const limit of [0,101,1.5])assert.throws(()=>buildReviewQueue(refs,reg,stats,{limit}),/invalid_review_limit/);
 assert.throws(()=>buildReviewQueue(refs,reg,stats,{atlas:"unknown"}),/invalid_review_atlas/);
});

test("stable pagination reaches all candidates without repeats",()=>{const ids=[];let offset=0;do{const q=buildReviewQueue(refs,reg,stats,{limit:100,offset});ids.push(...q.batch.map(x=>x.candidate_id));offset=q.next_offset;}while(offset!==null);assert.equal(ids.length,reg.candidates.length);assert.equal(new Set(ids).size,ids.length);assert.throws(()=>buildReviewQueue(refs,reg,stats,{offset:-1}),/invalid_review_offset/);});
