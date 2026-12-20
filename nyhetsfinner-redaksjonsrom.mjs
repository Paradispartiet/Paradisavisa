import {makeWorkspace,validateWorkspace,workspaceSchema,WorkspaceConflictError} from "./nyhetsfinner-hvelv.mjs";
const copy=x=>structuredClone(x);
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
 d.writing={...(d.writing&&typeof d.writing==="object"&&!Array.isArray(d.writing)?d.writing:{}),...copy(fields)};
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
  edit(id,fields){return replace(editDraft(local,id,fields))}});
}
