import assert from "node:assert/strict";
import fs from "node:fs";
import {webcrypto} from "node:crypto";
import {verifyNavPilot} from "../medieobservatorium/verdiprofil-nav-pilot.mjs";
const d=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v1.json","utf8"));
const run=(data=d,load=async path=>fs.readFileSync(path))=>verifyNavPilot(data,load,webcrypto);
const r=await run(),rows=r.profiles.flatMap(p=>p.profile.rows);
assert.equal(r.profiles.length,2);assert.equal(rows.length,138);
assert.equal(r.profiles.reduce((s,p)=>s+p.summary.counts.positions,0),2070);
assert.equal(rows.filter(x=>x.state==="support").length,60);
assert.equal(rows.filter(x=>x.state==="none").length,75);
assert.equal(rows.filter(x=>x.state==="unresolved").length,3);
assert.equal(rows.filter(x=>x.axis==="freedom"&&x.state==="support").length,23);
assert.equal(rows.filter(x=>x.axis==="rule_of_law"&&x.state==="support").length,37);
for(const mutate of [x=>x.articles[0].rows.pop(),x=>x.articles[0].rows[0].evidence=["oppdiktet"],x=>x.articles[0].rows[0].axis="market",x=>x.articles[0].ordinals.reverse(),x=>x.articles[0].blob="0".repeat(40),x=>x.policy.auto_score=true]){const b=structuredClone(d);mutate(b);await assert.rejects(run(b));}
await assert.rejects(run(d,async p=>p===d.articles[0].path?Buffer.concat([fs.readFileSync(p),Buffer.from(" ")]):fs.readFileSync(p)),/Git-blob/);
console.log("V39: 138 manuelle vurderinger, 2 gjennomgåtte akser i 69 originale avsnitt, 1932 ikke gjennomgåtte posisjoner.");

const expanded=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v2.json","utf8"));
const r2=await run(expanded),rows2=r2.profiles.flatMap(p=>p.profile.rows);
assert.equal(rows2.length,414);
assert.equal(r2.profiles.reduce((s,p)=>s+p.summary.counts.unreviewed,0),1656);
assert.deepEqual(["support","critique","none","unresolved"].map(state=>rows2.filter(x=>x.state===state).length),[122,21,262,9]);
assert.deepEqual(expanded.axes,["freedom","rule_of_law","individual","solidarity","equality","public"]);
for(const [axis,state,count] of [["individual","critique",21],["solidarity","support",20],["equality","support",11],["public","support",31]])assert.equal(rows2.filter(r=>r.axis===axis&&r.state===state).length,count);
for(const a of expanded.articles){const prev=d.articles.find(p=>p.path===a.path);assert.deepEqual(a.rows.filter(r=>d.axes.includes(r.axis)),prev.rows);}
for(const edit of [x=>x.articles[0].rows[0].note+=" endret",x=>x.previous.blob="0".repeat(40),x=>x.articles[1].rows.pop(),x=>x.axes.pop()]){const b=structuredClone(expanded);edit(b);await assert.rejects(run(b));}
console.log("V40: 414 aksevurderinger, seks akser fullstendig gjennomgått, 1656 åpne; V39 bevart.");

const v3=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v3.json","utf8"));
const r3=await run(v3),rows3=r3.profiles.flatMap(p=>p.profile.rows);
assert.equal(rows3.length,828);
assert.equal(r3.profiles.reduce((s,p)=>s+p.summary.counts.unreviewed,0),1242);
assert.deepEqual(["support","critique","mixed","none","unresolved"].map(state=>rows3.filter(r=>r.state===state).length),[190,27,11,582,18]);
assert.deepEqual(v3.axes,[...expanded.axes,"technology","dignity","security","professional_integrity","competence","material_capacity"]);
for(const [axis,state,n] of [["technology","support",8],["technology","critique",3],["technology","mixed",5],["dignity","support",14],["security","support",15],["security","mixed",6],["security","critique",3],["professional_integrity","support",15],["competence","support",3],["material_capacity","support",13]])assert.equal(rows3.filter(r=>r.axis===axis&&r.state===state).length,n);
for(const a of v3.articles){const prev=expanded.articles.find(p=>p.path===a.path);assert.deepEqual(a.rows.filter(r=>expanded.axes.includes(r.axis)),prev.rows);assert.equal(a.scope,prev.scope);}
for(const edit of [x=>x.articles[0].rows[0].note+=" endret",x=>x.previous.blob="0".repeat(40),x=>x.articles[1].rows.pop(),x=>x.axes.pop(),x=>x.articles[0].scope+=" endret",x=>x.articles[0].rows.find(r=>r.state==="mixed").evidence.pop()]){const b=structuredClone(v3);edit(b);await assert.rejects(run(b));}
console.log("V41: 828 vurderinger, 12 fullstendig gjennomgåtte akser, 1242 åpne; V39 og V40 bevart.");

const v4=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v4.json","utf8"));
const r4=await run(v4),rows4=r4.profiles.flatMap(p=>p.profile.rows);
assert.equal(rows4.length,1242);
assert.equal(r4.profiles.reduce((s,p)=>s+p.summary.counts.unreviewed,0),828);
assert.deepEqual(["support","critique","mixed","none","unresolved"].map(state=>rows4.filter(r=>r.state===state).length),[190,31,11,980,30]);
assert.deepEqual(v4.axes,[...v3.axes,"market","labor","growth","consumption","ecology","long_term"]);
for(const [axis,none,unresolved,critique] of [["market",66,3,0],["labor",68,1,0],["growth",58,7,4],["consumption",68,1,0],["ecology",69,0,0],["long_term",69,0,0]]){
 const rows=rows4.filter(r=>r.axis===axis);assert.equal(rows.length,69);assert.deepEqual(["none","unresolved","critique"].map(s=>rows.filter(r=>r.state===s).length),[none,unresolved,critique]);
}
for(const a of v4.articles){const prev=v3.articles.find(p=>p.path===a.path);assert.deepEqual(a.rows.filter(r=>v3.axes.includes(r.axis)),prev.rows);assert.equal(a.scope,prev.scope);}
for(const edit of [x=>x.articles[0].rows[0].note+=" endret",x=>x.previous.blob="0".repeat(40),x=>x.articles[1].rows.pop(),x=>x.axes.pop(),x=>x.articles[0].scope+=" endret"]){const b=structuredClone(v4);edit(b);await assert.rejects(run(b));}
console.log("V42: 1242 vurderinger, atten akser gjennomgått, 828 åpne; V39–V41 bevart.");

const v5=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v5.json","utf8"));
const r5=await run(v5),rows5=r5.profiles.flatMap(p=>p.profile.rows);
assert.equal(rows5.length,1656);
assert.equal(r5.profiles.reduce((s,p)=>s+p.summary.counts.unreviewed,0),414);
assert.deepEqual(["support","critique","mixed","none","unresolved"].map(state=>rows5.filter(r=>r.state===state).length),[193,31,11,1380,41]);
assert.deepEqual(v5.axes,[...v4.axes,"truth","source_criticism","self_correction","authenticity","editorial_independence","democracy"]);
for(const [axis,support,none,unresolved] of [["truth",0,65,4],["source_criticism",2,62,5],["self_correction",0,68,1],["authenticity",0,69,0],["editorial_independence",0,69,0],["democracy",1,67,1]]){
 const rows=rows5.filter(r=>r.axis===axis);assert.equal(rows.length,69);assert.deepEqual(["support","none","unresolved"].map(s=>rows.filter(r=>r.state===s).length),[support,none,unresolved]);
}
for(const a of v5.articles){const prev=v4.articles.find(p=>p.path===a.path);assert.deepEqual(a.rows.filter(r=>v4.axes.includes(r.axis)),prev.rows);assert.equal(a.scope,prev.scope);}
for(const edit of [x=>x.articles[0].rows[0].note+=" endret",x=>x.previous.blob="0".repeat(40),x=>x.articles[1].rows.pop(),x=>x.axes.pop(),x=>x.articles[0].scope+=" endret",x=>x.articles[0].rows.find(r=>r.axis==="source_criticism"&&r.state==="support").evidence=["oppdiktet"]]){const b=structuredClone(v5);edit(b);await assert.rejects(run(b));}
console.log("V43: 1656 vurderinger, 24 akser gjennomgått, 414 åpne; V39–V42 bevart.");

const v6=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-nav-pilot-v6.json","utf8"));
const r6=await run(v6),rows6=r6.profiles.flatMap(p=>p.profile.rows);
assert.equal(rows6.length,2070);
assert.equal(r6.profiles.reduce((s,p)=>s+p.summary.counts.unreviewed,0),0);
assert.deepEqual(["support","critique","mixed","none","unresolved"].map(state=>rows6.filter(r=>r.state===state).length),[216,31,11,1762,50]);
assert.deepEqual(v6.axes,[...v5.axes,"nation","religion","historical_memory","restitution","cultural_continuity","maintenance"]);
for(const [axis,support,none,unresolved] of [["nation",0,69,0],["religion",0,69,0],["historical_memory",0,69,0],["restitution",0,64,5],["cultural_continuity",0,68,1],["maintenance",23,43,3]]){
 const rows=rows6.filter(r=>r.axis===axis);assert.equal(rows.length,69);assert.deepEqual(["support","none","unresolved"].map(s=>rows.filter(r=>r.state===s).length),[support,none,unresolved]);
}
for(const a of v6.articles){const prev=v5.articles.find(p=>p.path===a.path);assert.deepEqual(a.rows.filter(r=>v5.axes.includes(r.axis)),prev.rows);assert.equal(a.scope,prev.scope);}
for(const edit of [x=>x.articles[0].rows[0].note+=" endret",x=>x.previous.blob="0".repeat(40),x=>x.articles[1].rows.pop(),x=>x.axes.pop(),x=>x.articles[0].scope+=" endret",x=>x.articles[0].rows.find(r=>r.axis==="maintenance"&&r.state==="support").evidence=["oppdiktet"]]){const b=structuredClone(v6);edit(b);await assert.rejects(run(b));}
console.log("V44: 2070 vurderinger, alle 30 akser gjennomgått, 50 uavklarte, ingen ikke gjennomgåtte; V39–V43 bevart.");

const {atlasDistribution,STATES}=await import("../medieobservatorium/verdiprofil-atlas-view.mjs");
const all=atlasDistribution(r6.atlas,r6.profiles);
assert.equal(all.rows.length,30);assert.equal(all.units,69);assert.equal(all.positions,2070);
assert.deepEqual(STATES.map(s=>all.totals[s]),[216,31,11,1762,50,0]);assert.equal(all.score,null);
const families=["political_economic","moral_cultural","epistemic","institutional"].map(f=>atlasDistribution(r6.atlas,r6.profiles,"all",f));
assert.equal(families.reduce((n,d)=>n+d.positions,0),2070);
assert.equal(families.reduce((n,d)=>n+d.rows.length,0),30);
for(const s of STATES)assert.equal(families.reduce((n,d)=>n+d.totals[s],0),all.totals[s]);
const separate=r6.profiles.map(p=>atlasDistribution(r6.atlas,r6.profiles,p.path));
assert.deepEqual(separate.map(d=>d.units),[33,36]);
for(const s of STATES)assert.equal(separate.reduce((n,d)=>n+d.totals[s],0),all.totals[s]);
for(const row of all.rows)assert.equal(STATES.reduce((n,s)=>n+row[s],0),69);
const partial=atlasDistribution(r5.atlas,r5.profiles);assert.equal(partial.totals.unreviewed,414);
assert.throws(()=>atlasDistribution(r6.atlas,r6.profiles,"ukjent"));assert.throws(()=>atlasDistribution(r6.atlas,r6.profiles,"all","ukjent"));
const broken=structuredClone(r6.profiles);broken[0].summary.axes[0].none++;assert.throws(()=>atlasDistribution(r6.atlas,broken));
console.log("V45: 30 akser, fire verdifamilier, to artikkelfiltre, full statusfordeling uten totalskår.");

const {reviewPacket,readReviewPacket,unresolvedQueue,compareReview}=await import("../medieobservatorium/verdiprofil-review.mjs");
const queue=unresolvedQueue(r6.profiles);assert.equal(queue.length,50);
assert.equal(new Set(queue.map(q=>q.path+":"+q.unit+":"+q.axis)).size,50);
for(const p of r6.profiles){
 const before=JSON.stringify(p.profile);
 const packet=await reviewPacket(p,webcrypto),parsed=await readReviewPacket(packet,webcrypto);
 assert.equal(packet.positions,p.profile.source.units*30);
 assert.equal(parsed.text,p.text);
 assert.equal(parsed.meta.title,p.profile.source.title);
 assert.deepEqual(Object.keys(packet).sort(),["schema","method","atlas_blob","source","text","instructions","positions"].sort());
 assert.equal(Object.hasOwn(packet,"rows"),false);assert.equal(Object.hasOwn(packet,"priority"),false);
 await assert.rejects(readReviewPacket({...packet,text:packet.text+" endret"},webcrypto));
 await assert.rejects(readReviewPacket({...packet,positions:1},webcrypto));
 await assert.rejects(readReviewPacket({...packet,atlas_blob:"0".repeat(40)},webcrypto));
 const copy=await compareReview(p,p.profile,webcrypto);
 assert.equal(copy.counts.bothReviewed,p.profile.rows.length);
 assert.equal(copy.counts.differentResolved,0);
 assert.equal(copy.independence_verified,false);assert.equal(copy.score,null);
 const partial=structuredClone(p.profile);partial.rows=partial.rows.slice(0,1);
 const report=await compareReview(p,partial,webcrypto);
 assert.equal(report.counts.bothReviewed,1);assert.equal(report.counts.oneReviewed,p.profile.rows.length-1);
 assert.equal(report.priority.length,p.profile.rows.filter(x=>x.state==="unresolved").length);
 const different=structuredClone(p.profile);
 const index=different.rows.findIndex(x=>x.state==="support");assert.ok(index>=0);
 different.rows[index]={...different.rows[index],state:"none",evidence:[],note:"Konstruert avvik i regresjonstest, ikke en virkelig vurdering.",alternative:"Kun test av at en avvikende vurdering registreres."};
 const disagreement=await compareReview(p,different,webcrypto);assert.equal(disagreement.counts.differentResolved,1);assert.equal(disagreement.differences.length,1);
 await assert.rejects(compareReview(p,{...p.profile,source:{...p.profile.source,scope:"En annen avgrensning enn originalen."}},webcrypto));
 assert.equal(JSON.stringify(p.profile),before);
}
console.log("V46: 50 prioriterte posisjoner, to ukodede pakker, kildehash, separat import og avviksrapport; ingen autentisert dobbeltkoding.");

const {compareArticles}=await import("../medieobservatorium/verdiprofil-compare-view.mjs");
const [leftPath,rightPath]=r6.profiles.map(p=>p.path);
const comparison=compareArticles(r6.atlas,r6.profiles,leftPath,rightPath);
assert.equal(comparison.rows.length,30);assert.equal(comparison.leftUnits,33);assert.equal(comparison.rightUnits,36);
assert.equal(comparison.score,null);assert.equal(comparison.representative,false);assert.equal(comparison.independence_verified,false);
const freedom=comparison.rows.find(r=>r.id==="freedom");assert.equal(freedom.left.counts.support,19);assert.equal(freedom.right.counts.support,4);
assert.ok(Math.abs(freedom.delta.support-(100*19/33-100*4/36))<1e-10);
for(const row of comparison.rows){for(const side of [row.left,row.right]){assert.equal(STATES.reduce((n,s)=>n+side.counts[s],0),side.total);assert.ok(Math.abs(STATES.reduce((n,s)=>n+side.rates[s],0)-100)<1e-10);assert.equal(side.unknown,side.counts.unresolved+side.counts.unreviewed);}}
const reverse=compareArticles(r6.atlas,r6.profiles,rightPath,leftPath);for(const row of comparison.rows)for(const s of STATES)assert.ok(Math.abs(row.delta[s]+reverse.rows.find(r=>r.id===row.id).delta[s])<1e-10);
const ep=compareArticles(r6.atlas,r6.profiles,leftPath,rightPath,"epistemic");assert.equal(ep.rows.length,5);
const incomplete=compareArticles(r5.atlas,r5.profiles,leftPath,rightPath);assert.equal(incomplete.rows.find(r=>r.id==="maintenance").left.rates.unreviewed,100);
assert.throws(()=>compareArticles(r6.atlas,r6.profiles,leftPath,leftPath));assert.throws(()=>compareArticles(r6.atlas,r6.profiles,leftPath,"ukjent"));
console.log("V47: to artikler, 30 akser, seks separate statusandeler, riktig nevner, differanser og usikkerhet.");

const {publicationDate,timeline}=await import("../medieobservatorium/verdiprofil-timeline.mjs");
assert.deepEqual(r6.profiles.map(p=>p.published),["2026-11-17","2026-11-16"]);
assert.equal(publicationDate('<meta property="article:published_time" content="2026-02-30">'),null);
assert.equal(publicationDate('<meta property="article:modified_time" content="2026-12-01">'),null);
assert.equal(publicationDate('<meta property="article:published_time" content="2026-11-16"><meta property="article:published_time" content="2026-11-17">'),null);
const series=timeline(r6.atlas,r6.profiles,"freedom");
assert.equal(series.points.length,1);assert.equal(series.points[0].period,"2026-11");assert.equal(series.points[0].units,69);assert.equal(series.points[0].articles.length,2);
assert.equal(series.points[0].counts.support,23);assert.ok(Math.abs(series.points[0].rates.support-100*23/69)<1e-10);
assert.equal(series.trend_verified,false);assert.equal(series.score,null);assert.equal(series.representative,false);
assert.equal(timeline(r6.atlas,r6.profiles,"freedom","quarter").points[0].period,"2026-Q4");
assert.equal(timeline(r6.atlas,r6.profiles,"freedom","year").points[0].period,"2026");
const artificial=structuredClone(r6.profiles);artificial[1].published="2026-08-16";
assert.deepEqual(timeline(r6.atlas,artificial,"freedom").points.map(p=>p.period),["2026-08","2026-11"]);
artificial[1].published=null;assert.equal(timeline(r6.atlas,artificial,"freedom").undated.length,1);
assert.equal(timeline(r5.atlas,r5.profiles,"maintenance").points[0].counts.unreviewed,69);
assert.throws(()=>timeline(r6.atlas,r6.profiles,"freedom","week"));assert.throws(()=>timeline(r6.atlas,[...r6.profiles,r6.profiles[0]],"freedom"));
console.log("V48: publiseringsdatoer fra originaler, måned/kvartal/år, vektede andeler, manglende perioder og usikkerhet; ingen trend påstått.");

const {loadSharedCalibration,sharedSourceReport}=await import("../medieobservatorium/verdiprofil-shared-source.mjs");
const {createRequire}=await import("node:module");
const {detectDichotomies}=createRequire(import.meta.url)("../medieobservatorium/dichotomies.js");
const calibration=await loadSharedCalibration(async path=>fs.readFileSync(path),webcrypto);
const shared=await Promise.all(r6.profiles.map(p=>sharedSourceReport(p,calibration,detectDichotomies,webcrypto)));
assert.deepEqual(shared.map(x=>x.values.reviewed),[990,1080]);
assert.deepEqual(shared.map(x=>x.propaganda.graded),[13,13]);
assert.deepEqual(shared.map(x=>x.propaganda.positive),[0,0]);
assert.deepEqual(shared.map(x=>x.dichotomies.hits.length),[3,0]);
assert.ok(shared.every(x=>x.combinedScore===null&&x.propaganda.sameScope===false&&x.dichotomies.sameScope===true&&x.independence_verified===false));
assert.ok(shared[0].dichotomies.hits.every(x=>x.status==="candidate"&&x.falseDichotomy==="undetermined"));
await assert.rejects(loadSharedCalibration(async path=>Buffer.concat([fs.readFileSync(path),Buffer.from(" ")]),webcrypto));
await assert.rejects(sharedSourceReport({...r6.profiles[0],sourceBlob:"0".repeat(40)},calibration,detectDichotomies,webcrypto));
await assert.rejects(sharedSourceReport({...r6.profiles[0],text:r6.profiles[0].text+" endret"},calibration,detectDichotomies,webcrypto));
const missing=await sharedSourceReport(r6.profiles[0],{...calibration,articles:[]},detectDichotomies,webcrypto);assert.equal(missing.propaganda,null);
assert.deepEqual(r6.profiles.map(p=>p.profile.rows.length),[990,1080]);
console.log("V49: to identiske kildefiler, 26 propagandakriterier, tre dikotomikandidater, separate avgrensninger og ingen felles skår.");

const {loadCorpusSources,buildCorpus}=await import("../medieobservatorium/verdiprofil-corpus.mjs");
const corpusSources=await loadCorpusSources(async path=>fs.readFileSync(path),webcrypto);
const {intakeV63,intakeV64,...historicalCorpusSources}=corpusSources;
const corpusSources63={...historicalCorpusSources,intakeV63};
const corpus=buildCorpus(historicalCorpusSources,r6.profiles);
assert.deepEqual(corpus.counts,{registered:62,v2:2,legacy:26,legacyBlocks:609,sampleArticles:5,samples:12,calibrated:18});
assert.equal(new Set(corpus.rows.map(a=>a.medium)).size,13);
assert.equal(corpus.rows.filter(a=>a.genre==="Leder").length,21);
assert.equal(corpus.rows.filter(a=>a.genre==="Kommentar").length,40);
assert.equal(corpus.rows.filter(a=>a.genre==="Fagkommentar").length,1);
assert.equal(corpus.rows.filter(a=>a.status==="v2_reviewed").length,2);
assert.equal(corpus.rows.filter(a=>a.status==="legacy_only").length,26);
assert.equal(corpus.rows.filter(a=>a.status==="sample_only").length,2);
assert.equal(corpus.rows.filter(a=>a.status==="registered_only").length,32);
assert.equal(corpus.rows.reduce((n,a)=>n+(a.v2?.reviewed||0),0),2070);
assert.equal(corpus.score,null);assert.equal(corpus.representative,false);
assert.equal(corpus.rows.find(a=>a.title==="Selvsagt skal vi være stolte").access,"body_unavailable");
assert.throws(()=>buildCorpus(corpusSources,[...r6.profiles,r6.profiles[0]]));
await assert.rejects(loadCorpusSources(async path=>Buffer.concat([fs.readFileSync(path),Buffer.from(" ")]),webcrypto));
console.log("V50: 62 kilder fra sju låste registre, 13 medier, 609 tidligere tekstblokker og 12 kildeprøver; kun to fullstendige V2-profiler.");

const {summarizeExternal}=await import("../medieobservatorium/verdiprofil-external-review.mjs");
const ext=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v51.json","utf8"));
const extSummary=summarizeExternal(ext,r6.atlas,corpus);
assert.equal(extSummary.articles.length,3);assert.equal(extSummary.units,24);assert.equal(extSummary.positions,720);
assert.deepEqual(extSummary.counts,{support:10,critique:1,mixed:0,none:681,unresolved:28});
assert.equal(extSummary.source_hash_verified,false);assert.equal(extSummary.score,null);
for(const a of extSummary.articles)assert.equal(a.positions,240);
const missingAxis=structuredClone(ext);missingAxis.articles[0].units[0].rows.pop();assert.throws(()=>summarizeExternal(missingAxis,r6.atlas,corpus));
const wrongEvidence=structuredClone(ext);wrongEvidence.articles[0].units[2].rows.find(x=>x.state==="support").evidence=999;assert.throws(()=>summarizeExternal(wrongEvidence,r6.atlas,corpus));
const unknownSource=structuredClone(ext);unknownSource.articles[0].url="https://example.com/unknown";assert.throws(()=>summarizeExternal(unknownSource,r6.atlas,corpus));
assert.equal(corpus.rows.filter(a=>a.v2).length,2);
console.log("V51: 720 separate eksterne aksevurderinger; strukturell kontroll, ikke automatisk fulltekstkontroll.");

const ext52=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v52.json","utf8"));
assert.deepEqual(ext52.articles.slice(0,3),ext.articles);
assert.equal(ext52.previous_blob,"fb7a2ec538393113553d02f167dfa9b2872f0626");
const ext52Summary=summarizeExternal(ext52,r6.atlas,corpus);
assert.equal(ext52Summary.articles.length,5);assert.equal(ext52Summary.units,71);assert.equal(ext52Summary.positions,2130);
assert.deepEqual(ext52Summary.counts,{support:20,critique:1,mixed:0,none:2055,unresolved:54});
assert.deepEqual(ext52Summary.articles.slice(3).map(a=>a.positions),[690,720]);
assert.ok(ext52Summary.articles.slice(3).every(a=>a.genre==="Kommentar"&&a.author==="Roger Aarli-Grøndalen"));
assert.equal(ext52Summary.source_hash_verified,false);
console.log("V52: 1410 nye vurderinger i to avgrensede signerte kommentarer; V51 bevart.");

const ext53=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v53.json","utf8"));
assert.deepEqual(ext53.articles.slice(0,5),ext52.articles);
assert.equal(ext53.previous_blob,"1e4fa6f44be08c815e8046c612f0e92d35b4ca61");
const ext53Summary=summarizeExternal(ext53,r6.atlas,corpus);
assert.equal(ext53Summary.articles.length,8);assert.equal(ext53Summary.units,168);assert.equal(ext53Summary.positions,5040);
assert.deepEqual(ext53Summary.counts,{support:28,critique:2,mixed:0,none:4915,unresolved:95});
assert.deepEqual(ext53Summary.articles.slice(5).map(a=>a.positions),[810,990,1110]);
assert.ok(ext53Summary.articles.slice(5).every(a=>a.genre==="Kommentar"&&a.author==="Thomas Vermes"&&a.medium==="ABC Nyheter"));
assert.equal(ext53Summary.source_hash_verified,false);
console.log("V53: 2910 nye posisjoner i tre signerte kommentarer; tidligere profiler bevart.");

const ext54=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v54.json","utf8"));
assert.deepEqual(ext54.articles.slice(0,8),ext53.articles);
assert.equal(ext54.previous_blob,"353250efb8fc800d08ca2440e12cb14d513362a6");
const ext54Summary=summarizeExternal(ext54,r6.atlas,corpus);
assert.equal(ext54Summary.articles.length,11);assert.equal(ext54Summary.units,259);assert.equal(ext54Summary.positions,7770);
assert.deepEqual(ext54Summary.counts,{support:38,critique:2,mixed:0,none:7566,unresolved:164});
assert.deepEqual(ext54Summary.articles.slice(8).map(a=>a.positions),[1530,540,660]);
assert.deepEqual(ext54Summary.articles.slice(8).map(a=>a.medium),["Steigan.no","Steigan.no","Dagsavisen"]);
assert.equal(ext54Summary.source_hash_verified,false);
console.log("V54: 2730 nye posisjoner i tre signerte kommentarer; V53 bevart.");

const ext55=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v55.json","utf8"));
assert.deepEqual(ext55.articles.slice(0,11),ext54.articles);
assert.equal(ext55.previous_blob,"ed2620cfc5058ec21c02c5556d58f0a7268361a6");
const ext55Summary=summarizeExternal(ext55,r6.atlas,corpus);
assert.equal(ext55Summary.articles.length,13);assert.equal(ext55Summary.units,282);assert.equal(ext55Summary.positions,8460);
assert.deepEqual(ext55Summary.counts,{support:50,critique:2,mixed:0,none:8201,unresolved:207});
assert.deepEqual(ext55Summary.articles.slice(11).map(a=>a.positions),[390,300]);
assert.deepEqual(ext55Summary.articles.slice(11).map(a=>a.medium),["Vårt Land","Document.no"]);
assert.equal(ext55Summary.source_hash_verified,false);
console.log("V55: 690 nye posisjoner i to avgrensede kommentarer; V54 bevart.");

const ext56=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v56.json","utf8"));
assert.deepEqual(ext56.articles.slice(0,13),ext55.articles);
assert.equal(ext56.previous_blob,"8fa6bd1af2701ee9f6ee160a881597764fdf831d");
const ext56Summary=summarizeExternal(ext56,r6.atlas,corpus);
assert.equal(ext56Summary.articles.length,17);assert.equal(ext56Summary.units,318);assert.equal(ext56Summary.positions,9540);
assert.deepEqual(ext56Summary.counts,{support:69,critique:3,mixed:0,none:9225,unresolved:243});
assert.deepEqual(ext56Summary.articles.slice(13).map(a=>a.positions),[240,360,240,240]);
assert.ok(ext56Summary.articles.slice(13).every(a=>a.medium==="Dagsavisen"&&a.genre==="Leder"));
assert.equal(ext56Summary.source_hash_verified,false);
console.log("V56: 1080 nye posisjoner i fire lederartikler; V55 bevart.");

const ext58=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v58.json","utf8"));
const previous58=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v57.json","utf8"));
assert.deepEqual(ext58.articles.slice(0,previous58.articles.length),previous58.articles);
assert.deepEqual(previous58.articles.slice(0,ext56.articles.length),ext56.articles);
const summary58=summarizeExternal(ext58,r6.atlas,corpus);
assert.equal(summary58.articles.length,23);
assert.equal(summary58.units,479);
assert.equal(summary58.positions,14370);
assert.deepEqual(summary58.counts,{support:95,critique:6,mixed:0,none:13942,unresolved:327});
assert.deepEqual(summary58.articles.slice(-3).map(a=>a.positions),[570,1020,840]);
assert.ok(summary58.articles.slice(-3).every(a=>a.source_checked==="2026-12-16"));
assert.equal(summary58.source_hash_verified,false);
console.log("V58: 2430 nye posisjoner; tidligere register bevart.");

const ext61=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v61.json","utf8"));
assert.deepEqual(ext61.articles.slice(0,ext58.articles.length),ext58.articles);
assert.equal(ext61.previous_blob,"cc5097dbf4540b1db2f59df4784745c64918d6a2");
const summary61=summarizeExternal(ext61,r6.atlas,corpus);
assert.equal(summary61.articles.length,26);
assert.equal(summary61.units,507);
assert.equal(summary61.positions,15210);
assert.deepEqual(summary61.counts,{"support":107,"critique":6,"mixed":0,"none":14706,"unresolved":391});
assert.deepEqual(summary61.articles.slice(-3).map(a=>a.positions),[180,240,420]);
assert.ok(summary61.articles.slice(-3).every(a=>a.source_checked==="2026-12-27"));
assert.equal(summary61.source_hash_verified,false);
assert.equal(summary61.score,null);
console.log("V61: 840 nye posisjoner; tidligere register bevart.");

const ext62=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v62.json","utf8"));
assert.deepEqual(ext62.articles.slice(0,ext61.articles.length),ext61.articles);
assert.equal(ext62.previous_blob,"5103d0e194ac711fac6f09293ae67209e33d6054");
const summary62=summarizeExternal(ext62,r6.atlas,corpus);
assert.equal(summary62.articles.length,28);
assert.equal(summary62.units,550);
assert.equal(summary62.positions,16500);
assert.deepEqual(summary62.counts,{"support":116,"critique":6,"mixed":0,"none":15923,"unresolved":455});
assert.deepEqual(summary62.articles.slice(-2).map(a=>a.positions),[1020,270]);
assert.ok(summary62.articles.slice(-2).every(a=>a.source_checked==="2026-12-27"));
assert.equal(summary62.source_hash_verified,false);
assert.equal(summary62.score,null);
console.log("V62: 1290 nye posisjoner; tidligere register bevart.");

const expandedCorpus63=buildCorpus(corpusSources63,r6.profiles);
assert.deepEqual(expandedCorpus63.rows.slice(0,corpus.rows.length),corpus.rows);
assert.deepEqual(expandedCorpus63.counts,{...corpus.counts,registered:65});
assert.equal(expandedCorpus63.rows.filter(a=>a.registers.includes("intakeV63")).length,3);
assert.ok(expandedCorpus63.rows.slice(-3).every(a=>a.access==="open_manual"&&a.status==="registered_only"));
for(const mutate of [x=>x.intakeV63.articles.push(x.intakeV63.articles[0]),x=>x.intakeV63.articles[0].access="paywall",x=>x.intakeV63.articles[0].url=corpus.rows[0].url,x=>x.intakeV63.policy.fulltext_stored=true,x=>x.intakeV63.articles[0].role=""]){
 const bad=structuredClone(corpusSources);mutate(bad);assert.throws(()=>buildCorpus(bad,r6.profiles));
}
const ext63=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v63.json","utf8"));
assert.deepEqual(ext63.articles.slice(0,ext62.articles.length),ext62.articles);
assert.equal(ext63.previous_blob,"7405f97b73f4fc48b60f9c38d1b84fe70a21e06a");
const summary63=summarizeExternal(ext63,r6.atlas,expandedCorpus63);
assert.equal(summary63.articles.length,31);
assert.equal(summary63.units,587);
assert.equal(summary63.positions,17610);
assert.deepEqual(summary63.counts,{"support":126,"critique":6,"mixed":0,"none":16976,"unresolved":502});
assert.deepEqual(summary63.articles.slice(-3).map(a=>a.positions),[270,390,450]);
assert.ok(summary63.articles.slice(-3).every(a=>a.source_checked==="2026-12-27"));
assert.equal(summary63.score,null);assert.equal(summary63.source_hash_verified,false);
assert.throws(()=>summarizeExternal(ext63,r6.atlas,corpus));
console.log("V63: nytt separat kilderegister, 1110 akseposisjoner; tidligere kilder og vurderinger er bevart.");

const expandedCorpus64=buildCorpus(corpusSources,r6.profiles);
assert.deepEqual(expandedCorpus64.rows.slice(0,65),expandedCorpus63.rows);
assert.deepEqual(expandedCorpus64.counts,{...expandedCorpus63.counts,registered:67});
assert.equal(expandedCorpus64.rows.filter(a=>a.registers.includes("intakeV64")).length,2);
assert.ok(expandedCorpus64.rows.slice(-2).every(a=>a.access==="open_manual"));
for(const mutate of [x=>x.intakeV64.articles.push(x.intakeV63.articles[0]),x=>x.intakeV64.articles[0].access="paywall",x=>x.intakeV64.version="v63"]){
 const bad=structuredClone(corpusSources);mutate(bad);assert.throws(()=>buildCorpus(bad,r6.profiles));
}
const ext64=JSON.parse(fs.readFileSync("medieobservatorium/verdiprofil-external-v64.json","utf8"));
assert.deepEqual(ext64.articles.slice(0,ext63.articles.length),ext63.articles);
assert.equal(ext64.previous_blob,"545fe8abcff930594a17ea669b69ac19b39fb106");
const summary64=summarizeExternal(ext64,r6.atlas,expandedCorpus64);
assert.equal(summary64.articles.length,33);
assert.equal(summary64.units,613);
assert.equal(summary64.positions,18390);
assert.deepEqual(summary64.counts,{"support":129,"critique":6,"mixed":0,"none":17733,"unresolved":522});
assert.deepEqual(summary64.articles.slice(-2).map(a=>a.positions),[180,600]);
assert.ok(summary64.articles.slice(-2).every(a=>a.source_checked==="2026-12-28"));
assert.equal(summary64.score,null);assert.equal(summary64.source_hash_verified,false);
assert.throws(()=>summarizeExternal(ext64,r6.atlas,expandedCorpus63));
console.log("V64: 780 nye akseposisjoner; alle tidligere vurderinger er bevart.");
