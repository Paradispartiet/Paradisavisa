"use strict";
const {safeUrl,osloDate}=require("../kulturkalender.js");
const {reconcile}=require("./locl-kalender.cjs");
const districts=new Set(["Sentrum","Gamle Oslo","Grünerløkka","Sagene","St. Hanshaugen","Frogner","Ullern","Vestre Aker","Nordre Aker","Bjerke","Grorud","Stovner","Alna","Østensjø","Nordstrand","Søndre Nordstrand"]);
const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function propose(register,batch,approvals,{today=osloDate()}={}){
 if(!Array.isArray(register?.events)||!Array.isArray(register?.categories)||!Array.isArray(batch?.events)||!Array.isArray(approvals)||!validDate(today))throw Error("Invalid inputs");
 const byId=new Map();
 for(const e of batch.events){if(!e?.id||byId.has(e.id))throw Error("Duplicate or missing candidate ID");byId.set(e.id,e)}
 const selected=[],seen=new Set();
 for(const a of approvals){
  if(!a?.id||seen.has(a.id)||!byId.has(a.id))throw Error("Unknown or repeated approval");
  seen.add(a.id);
  const e=byId.get(a.id),url=safeUrl(a.organizerUrl);
  if(a.approved!==true||!districts.has(a.district)||!url||new URL(url).hostname==="locl.no"||typeof a.reviewer!=="string"||!a.reviewer.trim()||!validDate(a.checked)||a.checked!==today)throw Error("Incomplete editorial approval: "+a.id);
  if(e.source!=="Locl"||e.city!=="Oslo"||!e.id.startsWith("locl:")||!e.title?.trim()||!e.venue?.trim()||!validDate(e.date)||e.date<today||!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)||!register.categories.includes(e.category)||!["planlagt","utsolgt","avlyst"].includes(e.status)||!safeUrl(e.url)||new URL(e.url).hostname!=="locl.no"||!new URL(e.url).pathname.startsWith("/event/"))throw Error("Invalid candidate: "+a.id);
  if(!(e.price===null||e.price===0)||e.priceFrom!==undefined&&(!Number.isFinite(e.priceFrom)||e.priceFrom<=0||e.price===0))throw Error("Invalid price: "+a.id);
  selected.push({...e,district:a.district,organizerUrl:url,checked:today,review:{reviewer:a.reviewer.trim(),checked:today,organizerUrl:url}});
 }
 const result=reconcile(register.events,selected);
 if(result.duplicates.length||result.review.length||result.accepted.length!==selected.length)throw Error("Approval conflicts with current register");
 return {register:{...register,events:[...register.events,...result.accepted]},added:result.accepted.length,unchanged:register.events.length};
}
module.exports={propose};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path");
 const [batchPath,approvalPath,out]=process.argv.slice(2);
 if(!batchPath||!approvalPath||!out||path.resolve(out)===path.resolve("data/kulturkalender.json"))throw Error("Usage: node scripts/godkjenn-kalenderimport.cjs candidates.json approvals.json new-preview.json");
 const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const result=propose(read("data/kulturkalender.json"),read(batchPath),read(approvalPath));
 fs.writeFileSync(out,JSON.stringify(result.register,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({added:result.added,unchanged:result.unchanged,publication:"preview only"}));
}
