"use strict";
const fs=require("node:fs");const {normalize,reconcile}=require("./locl-kalender.cjs");
(async()=>{const response=await fetch("https://locl.no/api/v1/events?city=oslo&days=14&limit=500",{headers:{"Accept":"application/json","User-Agent":"Paradisavisa calendar pilot (https://github.com/Paradispartiet/Paradisavisa)"},redirect:"error",signal:AbortSignal.timeout(30000)});
if(response.status===429){const report={source:"Locl",status:"rate_limited",httpStatus:429,retryAfter:response.headers.get("retry-after"),publication:"not activated",received:null};fs.mkdirSync("tmp-locl",{recursive:true});fs.writeFileSync("tmp-locl/report.json",JSON.stringify(report,null,2)+"\n");console.warn("Locl rate limited; no retry and no data imported. "+JSON.stringify(report));return}
if(!response.ok)throw Error("Locl HTTP "+response.status);
if(!(response.headers.get("content-type")||"").includes("json"))throw Error("Unexpected content type");
const raw=await response.text();if(raw.length>4000000)throw Error("Oversized response");
const normalized=normalize(JSON.parse(raw));const manual=require("../data/kulturkalender.json");const comparison=reconcile(manual.events,normalized.events);
const report={source:normalized.source,generatedAt:normalized.generatedAt,checked:normalized.checked,received:normalized.received,normalized:normalized.events.length,rejected:normalized.rejected.length,exactDuplicates:comparison.duplicates.length,requiresReview:comparison.review.length,newCandidates:comparison.accepted.length,possibleTruncation:normalized.received===500,publication:"not activated"};
fs.mkdirSync("tmp-locl",{recursive:true});fs.writeFileSync("tmp-locl/report.json",JSON.stringify(report,null,2)+"\n");fs.writeFileSync("tmp-locl/candidates.json",JSON.stringify({events:comparison.accepted,duplicates:comparison.duplicates,review:comparison.review,rejected:normalized.rejected},null,2)+"\n");console.log(JSON.stringify(report));})().catch(e=>{console.error(e.message);process.exitCode=1});
