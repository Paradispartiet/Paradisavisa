"use strict";
const fs=require("node:fs"),{preparePreview}=require("./ticketmaster-kalender.cjs");
(async()=>{
 const key=process.env.TICKETMASTER_API_KEY;
 if(!key){console.error("TICKETMASTER_API_KEY is not configured; no request sent");process.exitCode=1;return}
 const url=new URL("https://app.ticketmaster.com/discovery/v2/events.json");
 for(const [k,v] of Object.entries({apikey:key,countryCode:"NO",city:"Oslo",locale:"*",size:"200",page:"0",sort:"date,asc"}))url.searchParams.set(k,v);
 let res;try{res=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(30000),headers:{Accept:"application/json"}})}catch{throw Error("Discovery network request failed")}
 if(!res.ok)throw Error("Discovery HTTP "+res.status+"; no retry");
 if(!(res.headers.get("content-type")||"").includes("json"))throw Error("Unexpected content type");
 const chunks=[];let size=0;for await(const chunk of res.body){size+=chunk.byteLength;if(size>8000000)throw Error("Oversized response");chunks.push(Buffer.from(chunk))}
 let payload;try{payload=JSON.parse(Buffer.concat(chunks).toString("utf8"))}catch{throw Error("Invalid Discovery JSON")}
 const preview=preparePreview(require("../data/kulturkalender.json"),payload);
 fs.mkdirSync("tmp-ticketmaster",{recursive:true});
 fs.writeFileSync("tmp-ticketmaster/preview.json",JSON.stringify(preview,null,2)+"\n",{flag:"wx"});
 fs.writeFileSync("tmp-ticketmaster/source-changes.json",JSON.stringify(preview.sourceChanges,null,2)+"\n",{flag:"wx"});
 console.log(JSON.stringify({sourceChanges:preview.sourceChanges.changes.length,received:preview.received,newCandidates:preview.events.length,duplicates:preview.duplicates.length,review:preview.review.length,rejected:preview.rejected.length,partial:preview.partial,publication:preview.publication}));
})().catch(()=>{console.error("Ticketmaster probe failed; no publication performed");process.exitCode=1});
