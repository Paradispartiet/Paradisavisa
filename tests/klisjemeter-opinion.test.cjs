"use strict";
const test=require("node:test"),assert=require("node:assert/strict");
const {opinionCampaignProgress}=require("../klisjemeter/measure.js"),data=require("../klisjemeter/opinion-campaign.json");
const copy=()=>JSON.parse(JSON.stringify(data));
test("eight discovered, no measurements, four per genre",()=>{const p=opinionCampaignProgress(data);assert.equal(p.discovered,8);assert.equal(p.measured,0);assert.equal(p.paywall,7);assert.equal(p.permission_pending,1);assert.equal(p.groups.length,4);assert.ok(p.groups.every(g=>g.discovered===2));});
test("reject mixed news or external genre",()=>{const x=copy();x.articles[0].genre="Nyhet";assert.throws(()=>opinionCampaignProgress(x));});
test("reject missing author or named institutional leader",()=>{for(const [i,a] of [[0,null],[2,"Person"]]){const x=copy();x.articles[i].author=a;assert.throws(()=>opinionCampaignProgress(x));}});
test("reject duplicate URL and false measurement",()=>{let x=copy();x.articles[1].url=x.articles[0].url;assert.throws(()=>opinionCampaignProgress(x));x=copy();x.articles[0].status="measured";assert.throws(()=>opinionCampaignProgress(x));});
test("reject invalid date or unsafe role evidence",()=>{for(const o of [{published:"2026-02-30"},{role_source:"javascript:alert(1)"}]){const x=copy();Object.assign(x.articles[0],o);assert.throws(()=>opinionCampaignProgress(x));}});
