"use strict";
const {propose,fingerprint}=require("./godkjenn-kalenderimport.cjs");
const {sourceChanges,importedIdentity}=require("./kalender-kildeendringer.cjs");
const {osloDate}=require("../kulturkalender.js");
const sourceFields=["title","date","time","venue","category","status","price","priceFrom","priceTo","url","sourceOriginal","sourceUpdatedAt"];
function proposeUpdates(register,report,approvals,history,{today=osloDate()}={}){
 if(!Array.isArray(register?.events)||!Array.isArray(report?.changes)||report.checked!==today||!Array.isArray(approvals)||history?.version!==1||!Array.isArray(history.entries))throw Error("Invalid update inputs");
 const index=new Map(),cases=new Map(),seen=new Set();
 for(const e of register.events){if(!e?.id||index.has(e.id))throw Error("Duplicate or missing register ID");index.set(e.id,e)}
 for(const x of report.changes){if(!x?.id||cases.has(x.id))throw Error("Duplicate or missing change ID");cases.set(x.id,x)}
 const historyIds=new Set();
 for(const x of history.entries){if(!x?.changeId||historyIds.has(x.changeId))throw Error("Invalid history ID");historyIds.add(x.changeId)}
 let events=[...register.events];const additions=[];
 for(const a of approvals){
  if(!a?.id||seen.has(a.id)||!cases.has(a.id))throw Error("Unknown or repeated update approval");seen.add(a.id);
  const x=cases.get(a.id),old=index.get(a.id),fresh=x.candidate;
  if(!importedIdentity(old)||!importedIdentity(fresh)||fresh.id!==old.id||fresh.source!==old.source)throw Error("Only existing Locl or Ticketmaster IDs may be updated");
  if(x.previousHash!==fingerprint(old)||x.previousHash!==fingerprint(x.previous)||a.previousHash!==x.previousHash||a.candidateHash!==x.candidateHash||x.candidateHash!==fingerprint(fresh))throw Error("Stale or altered update");
  const verified=sourceChanges({events:[old]},{events:[fresh],rejected:[],source:old.source,checked:today,generatedAt:report.generatedAt});
  if(verified.changes.length!==1||fingerprint(verified.changes[0].changes)!==fingerprint(x.changes))throw Error("Invalid change details");
  const remaining=events.filter(e=>e.id!==old.id);
  const result=propose({...register,events:remaining},{events:[fresh]},[a],{today});
  const approved=result.register.events.at(-1);
  const next={...old};
  for(const k of [...sourceFields,...(old.source==="Ticketmaster"?["sourceStatus","reviewFlags"]:[])]){if(Object.hasOwn(approved,k))next[k]=approved[k];else delete next[k]}
  Object.assign(next,{district:approved.district,organizerUrl:approved.organizerUrl,checked:today,review:approved.review});
  // Existing editorial notes are not silently reused after a material source update.
  for(const k of ["priceNote","timeNote","endTime"]){if(Object.hasOwn(old,k)){if(!Object.hasOwn(a,"editorialNotes")||!Object.hasOwn(a.editorialNotes||{},k))throw Error("Editorial note requires explicit reconfirmation: "+k);const v=a.editorialNotes[k];if(v===null)delete next[k];else if(typeof v==="string"&&v.trim())next[k]=v;else throw Error("Invalid editorial note")}}
  const changeId=fingerprint({id:old.id,previousHash:x.previousHash,candidateHash:x.candidateHash});
  if(historyIds.has(changeId))throw Error("Update already recorded");
  historyIds.add(changeId);
  additions.push({changeId,id:old.id,checked:today,reviewer:a.reviewer.trim(),organizerUrl:approved.organizerUrl,previousHash:x.previousHash,candidateHash:x.candidateHash,nextHash:fingerprint(next),changes:verified.changes[0].changes,previous:old,candidate:fresh,next});
  events=events.map(e=>e.id===old.id?next:e);
 }
 return {register:{...register,events},history:{...history,entries:[...history.entries,...additions]},updated:additions.length,unchanged:events.length-additions.length,publication:"preview only"};
}
module.exports={proposeUpdates};
if(require.main===module){
 const fs=require("node:fs"),path=require("node:path");
 const [report,approvals,history,out]=process.argv.slice(2);
 if(!report||!approvals||!history||!out||path.resolve(out)===path.resolve("data/kulturkalender.json"))throw Error("Usage: node scripts/godkjenn-kalenderoppdateringer.cjs source-changes.json approvals.json history.json preview.json");
 const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const result=proposeUpdates(read("data/kulturkalender.json"),read(report),read(approvals),read(history));
 fs.writeFileSync(out,JSON.stringify(result,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({updated:result.updated,unchanged:result.unchanged,publication:result.publication}));
}
