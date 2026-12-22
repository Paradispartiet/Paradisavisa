import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { buildReviewQueue } from '../scripts/atlas-review-queue.mjs';

const read = (p) => fs.readFileSync(new URL('../'+p, import.meta.url));
const registryBytes=read('kategoriatlas-kandidater.json');
const statsBytes=read('kategoriatlas-statistikk.json');
const registry=JSON.parse(registryBytes), stats=JSON.parse(statsBytes);
const refs=JSON.parse(read('kategoriatlas-data.json'));
const gitBlob=(buf)=>createHash('sha1').update('blob '+buf.length+'\0').update(buf).digest('hex');
// The only approved historical equivalence is a title-only repair, proven by the exact old Git blob hash.
const currentRegistryHash=gitBlob(registryBytes);
const historicalFilmTitleHash=gitBlob(Buffer.from(registryBytes.toString('utf8').replaceAll('Filmåret 2026 – alle årslistene','Filmåret 2026 – kritikernes favoritter')));
const sameRegistryRevision=sha=>sha===currentRegistryHash||(sha==='6b77a0654aebac926873dd1276a99a5e6bd87303'&&historicalFilmTitleHash===sha);
const candidates=new Map(registry.candidates.map(x=>[x.id,x]));
const files=fs.readdirSync(new URL('../redaksjon/',import.meta.url))
  .map(name=>({name,match:/^atlas-fagkontroll-v(\d+)-pulje-(\d+)\.json$/.exec(name)}))
  .filter(x=>x.match).sort((a,b)=>Number(a.match[2])-Number(b.match[2]));
test('Fagkontrolljournaler: sammenhengende puljer, kildebelegg og ingen duplikater',()=>{
  assert.ok(files.length>=6);
  const seen=new Set();
  for(const [i,{name,match}] of files.entries()){
    assert.equal(Number(match[2]),i+1);
    assert.equal(Number(match[1]),59+i);
    const d=JSON.parse(read('redaksjon/'+name));
    assert.equal(d.schema,'paradisavisa.atlas-claim-review.v1');
    assert.match(d.checked_at,/^\d{4}-\d{2}-\d{2}$/);
    assert.match(d.registry_blob_sha,/^[a-f0-9]{40}$/);
    assert.match(d.statistics_blob_sha,/^[a-f0-9]{40}$/);
    assert.equal(d.entries.length,Math.min(25,506-i*25));
    assert.ok(d.review_method?.trim());
    assert.ok(d.limitations?.length);
    for(const e of d.entries){
      assert.ok(!seen.has(e.candidate_id),'Duplicate candidate: '+e.candidate_id);
      seen.add(e.candidate_id);
      assert.ok(['supported','partial','revision_required'].includes(e.status));
      assert.ok(e.claim_at_review?.trim() && e.anchor?.trim() && e.assessment?.trim());
      assert.ok(e.source_urls?.length && e.source_urls.every(s=>/^https:\/\//.test(s)));
      assert.ok(Array.isArray(e.linked_series_ids));
      assert.equal(new Set(e.linked_series_ids).size,e.linked_series_ids.length);
      assert.equal(e.series_values_verified,false);
      assert.equal(e.source_snapshot_sha256,null);
      assert.equal(e.rights_verified,false);
      assert.equal(e.aha_analysis,'not_run');
      assert.equal(e.editorial_approval,false);
      if(sameRegistryRevision(d.registry_blob_sha)){
        const c=candidates.get(e.candidate_id);
        assert.ok(c,'Missing candidate '+e.candidate_id);
        assert.equal(e.claim_at_review,c.summary);
        assert.ok(c.sources.every(s=>e.source_urls.includes(s.url)));
      }
      if(d.statistics_blob_sha===gitBlob(statsBytes)){
        const expected=stats.series.filter(s=>s.related_candidates.includes(e.candidate_id)).map(s=>s.id).sort();
        assert.deepEqual([...e.linked_series_ids].sort(),expected);
      }
    }
    if(sameRegistryRevision(d.registry_blob_sha)&&d.statistics_blob_sha===gitBlob(statsBytes)){
      const q=buildReviewQueue(refs,registry,stats,{limit:25,offset:i*25});
      // Queue position is an independent integrity check, not a source-quality assertion.
      assert.deepEqual(d.entries.map(e=>e.candidate_id),q.batch.map(e=>e.candidate_id));
    }
  }
});
