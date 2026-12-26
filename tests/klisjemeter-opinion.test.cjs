"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionCampaignProgress}=require("../klisjemeter/measure.js"),data=require("../klisjemeter/opinion-campaign.json");
const copy=()=>JSON.parse(JSON.stringify(data));
test("thirty-eight open sources, no measurement without snapshot",()=>{const p=opinionCampaignProgress(data);assert.equal(p.discovered,38);assert.equal(p.measured,0);assert.equal(p.paywall,0);assert.equal(p.permission_pending,0);assert.equal(p.groups.length,7);assert.ok(p.groups.every(g=>g.discovered>=1));});
test("reject mixed news or external genre",()=>{const x=copy();x.articles[0].genre="Nyhet";assert.throws(()=>opinionCampaignProgress(x));});
test("reject missing author or named institutional leader",()=>{for(const [genre,a] of [["Kommentar",null],["Leder","Person"]]){const x=copy();x.articles.find(r=>r.genre===genre).author=a;assert.throws(()=>opinionCampaignProgress(x));}});
test("reject duplicate URL and false measurement",()=>{let x=copy();x.articles[1].url=x.articles[0].url;assert.throws(()=>opinionCampaignProgress(x));x=copy();x.articles[0].status="measured";assert.throws(()=>opinionCampaignProgress(x));});
test("reject invalid date or unsafe role evidence",()=>{for(const o of [{published:"2026-02-30"},{role_source:"javascript:alert(1)"}]){const x=copy();Object.assign(x.articles[0],o);assert.throws(()=>opinionCampaignProgress(x));}});

const sample=require("../klisjemeter/opinion-sample-2026-12-13.json");
test("thirty-eight open opinion candidate measurements",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.measured,38);assert.equal(p.discovered,38);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Leder").measured,11);});
test("reject measuring paywalled or duplicated source",()=>{const m=sample.articles[0];assert.throws(()=>opinionCampaignProgress(data,{articles:[m,m]}));const a=copy();a.articles.find(r=>r.url===m.url).access="paywall";assert.throws(()=>opinionCampaignProgress(a,{articles:[m]}));});

test("ten measured named commentaries and eleven institutional editorials",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Kommentar").measured,10);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Leder").measured,11);});

test("ABC Nyheter has a separately attributed comment",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="ABC Nyheter"&&g.genre==="Kommentar").measured,5);});

test("signed specialist-media comments remain separate",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Journalisten"&&g.genre==="Kommentar").measured,3);assert.ok(!p.groups.some(g=>g.medium==="Dagens Perspektiv"));});

test("Vårt Land is a separate measured outlet; Subjekt not measured",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Vårt Land"&&g.genre==="Kommentar").measured,1);assert.ok(!p.groups.some(g=>g.medium==="Subjekt"));});

test("two new source-verified core measurements retain scope and source blobs",()=>{const rows=sample.articles.filter(a=>a.engine_verification?.source_commit==="d450487a54a11457e037a9d0a52e4e455ec30f2c");assert.equal(rows.length,2);for(const r of rows){assert.ok(r.scope);assert.equal(r.engine_verification.source_commit,"d450487a54a11457e037a9d0a52e4e455ec30f2c");assert.match(r.engine_verification.matcher_blob,/^[0-9a-f]{40}$/);assert.match(r.engine_verification.adapter_blob,/^[0-9a-f]{40}$/);}});

test("V25 three new leaders have exact source metadata; DN is not measured",()=>{const p=opinionCampaignProgress(data,sample);assert.ok(!p.groups.some(g=>g.medium==="Dagens Næringsliv"));const rows=sample.articles.filter(a=>a.engine_verification?.source_commit==="c5010fc9a82f9214f3f44c6bc0a0cf8814584ac6");assert.equal(rows.length,3);assert.ok(rows.every(r=>r.genre==="Leder"&&r.scope&&r.engine_verification.matcher_blob==="985f291e483c61c80a8bce6723f0033108cb3d3c"&&r.engine_verification.adapter_blob==="1dbaa88a1c76fce77cc6f2a22d0999f72a1553d0"));});

test("forskning.no comments are a separate supplement",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="forskning.no"&&g.genre==="Kommentar").measured,4);});

const {opinionBalancedProgress}=require("../klisjemeter/measure.js");
test("main quota excludes supplements and includes undiscovered Dagbladet groups",()=>{
 const p=opinionBalancedProgress(data,sample);
 assert.equal(p.target,100);assert.equal(p.discovered,20);assert.equal(p.measured,20);assert.equal(p.remaining,80);assert.equal(p.undiscovered,80);
 assert.deepEqual(p.supplement,{discovered:18,measured:18});assert.equal(p.groups.length,10);
 assert.equal(p.groups.filter(g=>g.medium==="Dagbladet").length,2);
 assert.ok(p.groups.filter(g=>g.medium==="Dagbladet").every(g=>g.measured===0&&g.undiscovered===10));
 assert.equal(p.groups.reduce((n,g)=>n+g.paywall+g.permission_pending+g.ready+g.measured+g.undiscovered,0),100);
});
test("balanced quota rejects inconsistent targets and duplicate outlets",()=>{
 const a=copy();a.balanced_design.per_group=11;assert.throws(()=>opinionBalancedProgress(a,sample));
 const b=copy();b.balanced_design.outlets[1]=b.balanced_design.outlets[0];assert.throws(()=>opinionBalancedProgress(b,sample));
});
test("sources beyond a genre quota count only as supplements",()=>{
 const a=copy(),s=JSON.parse(JSON.stringify(sample));
 const source=a.articles.find(x=>x.medium==="Dagsavisen"&&x.genre==="Leder"&&x.access==="open_manual");
 const m=s.articles.find(x=>x.url===source.url);
 a.articles.push({...source,rank:12,url:"https://example.org/extra-leader"});
 s.articles.push({...m,url:"https://example.org/extra-leader"});
 const p=opinionBalancedProgress(a,s);assert.equal(p.measured,20);assert.equal(p.discovered,20);assert.equal(p.supplement.measured,19);assert.equal(p.supplement.discovered,19);
});

test("active open-only campaign rejects closed and uncertain sources even without measurements",()=>{for(const access of ["paywall","permission_pending","available_authorized"]){const a=copy();a.articles[0].access=access;assert.throws(()=>opinionCampaignProgress(a));}assert.ok(data.articles.every(a=>a.access==="open_manual"));});

test("V34 queue measured and incomplete leader corrected",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="forskning.no").measured,4);const m=sample.articles.find(a=>a.url.endsWith("/10476556"));assert.equal(m.correction.previous_words,168);assert.equal(m.editorial.segments,8);assert.ok(m.editorial.words>168);});

test("Medier24 open-only supplement has four sources and four measurements",()=>{const p=opinionCampaignProgress(data,sample),g=p.groups.find(g=>g.medium==="Medier24"&&g.genre==="Kommentar");assert.equal(g.discovered,4);assert.equal(g.measured,4);assert.equal(g.open_manual,4);assert.equal(p.discovered-p.measured,0);});

test("V41 retains the historical measurement and adds an independently separated source",()=>{const m=sample.articles.find(a=>a.url.endsWith("/10667742"));assert.equal(m.editorial.words,1043);assert.equal(m.editorial.segments,23);assert.equal(m.quotes.words,12);assert.equal(m.quotes.segments,2);assert.equal(m.reverification.checked_date,"2026-12-22");assert.deepEqual(m.editorial.candidates,[{entry_id:"kl-00537",segment:22}]);const n=sample.articles.find(a=>a.url.endsWith("/5388137"));assert.equal(n.editorial.words,519);assert.equal(n.editorial.segments,15);assert.equal(n.editorial.candidates.length,0);assert.equal(n.quotes.words,7);assert.equal(n.headline.words,4);});

test("V42 new open sources have stable field totals",()=>{for(const [id,words,candidates,quoteWords] of [["10208283",827,1,4],["8068183",833,2,51],["6859300",847,0,58]]){const a=sample.articles.find(x=>x.url.endsWith("/"+id));assert.equal(a.editorial.words,words);assert.equal(a.editorial.candidates.length,candidates);assert.equal(a.quotes.words,quoteWords);assert.equal(a.engine_verification.source_commit,"69ac22caa731af00e2ba782628a0487d5adea3a0");}});

test("V43 four open Dagsavisen comments retain separate fields and no candidates",()=>{for(const [id,words,segments,quoteWords,quoteSegments,headlineWords] of [["5669134",932,24,2,1,3],["4905970",500,12,14,1,8],["9741239",1187,23,20,2,4],["9702834",1070,19,51,2,3]]){const a=sample.articles.find(x=>x.url.endsWith("/"+id));const meta=data.articles.find(x=>x.url===a.url);assert.equal(meta.access,"open_manual");assert.equal(meta.medium,"Dagsavisen");assert.equal(meta.genre,"Kommentar");assert.equal(a.editorial.words,words);assert.equal(a.editorial.segments,segments);assert.equal(a.quotes.words,quoteWords);assert.equal(a.quotes.segments,quoteSegments);assert.equal(a.headline.words,headlineWords);assert.ok(["editorial","quotes","headline"].every(k=>a[k].candidates.length===0));assert.equal(a.engine_verification.source_commit,"d04c934cedfa727de8a0f7bfecd903c7e78760a9");}});
