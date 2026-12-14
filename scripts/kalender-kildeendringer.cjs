"use strict";
const {fingerprint}=require("./godkjenn-kalenderimport.cjs");
const {plusDays}=require("../kulturkalender.js");
const fields=["title","date","time","venue","category","status","price","priceFrom","priceTo","url","sourceOriginal"];
function sourceChanges(register,normalized,{days=14}={}){
 if(!Array.isArray(register?.events)||!Array.isArray(normalized?.events)||!Array.isArray(normalized?.rejected)||!/^\d{4}-\d{2}-\d{2}$/.test(normalized.checked||"")||!Number.isInteger(days)||days<1||days>14)throw Error("Invalid change inputs");
 const observed=new Map();
 for(const e of normalized.events){if(!e?.id||observed.has(e.id))throw Error("Duplicate observed source ID");observed.set(e.id,e)}
 const existing=new Set(),changes=[],unchanged=[],unobserved=[];
 for(const old of register.events){
  if(old.source!=="Locl"||!old.id?.startsWith("locl:"))continue;
  if(existing.has(old.id))throw Error("Duplicate published source ID");existing.add(old.id);
  const fresh=observed.get(old.id);
  if(!fresh){if(old.date>=normalized.checked&&old.date<=plusDays(normalized.checked,days-1))unobserved.push({id:old.id,date:old.date,reason:"not_observed_no_status_inference"});continue}
  const delta=fields.filter(k=>(old[k]??null)!==(fresh[k]??null)).map(field=>({field,before:old[field]??null,after:fresh[field]??null}));
  if(!delta.length){unchanged.push(old.id);continue}
  changes.push({id:old.id,previousHash:fingerprint(old),candidateHash:fingerprint(fresh),observedAt:normalized.generatedAt,changes:delta,previous:old,candidate:fresh,reviewRequired:true});
 }
 return {version:1,checked:normalized.checked,generatedAt:normalized.generatedAt,changes,unchanged,unobserved,publication:"not activated"};
}
module.exports={sourceChanges};
