const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==="object"?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
export const districts=["Sentrum","Gamle Oslo","Grünerløkka","Sagene","St. Hanshaugen","Frogner","Ullern","Vestre Aker","Nordre Aker","Bjerke","Grorud","Stovner","Alna","Østensjø","Nordstrand","Søndre Nordstrand"];
export async function hash(x){const b=await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(canonical(x))));return Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,"0")).join("")}
export function safeLink(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null}catch{return null}}
const changeFields=["title","date","time","venue","category","status","price","priceFrom","priceTo","url","sourceOriginal"];
function independentUrl(s){try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password&&!/(^|\.)(locl\.no|ticketmaster\.no|ticketmaster\.com)$/i.test(u.hostname)?u.href:null}catch{return null}}
export async function buildCases(batch,report){
 if(!Array.isArray(batch?.events)||!Array.isArray(report?.changes))throw Error("Ugyldig kandidat- eller endringsfil");
 const cases=[],ids=new Set();
 for(const e of batch.events){if(!(e?.id?.startsWith("locl:")||e?.id?.startsWith("ticketmaster:")&&e.source==="Ticketmaster")||ids.has(e.id))throw Error("Ugyldig eller duplisert kandidat-ID");ids.add(e.id);cases.push({type:"new",id:e.id,candidate:e,candidateHash:await hash(e)})}
 for(const x of report.changes){if(!(x?.id?.startsWith("locl:")||x?.id?.startsWith("ticketmaster:")&&x.previous?.source==="Ticketmaster"&&x.candidate?.source==="Ticketmaster")||ids.has(x.id)||x.previous?.id!==x.id||x.candidate?.id!==x.id||!Array.isArray(x.changes)||!x.changes.length||await hash(x.previous)!==x.previousHash||await hash(x.candidate)!==x.candidateHash)throw Error("Ugyldig endringssak eller fingeravtrykk");const compared=x.id.startsWith("ticketmaster:")?[...changeFields,"sourceStatus","reviewFlags"]:changeFields;const actual=compared.filter(k=>JSON.stringify(x.previous[k]??null)!==JSON.stringify(x.candidate[k]??null)).map(field=>({field,before:x.previous[field]??null,after:x.candidate[field]??null}));if(await hash(actual)!==await hash(x.changes))throw Error("Endringsbeskrivelsen samsvarer ikke med kandidatversjonene");ids.add(x.id);cases.push({type:"update",id:x.id,candidate:x.candidate,previous:x.previous,changes:x.changes,previousHash:x.previousHash,candidateHash:x.candidateHash})}
 return cases;
}
export function approval(c,fields,today){
 if(fields.approved!==true)throw Error("Bekreft kontrollen uttrykkelig");
 const url=independentUrl(fields.organizerUrl);
 if(c.candidate?.source==="Ticketmaster"&&(!Array.isArray(c.candidate.reviewFlags)||c.candidate.reviewFlags.length||!["onsale","canceled"].includes(c.candidate.sourceStatus)))throw Error("Ticketmaster-saken har uavklarte kildefelt");
 if(!districts.includes(fields.district)||!url||new URL(url).hostname==="locl.no"||!fields.reviewer?.trim()||fields.checked!==today)throw Error("Bydel, uavhengig HTTPS-kilde, kontrollør og dagens dato kreves");
 const out={id:c.id,candidateHash:c.candidateHash,approved:true,district:fields.district,organizerUrl:url,reviewer:fields.reviewer.trim(),checked:today};
 if(c.type==="update"){out.previousHash=c.previousHash;out.editorialNotes={};for(const k of ["priceNote","timeNote","endTime"]){if(Object.hasOwn(c.previous,k)){const v=fields.editorialNotes?.[k];if(v===null)out.editorialNotes[k]=null;else if(typeof v==="string"&&v.trim())out.editorialNotes[k]=v;else throw Error("Bekreft eller fjern "+k)}}}
 return out;
}
export function splitApprovals(cases,approved){const result={new:[],update:[]};for(const c of cases){if(approved.has(c.id))result[c.type].push(approved.get(c.id))}return result}
