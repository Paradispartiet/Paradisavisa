export const schema="paradisavisa.nyhetsfinner.utvalg.v2";
const allowed=new Set(["selected","deferred"]);
const categories=new Set(["Innenriks","Utenriks","ParadisOslo","Økonomi","Arbeidsliv/velferd","Klima/natur","Teknologi","Kultur","Sport"]);
const formats=new Set(["notis","nyhet","feature","kommentar","debatt"]);
const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const url=s=>{try{const u=new URL(s);return u.protocol==="https:"&&!u.username&&!u.password;}catch{return false;}};
export function validateRegister(data){
 if(data?.schema!=="paradisavisa.nyhetsfinner.v1"||!Array.isArray(data.rounds)||!Array.isArray(data.candidates))throw Error("Ugyldig register");
 const rounds=new Set(),ids=new Set();
 for(const r of data.rounds){if(!r?.id||rounds.has(r.id)||!date(r.date)||typeof r.note!=="string")throw Error("Ugyldig runde");rounds.add(r.id);}
 for(const r of data.candidates){
  if(!r||typeof r.id!=="string"||!/^[-a-z0-9]+$/.test(r.id)||ids.has(r.id)||!rounds.has(r.round)||!date(r.found)||!categories.has(r.category)||!formats.has(r.format)||!["uavklart","delvis","bekreftet"].includes(r.verification)||r.publication!=="ikke publisert"||typeof r.title!=="string"||!r.title.trim()||typeof r.next!=="string"||!Array.isArray(r.sources)||!r.sources.every(url))throw Error("Ugyldig kandidat: "+r?.id);
  ids.add(r.id);
 }
 return data;
}
export function normalizeDecisions(rows,raw){
 const out=Object.create(null);
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
 for(const r of rows)if(Object.hasOwn(raw,r.id)&&allowed.has(raw[r.id]))out[r.id]=raw[r.id];
 return out;
}
export function exportDecisions(rows,raw,exportedAt){
 const decisions=normalizeDecisions(rows,raw);
 return {schema,exportedAt,decisions,selected:rows.filter(r=>decisions[r.id]==="selected").map(r=>({id:r.id,title:r.title,category:r.category,format:r.format,verification:r.verification,editorialDecision:"valgt til behandling",publication:"ikke publisert"}))};
}
export function importDecisions(rows,packet){
 if(packet?.schema!==schema||!packet.decisions||typeof packet.decisions!=="object"||Array.isArray(packet.decisions))throw Error("Ugyldig utvalgsfil");
 const decisions=normalizeDecisions(rows,packet.decisions);
 const ignored=Object.keys(packet.decisions).length-Object.keys(decisions).length;
 return {decisions,ignored};
}

/* A new round appends events; revisiting an event updates the same stable ID. */
export function appendRound(current,round,incoming){
 validateRegister(current);
 if(!Array.isArray(incoming)||!round?.id||current.rounds.some(x=>x.id===round.id))throw Error("Ugyldig eller allerede registrert runde");
 const byId=new Map(current.candidates.map(r=>[r.id,r]));
 const seen=new Set();
 for(const candidate of incoming){
  if(!candidate?.id||seen.has(candidate.id)||candidate.publication!=="ikke publisert")throw Error("Ugyldig kandidat i ny runde");
  seen.add(candidate.id);
  const previous=byId.get(candidate.id);
  if(previous&&candidate.found!==previous.found)throw Error("Første funndato kan ikke endres: "+candidate.id);
  byId.set(candidate.id,{...previous,...candidate,round:round.id,roundHistory:[...new Set([...(previous?.roundHistory||[previous?.round].filter(Boolean)),round.id])],publication:"ikke publisert"});
 }
 return validateRegister({...current,rounds:[...current.rounds,round],candidates:[...byId.values()]});
}

export const workSchema="paradisavisa.nyhetsfinner.arbeidsko.v1";
function workSnapshot(r){
 return {id:r.id,title:r.title,category:r.category,format:r.format,kind:r.kind,found:r.found,round:r.round,verification:r.verification,next:r.next,sources:[...r.sources],eventDate:r.eventDate??null,sourceDate:r.sourceDate??null,facts:r.facts??null,relevance:r.relevance??null};
}
export function buildWorkQueue(register,raw,createdAt){
 validateRegister(register);
 if(typeof createdAt!=="string"||!Number.isFinite(Date.parse(createdAt)))throw Error("Ugyldig opprettelsesdato");
 const decisions=normalizeDecisions(register.candidates,raw);
 const tasks=register.candidates.filter(r=>decisions[r.id]==="selected").map(r=>({candidate:workSnapshot(r),route:r.kind==="mulig oppdatering"?"kontroller eksisterende dekning":r.format==="notis"?"notisarbeid":"artikkelarbeid",status:"avventer redaksjonell behandling",faktasjekk:"kreves",godkjent:false,publisert:false}));
 return {schema:workSchema,createdAt,tasks};
}
export function inspectWorkQueue(register,packet){
 validateRegister(register);
 if(packet?.schema!==workSchema||!Array.isArray(packet.tasks)||!Number.isFinite(Date.parse(packet.createdAt)))throw Error("Ugyldig arbeidskø");
 const ids=new Set(),current=new Map(register.candidates.map(r=>[r.id,r])),ready=[],changed=[],missing=[];
 for(const t of packet.tasks){
  const id=t?.candidate?.id;
  if(typeof id!=="string"||ids.has(id)||t.godkjent!==false||t.publisert!==false||t.faktasjekk!=="kreves"||t.status!=="avventer redaksjonell behandling")throw Error("Ugyldig eller duplisert oppgave");
  ids.add(id);
  const r=current.get(id);
  if(!r){missing.push(id);continue;}
  const expected=workSnapshot(r);
  if(Object.keys(expected).some(k=>JSON.stringify(expected[k])!==JSON.stringify(t.candidate[k]))){changed.push(id);continue;}
  ready.push(buildWorkQueue(register,{[id]:"selected"},packet.createdAt).tasks[0]);
 }
 return {ready,changed,missing,publicationChanges:0};
}
