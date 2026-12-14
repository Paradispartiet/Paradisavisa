"use strict";
const {osloDate,plusDays}=require("../kulturkalender.js");
const {reconcile}=require("./locl-kalender.cjs");
const {sourceChanges}=require("./kalender-kildeendringer.cjs");
const clean=x=>typeof x==="string"?x.trim():"";
const dateOK=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const categories={"Music":"Musikk","Sports":"Fotball og idrett","Film":"Film","Arts & Theatre":"Teater"};
const timeOK=s=>/^([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(s);
function ticketUrl(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&(/(^|\.)ticketmaster\.no$/i.test(u.hostname)||/(^|\.)ticketmaster\.com$/i.test(u.hostname))?u.href:null}catch{return null}}
function normalizeTicketmaster(payload,{today=osloDate(),days=14}={}){
 if(!dateOK(today)||!Number.isInteger(days)||days<1||days>14||!payload?.page||!Number.isInteger(payload.page.totalElements)||payload.page.totalElements<0||!Number.isInteger(payload.page.totalPages)||payload.page.totalPages<0)throw Error("Unexpected Discovery response");
 const list=payload._embedded?.events??(payload.page.totalElements===0?[]:null);
 if(!Array.isArray(list)||list.length>200)throw Error("Missing or oversized event list");
 const events=[],rejected=[],ids=new Set();
 for(const x of list){
  const id=clean(x?.id),title=clean(x?.name),url=ticketUrl(x?.url),start=x?.dates?.start||{},date=clean(start.localDate),venues=x?._embedded?.venues;
  const venue=Array.isArray(venues)&&venues.length===1?venues[0]:null,code=clean(x?.dates?.status?.code);
  if(!id||!title||!url||x?.test===true||!venue||clean(venue.country?.countryCode)!=="NO"||clean(venue.city?.name).toLowerCase()!=="oslo"||!clean(venue.name)||!dateOK(date)||start.dateTBD||start.dateTBA||date<today||date>plusDays(today,days-1)){rejected.push({id,reason:"invalid_identity_location_or_date"});continue}
  if(ids.has(id)){rejected.push({id,reason:"duplicate_source_id"});continue}ids.add(id);
  const time=!start.timeTBA&&!start.noSpecificTime&&timeOK(clean(start.localTime))?start.localTime.slice(0,5):null;
  const range=(Array.isArray(x.priceRanges)?x.priceRanges:[]).filter(p=>p.type==="standard"&&p.currency==="NOK"&&Number.isFinite(p.min)&&Number.isFinite(p.max)&&p.min>=0&&p.max>=p.min);
  const prices=range.length===1&&range[0].min>0?{priceFrom:range[0].min,priceTo:range[0].max}:{};
  const segment=(Array.isArray(x.classifications)?x.classifications:[]).find(c=>c.primary===true)?.segment?.name;
  const flags=[];if(!time)flags.push("unknown_start_time");if(!["onsale","canceled"].includes(code))flags.push("status_requires_review");if(!categories[segment])flags.push("category_requires_review");
  events.push({id:"ticketmaster:"+id,title,date,time,venue:clean(venue.name),city:"Oslo",category:categories[segment]||"Byliv og frivillighet",url,source:"Ticketmaster",checked:today,status:code==="canceled"?"avlyst":"planlagt",price:null,...prices,sourceStatus:code||null,reviewFlags:flags});
 }
 return {source:"Ticketmaster",checked:today,received:list.length,totalElements:payload.page.totalElements,partial:payload.page.totalPages>1,events,rejected};
}
function preparePreview(register,payload,options){if(!Array.isArray(register?.events))throw Error("Invalid calendar");const n=normalizeTicketmaster(payload,options);const c=reconcile(register.events,n.events);const updates=sourceChanges(register,{...n,generatedAt:options?.observedAt||new Date().toISOString()},{days:options?.days||14});return {source:n.source,checked:n.checked,received:n.received,totalElements:n.totalElements,partial:n.partial,events:c.accepted,duplicates:c.duplicates,review:c.review,rejected:n.rejected,publication:"disabled",sourceChanges:updates,approvalCompatibility:"new and updated candidates with no reviewFlags only"}}
module.exports={normalizeTicketmaster,preparePreview};
