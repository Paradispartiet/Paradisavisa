"use strict";
const fs=require("node:fs"),path=require("node:path");
const {osloDate,plusDays,publicEvents,safeUrl}=require("../kulturkalender.js");
const {exportPublicCalendar}=require("./eksporter-kulturkalender.cjs");
const validDate=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
function auditPublication(register,{today=osloDate()}={}){
 if(!validDate(today))throw Error("Invalid audit date");
 const exported=exportPublicCalendar(register);
 const visible=publicEvents(register.events);
 const visibleIds=new Set(visible.map(e=>e.id));
 if(JSON.stringify(exported.events.map(e=>e.id))!==JSON.stringify(visible.map(e=>e.id)))throw Error("Export differs from public selection");
 const held=[],byReason=Object.create(null),byVenue=Object.create(null);
 let approved=0,legacy=0;
 for(const e of register.events){
  if(!validDate(e.date))throw Error("Invalid event date: "+e.id);
  const state=e.publicationStatus;
  if(state==null){legacy++;continue}
  if(!["approved","review-required"].includes(state))throw Error("Unknown publication status: "+e.id);
  if(typeof e.publicationNote!=="string"||!e.publicationNote.trim())throw Error("Missing publication note: "+e.id);
  if(state==="approved"){if(!safeUrl(e.url))throw Error("Missing approval source: "+e.id);approved++;continue}
  if(visibleIds.has(e.id))throw Error("Held event visible: "+e.id);
  const urgency=e.date<today?"expired":e.date===today?"today":e.date<=plusDays(today,7)?"next-seven-days":"later";
  held.push({id:e.id,title:e.title,date:e.date,time:e.time??null,venue:e.venue,reason:e.publicationNote,url:e.url,urgency});
  byReason[e.publicationNote]=(byReason[e.publicationNote]||0)+1;
  byVenue[e.venue]=(byVenue[e.venue]||0)+1;
 }
 held.sort((a,b)=>(a.date+(a.time||"99:99")).localeCompare(b.date+(b.time||"99:99"))||a.id.localeCompare(b.id));
 if(held.length+visible.length!==register.events.length||legacy+approved!==visible.length)throw Error("Publication partition mismatch");
 return {version:1,checked:today,total:register.events.length,visible:visible.length,explicitlyApproved:approved,legacyVisible:legacy,held:held.length,urgency:Object.fromEntries(["expired","today","next-seven-days","later"].map(k=>[k,held.filter(e=>e.urgency===k).length])),byReason,byVenue,queue:held};
}
module.exports={auditPublication};
if(require.main===module){
 try{
  if(process.argv.length>4)throw Error("Usage: node scripts/kulturkalender-publiseringskontroll.cjs [register.json] [YYYY-MM-DD]");
  const file=process.argv[2]||path.resolve(__dirname,"../data/kulturkalender.json");
  const data=JSON.parse(fs.readFileSync(file,"utf8"));
  const report=auditPublication(data,process.argv[3]?{today:process.argv[3]}:{});
  process.stdout.write(JSON.stringify(report,null,2)+"\n");
 }catch(e){console.error(e.message);process.exitCode=1}
}
