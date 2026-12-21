import {inspectWorkQueue,validateRegister} from "./nyhetsfinner-core.mjs";

export const draftSchema="paradisavisa.nyhetsfinner.privat-utkast.v1";

/** Used by both command-line and browser clients. Fail closed on missing register shape. */
export function collectExistingIds(articles,notes){
 if(!Array.isArray(articles?.artikler)||!Array.isArray(notes))throw Error("Ugyldig artikkel- eller notisregister");
 return [...new Set([...articles.artikler,...notes].map(r=>r?.id).filter(id=>typeof id==="string"&&id))];
}


/** Build a private research packet. This never creates an official article or feed entry. */
export function buildDraftPacket(register,queue,existingIds,createdAt){
 validateRegister(register);
 if(typeof createdAt!=="string"||!Number.isFinite(Date.parse(createdAt)))throw Error("Ugyldig opprettelsesdato");
 if(!Array.isArray(existingIds)||!existingIds.every(x=>typeof x==="string"))throw Error("Ugyldig liste over eksisterende saker");
 const existing=new Set(existingIds);
 const reviewed=inspectWorkQueue(register,queue),drafts=[],blocked=[];
 for(const task of reviewed.ready){
  const c=task.candidate;
  if(existing.has(c.id)||task.route==="kontroller eksisterende dekning"){
   blocked.push({id:c.id,reason:"kontroller tidligere dekning før nytt utkast"});continue;
  }
  if(c.sources.length===0){blocked.push({id:c.id,reason:"mangler direkte kilde"});continue;}
  const note=c.format==="notis";
  drafts.push({
   id:c.id,workingTitle:c.title,category:c.category,format:c.format,route:task.route,
   status:"privat arbeidsutkast",faktasjekk:"kreves",godkjent:false,publisert:false,
   sourceSnapshot:c,
   sourceChecklist:c.sources.map(url=>({url,checked:false,independent:null,title:null,publisher:null,date:null})),
   editorialChecks:{sourceDates:false,claimVerification:false,duplicateReview:false,replyReview:false},
   writing:note?{text:"",date:null,expires:null}:{title:"",lead:"",paragraphs:[],byline:null,publicationDate:null,image:null},
   next:c.next
  });
 }
 return {schema:draftSchema,createdAt,queueCreatedAt:queue.createdAt,drafts,blocked,changed:reviewed.changed,missing:reviewed.missing,publicationChanges:0};
}
