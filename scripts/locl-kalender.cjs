"use strict";
const {osloDate,safeUrl,plusDays}=require("../kulturkalender.js");
const categories={music:"Musikk",theatre:"Teater",art:"Kunst og museum",film:"Film",talk:"Foredrag og debatt",family:"Barn og familie",sports:"Fotball og idrett",market:"Festival og marked",workshop:"Kurs og verksted",social:"Byliv og frivillighet",food:"Byliv og frivillighet",nightlife:"Byliv og frivillighet",outdoor:"Byliv og frivillighet",shopping:"Festival og marked",business:"Foredrag og debatt",motor:"Fotball og idrett",free:"Byliv og frivillighet"};
const clean=s=>typeof s==="string"?s.trim():"";
const loclUrl=s=>{const x=safeUrl(s);if(!x)return null;const u=new URL(x);return u.hostname==="locl.no"&&u.pathname.startsWith("/event/")?x:null};
function normalize(payload,{today=osloDate()}={}){
 if(!payload||payload.city!=="oslo"||!Array.isArray(payload.events)||!Number.isInteger(payload.count)||payload.count!==payload.events.length)throw Error("Unexpected Locl response");
 if(!Number.isInteger(payload.days)||payload.days<1||payload.days>14)throw Error("Unexpected read window");
 if(!Number.isFinite(Date.parse(payload.generated_at)))throw Error("Missing source timestamp");
 const events=[], rejected=[],ids=new Set();
 for(const x of payload.events){
  const slug=clean(x?.slug),title=clean(x?.title),venue=clean(x?.venue)||clean(x?.address),url=loclUrl(x?.url),start=clean(x?.start);
  if(!slug||!title||!venue||!url||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:\d{2})$/.test(start)||!Number.isFinite(Date.parse(start))){rejected.push({slug,reason:"Missing or invalid identity, venue, URL or zoned time"});continue}
  const dt=new Date(start),date=osloDate(dt),time=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(dt);
  if(date<today||date>plusDays(today,14)){rejected.push({slug,reason:"Outside read window"});continue}
  const id="locl:"+slug;if(ids.has(id)){rejected.push({slug,reason:"Duplicate source ID"});continue}ids.add(id);
  const price=x.is_free===true?0:null;
  const priceFrom=price!==0&&typeof x.price_from==="number"&&Number.isFinite(x.price_from)&&x.price_from>0?x.price_from:null;
  events.push({id,title,date,time,venue,city:"Oslo",category:categories[x.category]||"Byliv og frivillighet",url,organizerUrl:safeUrl(x.link),source:"Locl",sourceOriginal:clean(x.source)||null,checked:today,status:x.cancelled===true?"avlyst":x.sold_out===true?"utsolgt":"planlagt",price,...(priceFrom===null?{}:{priceFrom}),sourceUpdatedAt:clean(x.updated_at)||null});
 }
 return {source:"Locl",generatedAt:payload.generated_at,checked:today,received:payload.count,events,rejected};
}
const key=e=>[e.city,e.date,e.time||"",e.title,e.venue].map(s=>clean(s).normalize("NFKC").toLocaleLowerCase("nb-NO").replace(/\s+/g," ")).join("|");
const identity=e=>[e.city,e.date,e.title,e.venue].map(s=>clean(s).normalize("NFKC").toLocaleLowerCase("nb-NO").replace(/\s+/g," ")).join("|");
function reconcile(manual,imported){const known=[...manual],seenIds=new Set(manual.map(e=>e.id)),seenKeys=new Set(manual.map(key)),accepted=[],duplicates=[],review=[];for(const e of imported){const k=key(e);if(seenKeys.has(k)){duplicates.push(e);continue}if(seenIds.has(e.id)){review.push({event:e,reason:"source_id_conflict"});continue}if(known.some(m=>identity(m)===identity(e)&&(!m.time||!e.time))){review.push({event:e,reason:"uncertain_start_time"});continue}seenIds.add(e.id);seenKeys.add(k);known.push(e);accepted.push(e)}return{accepted,duplicates,review}}
module.exports={normalize,reconcile};
