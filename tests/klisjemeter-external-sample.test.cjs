"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const data=require("../klisjemeter/external-sample-2026-12-13.json"),queue=require("../klisjemeter/article-queue.json");
test("both and only eligible queue entries measured",()=>{
 assert.deepEqual(data.articles.map(x=>x.rank),queue.articles.filter(x=>x.status==="pending").map(x=>x.rank));
 for(const a of data.articles){const q=queue.articles.find(x=>x.rank===a.rank);assert.equal(a.url,q.url);assert.equal(a.title,q.title);assert.equal(a.published,q.published);}
 const b=fs.readFileSync("klisjemeter/article-queue.json");assert.equal(crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex"),data.queue_blob);
});
test("separate positive denominators and candidate counts; no unsupported confirmation",()=>{
 for(const a of data.articles){assert.equal(a.confirmed_editorial,null);assert.equal(a.status,"candidate_measurement");for(const k of ["editorial","quotes","headline"]){assert.ok(Number.isSafeInteger(a[k].words)&&a[k].words>0);assert.ok(Number.isSafeInteger(a[k].segments)&&a[k].segments>0);assert.ok(Array.isArray(a[k].candidate_ids));}}
 const expected={articles:data.articles.length};for(const [k,p] of [["editorial","editorial"],["quotes","quote"],["headline","headline"]]){expected[p+"_words"]=data.articles.reduce((n,a)=>n+a[k].words,0);expected[p+"_candidates"]=data.articles.reduce((n,a)=>n+a[k].candidate_ids.length,0);}assert.deepEqual(data.summary,expected);
});
