"use strict";
const {safeUrl,osloDate}=require("../kulturkalender.js");
const {reconcile}=require("./locl-kalender.cjs");
const {createHash}=require("node:crypto");
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
const fingerprint=e=>createHash("sha256").update(JSON.stringify(canonical(e))).digest("hex");
function reviewTemplate(batch){if(!Array.isArray(batch?.events))throw Error("Invalid batch");const seen=new Set();return batch.events.map(e=>{if(!e?.id||seen.has(e.id))throw Error("Duplicate or missing candidate ID");seen.add(e.id);return {id:e.id,candidateHash:fingerprint(e),approved:false,district:"",organizerUrl:e.organizerUrl||"",reviewer:"",checked:""}})}
const districts=new Set(["Sentrum","Gamle Oslo","Grünerløkka","Sagene","St. Hanshaugen","Frogner","Ullern","Vestre Aker","Nordre Aker","Bjerke","Grorud","Stovner","Alna","Østensjø","Nordstrand","Søndre Nordstrand"]);
function independentUrl(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!/(^|\.)(locl\.no|ticketmaster\.no|ticketmaster\.com)$/i.test(u.hostname)?u.href:null}catch{return null}}
function validSource(e){if(!e||typeof e.id!=="string")return false;try{const u=new URL(e.url);if(u.protocol!=="https:"||u.username||u.password)return false;if(e.source==="Locl")return e.id.startsWith("locl:")&&u.hostname==="locl.no"&&u.pathname.startsWith("/event/");if(e.source==="Ticketmaster")return e.id.startsWith("ticketmaster:")&&["ticketmaster.no","ticketmaster.com"].some(domain=>u.hostname===domain||u.hostname.endsWith("."+domain))&&Array.isArray(e.reviewFlags)&&e.reviewFlags.length===0&&["onsale","canceled"].includes(e.sourceStatus)&&e.status===(e.sourceStatus==="canceled"?"avlyst":"planlagt");return false}catch{return false}}
const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function propose(register,batch,approvals,{today=osloDate()}={}){
 if(!Array.isArray(register?.events)||!Array.isArray(register?.categories)||!Array.isArray(batch?.events)||!Array.isArray(approvals)||!validDate(today))throw Error("Invalid inputs");
 const byId=new Map();
 for(const e of batch.events){if(!e?.id||byId.has(e.id))throw Error("Duplicate or missing candidate ID");byId.set(e.id,e)}
 const selected=[],seen=new Set();
 for(const a of approvals){
  if(!a?.id||seen.has(a.id)||!byId.has(a.id))throw Error("Unknown or repeated approval");
  seen.add(a.id);
  const e=byId.get(a.id),url=independentUrl(a.organizerUrl);
  if(a.candidateHash!==fingerprint(e))throw Error("Candidate changed or approval hash missing: "+a.id);
  if(a.approved!==true||!districts.has(a.district)||!url||new URL(url).hostname==="locl.no"||typeof a.reviewer!=="string"||!a.reviewer.trim()||!validDate(a.checked)||a.checked!==today)throw Error("Incomplete editorial approval: "+a.id);
  if(!validSource(e)||e.city!=="Oslo"||!e.title?.trim()||!e.venue?.trim()||!validDate(e.date)||e.date<today||!/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)||!register.categories.includes(e.category)||!["planlagt","utsolgt","avlyst"].includes(e.status))throw Error("Invalid candidate: "+a.id);
  if(!(e.price===null||e.price===0)||e.priceFrom!==undefined&&(!Number.isFinite(e.priceFrom)||e.priceFrom<=0||e.price===0))throw Error("Invalid price: "+a.id);
  if(e.priceTo!==undefined&&(!Number.isFinite(e.priceTo)||!Number.isFinite(e.priceFrom)||e.priceTo<e.priceFrom)||e.source==="Ticketmaster"&&e.price!==null)throw Error("Invalid price interval: "+a.id);
  selected.push({...e,district:a.district,organizerUrl:url,checked:today,review:{reviewer:a.reviewer.trim(),checked:today,organizerUrl:url,candidateHash:a.candidateHash}});
 }
 const result=reconcile(register.events,selected);
 if(result.duplicates.length||result.review.length||result.accepted.length!==selected.length)throw Error("Approval conflicts with current register");
 return {register:{...register,events:[...register.events,...result.accepted]},added:result.accepted.length,unchanged:register.events.length};
}
module.exports={propose,fingerprint,reviewTemplate};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path");
 const [batchPath,approvalPath,out]=process.argv.slice(2);
 if(batchPath==="--template"){if(!approvalPath||!out)throw Error("Usage: node scripts/godkjenn-kalenderimport.cjs --template candidates.json approvals.json");const b=JSON.parse(fs.readFileSync(approvalPath,"utf8"));fs.writeFileSync(out,JSON.stringify(reviewTemplate(b),null,2)+"\n",{flag:"wx"});process.exit(0)}
 if(!batchPath||!approvalPath||!out||path.resolve(out)===path.resolve("data/kulturkalender.json"))throw Error("Usage: node scripts/godkjenn-kalenderimport.cjs candidates.json approvals.json new-preview.json");
 const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const result=propose(read("data/kulturkalender.json"),read(batchPath),read(approvalPath));
 fs.writeFileSync(out,JSON.stringify(result.register,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({added:result.added,unchanged:result.unchanged,publication:"preview only"}));
}
