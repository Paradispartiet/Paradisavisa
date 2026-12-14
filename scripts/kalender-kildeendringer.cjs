"use strict";
const {fingerprint}=require("./godkjenn-kalenderimport.cjs");
const {plusDays}=require("../kulturkalender.js");
const fields=["title","date","time","venue","category","status","price","priceFrom","priceTo","url","sourceOriginal"];
const prefixes={Locl:"locl:",Ticketmaster:"ticketmaster:"};
const importedIdentity=e=>!!e&&Object.hasOwn(prefixes,e.source)&&typeof e.id==="string"&&e.id.startsWith(prefixes[e.source])&&e.id.length>prefixes[e.source].length;
function sourceChanges(register,normalized,{days=14,source=normalized?.source||"Locl"}={}){
 if(!Object.hasOwn(prefixes,source))throw Error("Unsupported source");
 const compared=source==="Ticketmaster"?[...fields,"sourceStatus","reviewFlags"]:fields;
 if(!Array.isArray(register?.events)||!Array.isArray(normalized?.events)||!Array.isArray(normalized?.rejected)||!/^\d{4}-\d{2}-\d{2}$/.test(normalized.checked||"")||!Number.isInteger(days)||days<1||days>14)throw Error("Invalid change inputs");
 const observed=new Map();
 for(const e of normalized.events){if(!importedIdentity(e)||e.source!==source||observed.has(e.id))throw Error("Duplicate observed source ID");observed.set(e.id,e)}
 const existing=new Set(),changes=[],unchanged=[],unobserved=[];
 for(const old of register.events){
  if(!importedIdentity(old)||old.source!==source)continue;
  if(existing.has(old.id))throw Error("Duplicate published source ID");existing.add(old.id);
  const fresh=observed.get(old.id);
  if(!fresh){if(old.date>=normalized.checked&&old.date<=plusDays(normalized.checked,days-1))unobserved.push({id:old.id,date:old.date,reason:"not_observed_no_status_inference"});continue}
  const delta=compared.filter(k=>fingerprint(old[k]??null)!==fingerprint(fresh[k]??null)).map(field=>({field,before:old[field]??null,after:fresh[field]??null}));
  if(!delta.length){unchanged.push(old.id);continue}
  changes.push({id:old.id,previousHash:fingerprint(old),candidateHash:fingerprint(fresh),observedAt:normalized.generatedAt,changes:delta,previous:old,candidate:fresh,reviewRequired:true});
 }
 return {version:1,source,checked:normalized.checked,generatedAt:normalized.generatedAt,changes,unchanged,unobserved,publication:"not activated"};
}
module.exports={sourceChanges,importedIdentity};
