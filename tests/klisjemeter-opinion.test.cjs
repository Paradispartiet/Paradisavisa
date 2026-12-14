"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionCampaignProgress}=require("../klisjemeter/measure.js"),data=require("../klisjemeter/opinion-campaign.json");
const copy=()=>JSON.parse(JSON.stringify(data));
test("thirty-seven discovered, no measurement without snapshot",()=>{const p=opinionCampaignProgress(data);assert.equal(p.discovered,37);assert.equal(p.measured,0);assert.equal(p.paywall,22);assert.equal(p.permission_pending,2);assert.equal(p.groups.length,13);assert.ok(p.groups.every(g=>g.discovered>=1));});
test("reject mixed news or external genre",()=>{const x=copy();x.articles[0].genre="Nyhet";assert.throws(()=>opinionCampaignProgress(x));});
test("reject missing author or named institutional leader",()=>{for(const [i,a] of [[0,null],[2,"Person"]]){const x=copy();x.articles[i].author=a;assert.throws(()=>opinionCampaignProgress(x));}});
test("reject duplicate URL and false measurement",()=>{let x=copy();x.articles[1].url=x.articles[0].url;assert.throws(()=>opinionCampaignProgress(x));x=copy();x.articles[0].status="measured";assert.throws(()=>opinionCampaignProgress(x));});
test("reject invalid date or unsafe role evidence",()=>{for(const o of [{published:"2026-02-30"},{role_source:"javascript:alert(1)"}]){const x=copy();Object.assign(x.articles[0],o);assert.throws(()=>opinionCampaignProgress(x));}});

const sample=require("../klisjemeter/opinion-sample-2026-12-13.json");
test("thirteen open opinion candidate measurements only",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.measured,13);assert.equal(p.discovered,37);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Leder").measured,6);});
test("reject measuring paywalled or duplicated source",()=>{const m=sample.articles[0];assert.throws(()=>opinionCampaignProgress(data,{articles:[m,m]}));assert.throws(()=>opinionCampaignProgress(data,{articles:[{...m,url:data.articles[0].url,genre:data.articles[0].genre,medium:data.articles[0].medium}]}));});

test("one measured named commentary and six institutional editorials",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Kommentar").measured,1);assert.equal(p.groups.find(g=>g.medium==="Dagsavisen"&&g.genre==="Leder").measured,6);});

test("ABC Nyheter has a separately attributed comment",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="ABC Nyheter"&&g.genre==="Kommentar").measured,3);});

test("signed specialist-media comments remain separate",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Journalisten"&&g.genre==="Kommentar").measured,2);assert.equal(p.groups.find(g=>g.medium==="Dagens Perspektiv"&&g.genre==="Kommentar").measured,0);});

test("Vårt Land is a separate measured outlet; Subjekt not measured",()=>{const p=opinionCampaignProgress(data,sample);assert.equal(p.groups.find(g=>g.medium==="Vårt Land"&&g.genre==="Kommentar").measured,1);assert.equal(p.groups.find(g=>g.medium==="Subjekt"&&g.genre==="Kommentar").measured,0);});

test("two new source-verified core measurements retain scope and source blobs",()=>{const rows=sample.articles.filter(a=>a.engine_verification?.type==="exact_core_function_source");assert.equal(rows.length,2);for(const r of rows){assert.ok(r.scope);assert.equal(r.engine_verification.source_commit,"d450487a54a11457e037a9d0a52e4e455ec30f2c");assert.match(r.engine_verification.matcher_blob,/^[0-9a-f]{40}$/);assert.match(r.engine_verification.adapter_blob,/^[0-9a-f]{40}$/);}});
