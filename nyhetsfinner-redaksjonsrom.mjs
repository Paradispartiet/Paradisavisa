import {makeWorkspace,validateWorkspace,workspaceSchema,WorkspaceConflictError} from "./nyhetsfinner-hvelv.mjs";
const copy=x=>structuredClone(x);
export const reviewLabels=Object.freeze({
 sourceDates:"Kildedatoer og aktualitet kontrollert",
 claimVerification:"Påstander og sitater kontrollert mot kildene",
 duplicateReview:"Duplikater og tidligere dekning vurdert",
 replyReview:"Samtidig imøtegåelse vurdert og eventuelt ivaretatt"
});
const emptyChecks=()=>Object.fromEntries(Object.keys(reviewLabels).map(k=>[k,false]));
const nonempty=v=>typeof v==="string"&&v.trim().length>0;
export function safeSourceUrl(value){
 if(typeof value!=="string")return null;
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u:null;}catch{return null;}
}
function validDate(v){
 if(typeof v!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const t=Date.parse(v+"T00:00:00Z");return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===v;
}
function sourceComplete(s){
 return !!safeSourceUrl(s?.url)&&s.checked===true&&typeof s.independent==="boolean"&&nonempty(s.title)&&nonempty(s.publisher)&&validDate(s.date);
}
function draftCopy(payload,id){
 validateWorkspace(payload);
 const next=copy(payload),d=next.drafts.find(x=>x.id===id);
 if(!d)throw Error("Ukjent arbeidsutkast");
 return {next,d};
}
export function reviewStatus(d){
 const sources=Array.isArray(d?.sourceChecklist)?d.sourceChecklist:[];
 const writing=d?.writing||{};
 const textReady=d?.format==="notis"?nonempty(writing.text):nonempty(writing.title)&&nonempty(writing.lead)&&Array.isArray(writing.paragraphs)&&writing.paragraphs.some(nonempty)&&writing.paragraphs.every(v=>typeof v==="string");
 const complete=sources.filter(sourceComplete).length;
 const urls=sources.map(s=>safeSourceUrl(s?.url)).filter(Boolean).map(u=>{u.hash="";return u.href;});
 const distinct=urls.length===sources.length&&new Set(urls).size===urls.length;
 const sourcesReady=sources.length>0&&complete===sources.length&&distinct&&sources.some(s=>s.independent===true);
 const checks=Object.keys(reviewLabels).filter(k=>d?.editorialChecks?.[k]===true).length;
 return {textReady,complete,total:sources.length,sourcesReady,checks,checkTotal:Object.keys(reviewLabels).length,
  ready:textReady&&sourcesReady&&checks===Object.keys(reviewLabels).length};
}
export const priorityLabels=Object.freeze({high:"Høy",normal:"Normal",low:"Lav"});
export const stageLabels=Object.freeze({writing:"Skriving",sources:"Kildekontroll",review:"Klarsjekk",ready:"Klar til vurdering"});
export function draftPriority(d){return typeof d?.priority==="string"&&Object.hasOwn(priorityLabels,d.priority)?d.priority:"normal";}
export function draftStage(d){
 const r=reviewStatus(d);
 return !r.textReady?"writing":!r.sourcesReady?"sources":!r.ready?"review":"ready";
}
export function draftTitle(d){return nonempty(d?.writing?.title)?d.writing.title:nonempty(d?.workingTitle)?d.workingTitle:d.id;}
export function editorialOverview(payload,{query="",stage="all",priority="all"}={}){
 validateWorkspace(payload);
 if(stage!=="all"&&!Object.hasOwn(stageLabels,stage)||priority!=="all"&&!Object.hasOwn(priorityLabels,priority)||typeof query!=="string")throw Error("Ugyldig arbeidsfilter");
 const counts={writing:0,sources:0,review:0,ready:0},rank={high:0,normal:1,low:2};
 const rows=payload.drafts.map(d=>{
  const stage=draftStage(d),priority=draftPriority(d);counts[stage]++;
  return {id:d.id,title:draftTitle(d),category:typeof d.category==="string"?d.category:"",format:typeof d.format==="string"?d.format:"",stage,priority,review:reviewStatus(d)};
 });
 const q=query.trim().toLocaleLowerCase("nb-NO");
 const visible=rows.filter(r=>(stage==="all"||r.stage===stage)&&(priority==="all"||r.priority===priority)&&(!q||[r.title,r.category,r.format,r.id].join(" ").toLocaleLowerCase("nb-NO").includes(q))).sort((a,b)=>rank[a.priority]-rank[b.priority]);
 return {counts,total:rows.length,visible};
}
export function editPriority(payload,id,priority){
 const {next,d}=draftCopy(payload,id);
 if(typeof priority!=="string"||!Object.hasOwn(priorityLabels,priority))throw Error("Ugyldig prioritet");
 d.priority=priority;return validateWorkspace(next);
}
export function editSource(payload,id,index,fields){
 const {next,d}=draftCopy(payload,id);
 if(!Number.isInteger(index)||!Array.isArray(d.sourceChecklist)||!d.sourceChecklist[index]||!safeSourceUrl(d.sourceChecklist[index].url))throw Error("Ugyldig kilde");
 const source=d.sourceChecklist[index];
 if(!fields||Object.keys(fields).some(k=>!["title","publisher","date","independent","checked"].includes(k)))throw Error("Ugyldig kildefelt");
 for(const [k,v] of Object.entries(fields)){
  if(k==="checked"?typeof v!=="boolean":k==="independent"?v!==null&&typeof v!=="boolean":k==="date"?v!==null&&!validDate(v):v!==null&&typeof v!=="string")throw Error("Ugyldig kildeverdi");
 }
 const changed=Object.keys(fields).filter(k=>source[k]!==fields[k]);
 if(changed.length===0)return next;
 Object.assign(source,copy(fields));
 // Only an explicit subsequent review can confirm newly edited metadata.
 if(changed.some(k=>k!=="checked"))source.checked=false;
 if(source.checked===true&&!sourceComplete(source))throw Error("Fyll inn tittel, utgiver, dato og uavhengighet før kilden bekreftes");
 d.editorialChecks=emptyChecks();
 return validateWorkspace(next);
}
export function editReview(payload,id,key,value){
 const {next,d}=draftCopy(payload,id);
 if(!Object.hasOwn(reviewLabels,key)||typeof value!=="boolean")throw Error("Ugyldig kontrollpunkt");
 d.editorialChecks={...emptyChecks(),...Object.fromEntries(Object.keys(reviewLabels).map(k=>[k,d.editorialChecks?.[k]===true])),[key]:value};
 return validateWorkspace(next);
}
export function manuscript(d){
 const r=reviewStatus(d),w=d.writing||{};
 const body=d.format==="notis"?[d.workingTitle||d.id,w.text||""]:[w.title||d.workingTitle||d.id,w.lead||"",...(Array.isArray(w.paragraphs)?w.paragraphs.filter(p=>typeof p==="string"):[])];
 const sources=(Array.isArray(d.sourceChecklist)?d.sourceChecklist:[]).map(s=>[safeSourceUrl(s?.url)?.href||"[Ugyldig kildeadresse]",s?.title,s?.publisher,s?.date].filter(x=>typeof x==="string"&&x).join(" · "));
 return ["PRIVAT ARBEIDSUTKAST – IKKE GODKJENT / IKKE PUBLISERT","Faktasjekk kreves. "+(r.ready?"Klarsjekk utfylt av redaksjonen; redaktørbeslutning gjenstår.":"Klarsjekk ikke fullført."),"",...body.flatMap(x=>[x,""]),"Kildegrunnlag",...sources,"","Redaksjonell egenkontroll: "+r.checks+"/"+r.checkTotal+".", ""].join("\n");
}
const draftSchema="paradisavisa.nyhetsfinner.privat-utkast.v1";
export function importWorkspace(data){
 if(data?.schema===workspaceSchema)return copy(validateWorkspace(data));
 if(data?.schema!==draftSchema||!Array.isArray(data.drafts)||data.publicationChanges!==0)throw Error("Ugyldig utkastspakke");
 const decisions=Object.fromEntries(data.drafts.map(d=>[d.id,"selected"]));
 return copy(makeWorkspace(decisions,data.drafts));
}
export function editDraft(payload,id,fields){
 validateWorkspace(payload);
 const next=copy(payload),d=next.drafts.find(x=>x.id===id);
 if(!d)throw Error("Ukjent arbeidsutkast");
 const required=d.format==="notis"?["text"]:["title","lead","paragraphs"];
 if(!fields||Object.keys(fields).some(k=>!required.includes(k)))throw Error("Ugyldig skrivefelt");
 for(const [k,v] of Object.entries(fields)){
  if(k==="paragraphs"?(!Array.isArray(v)||v.some(x=>typeof x!=="string")):typeof v!=="string")throw Error("Ugyldig tekst");
 }
 const changed=Object.entries(fields).some(([k,v])=>JSON.stringify(d.writing?.[k])!==JSON.stringify(v));
 d.writing={...(d.writing&&typeof d.writing==="object"&&!Array.isArray(d.writing)?d.writing:{}),...copy(fields)};
 if(changed)d.editorialChecks=emptyChecks();
 return validateWorkspace(next);
}

export function createEditorialSession(){
 let local=makeWorkspace(),client=null,baseline=null,loaded=false,dirty=false,conflict=null,busy=false,epoch=0;
 const snapshot=()=>copy({local,connected:!!client,loaded,dirty,conflict,busy,revision:baseline?.revision??null});
 function idle(){if(busy)throw Error("En kontroll pågår");}
 function replace(payload){idle();local=copy(validateWorkspace(payload));dirty=true;return snapshot();}
 function disconnect(){epoch++;client=null;baseline=null;loaded=false;dirty=false;conflict=null;busy=false;local=makeWorkspace();return snapshot();}
 async function connect(transport){
  idle();if(client||dirty)throw Error("Eksporter eller avslutt lokalt arbeid før innlogging");
  if(!transport||typeof transport.load!=="function")throw Error("Ingen godkjent lagringsforbindelse");
  const e=++epoch;busy=true;
  try{
   const remote=await transport.load();
   if(e!==epoch)return snapshot();
   if(remote)validateWorkspace(remote.payload);
   client=transport;baseline=remote;loaded=true;local=remote?copy(remote.payload):makeWorkspace();
  }finally{if(e===epoch)busy=false;}
  return snapshot();
 }
 async function save(){
  idle();if(!client||!loaded)throw Error("Ingen aktiv lagringsforbindelse");
  if(conflict)throw new WorkspaceConflictError("Løs versjonskonflikten før lagring");
  if(!dirty)return snapshot();
  const e=epoch;busy=true;
  try{
   const result=baseline?await client.save(copy(local),baseline.versionToken):await client.create(copy(local));
   if(e!==epoch)return snapshot();
   validateWorkspace(result.payload);
   baseline=result;local=copy(result.payload);dirty=false;
  }catch(err){
   if(e!==epoch)return snapshot();
   if(err instanceof WorkspaceConflictError){
    // No automatic retry or overwrite; preserve the local workspace even when reload fails.
    conflict={remote:null,checked:false};
    try{const remote=await client.load();if(e!==epoch)return snapshot();if(remote)validateWorkspace(remote.payload);conflict={remote,checked:true};}catch{}
   }
   throw err;
  }finally{if(e===epoch)busy=false;}
  return snapshot();
 }
 async function refreshConflict(){
  idle();if(!client||!conflict)throw Error("Ingen versjonskonflikt");
  const e=epoch;busy=true;
  try{
   const remote=await client.load();if(e!==epoch)return snapshot();
   if(remote)validateWorkspace(remote.payload);conflict={remote,checked:true};
  }finally{if(e===epoch)busy=false;}
  return snapshot();
 }
 function resolveConflict(choice){
  idle();if(!conflict?.checked)throw Error("Hent ny serverversjon først");
  if(!["remote","local"].includes(choice))throw Error("Velg hvilken versjon som beholdes");
  baseline=conflict.remote;
  if(choice==="remote"){local=baseline?copy(baseline.payload):makeWorkspace();dirty=false;}else{dirty=true;}
  conflict=null;
  return snapshot();
 }
 return Object.freeze({snapshot,replace,disconnect,connect,save,refreshConflict,resolveConflict,
  edit(id,fields){return replace(editDraft(local,id,fields))},
  source(id,index,fields){return replace(editSource(local,id,index,fields))},
  review(id,key,value){return replace(editReview(local,id,key,value))},
  prioritize(id,value){return replace(editPriority(local,id,value))}});
}
