"use strict";
const {fingerprint}=require("./godkjenn-kalenderimport.cjs");
const {importedIdentity}=require("./kalender-kildeendringer.cjs");
const eq=(a,b)=>fingerprint(a)===fingerprint(b);
function validateHistory(register,history,{baseRegister,baseHistory}={}){
 if(!Array.isArray(register?.events)||history?.version!==1||!Array.isArray(history.entries))throw Error("Invalid register or history");
 const current=new Map(),tips=new Map(),ids=new Set();
 for(const e of register.events){if(!e?.id||current.has(e.id))throw Error("Duplicate or missing register ID");current.set(e.id,e)}
 for(const row of history.entries){
  if(!row?.id||!row.previous||!row.candidate||!row.next||[row.previous,row.candidate,row.next].some(e=>!importedIdentity(e)||e.id!==row.id||e.source!==row.previous.source))throw Error("Invalid history identity");
  if(row.previousHash!==fingerprint(row.previous)||row.candidateHash!==fingerprint(row.candidate)||row.nextHash!==fingerprint(row.next))throw Error("Invalid history fingerprint");
  if(row.changeId!==fingerprint({id:row.id,previousHash:row.previousHash,candidateHash:row.candidateHash})||ids.has(row.changeId))throw Error("Invalid or duplicate history change ID");
  if(tips.has(row.id)&&tips.get(row.id)!==row.previousHash)throw Error("Broken history chain");
  if(typeof row.reviewer!=="string"||!row.reviewer.trim()||row.next.review?.candidateHash!==row.candidateHash||row.next.review?.checked!==row.checked||row.next.review?.reviewer!==row.reviewer||row.next.review?.organizerUrl!==row.organizerUrl)throw Error("Invalid review metadata");
  ids.add(row.changeId);tips.set(row.id,row.nextHash);
 }
 for(const [id,hash] of tips){if(!current.has(id)||fingerprint(current.get(id))!==hash)throw Error("Register differs from history tip: "+id)}
 if(baseHistory!==undefined||baseRegister!==undefined){
  if(baseHistory?.version!==1||!Array.isArray(baseHistory.entries)||!Array.isArray(baseRegister?.events))throw Error("Invalid base inputs");
  if(history.entries.length<baseHistory.entries.length||baseHistory.entries.some((e,i)=>!eq(e,history.entries[i])))throw Error("History is append-only");
  const appended=history.entries.slice(baseHistory.entries.length);
  const base=new Map(baseRegister.events.map(e=>[e.id,e]));
  for(const [id,old] of base){if(!importedIdentity(old))continue;if(!current.has(id))throw Error("Published imported ID removed: "+id);if(!eq(old,current.get(id))&&!appended.some(e=>e.id===id&&e.previousHash===fingerprint(old)))throw Error("Unrecorded source update: "+id)}
  const first=new Map();for(const row of appended){if(!first.has(row.id))first.set(row.id,row)}
  for(const [id,row] of first){if(!base.has(id)||fingerprint(base.get(id))!==row.previousHash)throw Error("Update not rooted in base register: "+id)}
 }
 return {events:current.size,historyEntries:ids.size,trackedEvents:tips.size};
}
module.exports={validateHistory};
if(require.main===module){
 const fs=require("node:fs"),{execFileSync}=require("node:child_process");
 const read=p=>JSON.parse(fs.readFileSync(p,"utf8"));
 const reg="data/kulturkalender.json",hist="redaksjon/kalender-endringshistorikk.json";
 const base=process.argv[2];
 let opts={};
 if(base){
  if(!/^[a-f0-9]{40}$/.test(base))throw Error("Expected base SHA");
  const git=(...args)=>execFileSync("git",args,{encoding:"utf8",maxBuffer:16*1024*1024});
  const exists=git("ls-tree","--name-only",base,hist).trim()===hist;
  opts={baseRegister:JSON.parse(git("show",base+":"+reg)),baseHistory:exists?JSON.parse(git("show",base+":"+hist)):{version:1,entries:[]}};
 }
 console.log(JSON.stringify(validateHistory(read(reg),read(hist),opts)));
}
