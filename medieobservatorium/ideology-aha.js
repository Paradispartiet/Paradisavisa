"use strict";
(function(){
 const assert=(v,m)=>{if(!v)throw Error(m);};
 const str=(v,n)=>typeof v==="string"&&v.trim().length>0&&v.length<=n;
 async function hashSource(text,cryptoImpl=globalThis.crypto){
  assert(typeof text==="string"&&text.trim()&&text.length<=8000,"Bruk nøyaktig samme originaltekst som i AHA (maks 8 000 tegn).");
  assert(cryptoImpl?.subtle,"SHA-256 er ikke tilgjengelig i denne nettleseren.");
  return Array.from(new Uint8Array(await cryptoImpl.subtle.digest("SHA-256",new TextEncoder().encode(text))),b=>b.toString(16).padStart(2,"0")).join("");
 }
 async function importSuggestions(raw,text,segment,cryptoImpl=globalThis.crypto){
  assert(raw?.schema==="aha.paradisavisa.editorial-result.v1"&&raw.status==="pending_editorial_review"&&raw.analysis_focus==="ideological_premises","Ikke et AHA-resultat med ideologisk analysefokus.");
  const s=raw.source,r=raw.response,a=r?.analysis;
  assert(str(s?.title,240)&&str(s?.url,2000)&&/^[a-f0-9]{64}$/.test(s?.sha256||""),"Ugyldig kildeidentitet.");
  const url=new URL(s.url);
  assert(url.protocol==="https:"&&!url.username&&!url.password&&!url.hash,"Ugyldig kildelenke.");
  assert(r.ok===true&&r.schema==="aha_semantic_model_contract_v1"&&str(r.model,240)&&str(r.response_id,240)&&["source_text_returned","canonical_write","persistent_write","meta_write","synthesis_allowed"].every(k=>r.policy?.[k]===false)&&!Object.hasOwn(s,"text")&&!Object.hasOwn(r,"source_text")&&!Object.hasOwn(r,"raw_model_output"),"Ugyldig analysekontrakt.");
  assert(a?.schema==="aha_semantic_model_output_v1"&&Array.isArray(a.propositions)&&a.propositions.length<=16&&Array.isArray(a.unresolved_inferences)&&a.unresolved_inferences.length<=10,"Ugyldige forslag.");
  const hash=await hashSource(text,cryptoImpl);
  assert(hash===s.sha256,"Kildeteksten er endret eller tilhører en annen artikkel. Import stoppet.");
  const units=segment(text),mapped=[],unmapped=[];
  const rows=[...a.propositions.map(p=>({p,kind:p?.kind})),...a.unresolved_inferences.map(p=>({p,kind:"unresolved"}))];
  for(const [i,{p,kind}] of rows.entries()){
   assert(["source_claim","interpretation","inference","unresolved"].includes(kind)&&str(p?.text,800)&&["low","medium","high"].includes(p.confidence)&&Array.isArray(p.evidence_quotes)&&p.evidence_quotes.length>=1&&p.evidence_quotes.length<=3&&p.evidence_quotes.every(q=>str(q,320)&&text.includes(q)),"Forslag uten gyldig ordrett tekstbelegg.");
   if(kind==="source_claim")assert(text.includes(p.text),"Kildepåstand finnes ikke ordrett i teksten.");
   const matches=p.evidence_quotes.map(q=>units.filter(u=>u.text.includes(q)).map(u=>u.id));
   const row={id:i+1,kind,text:p.text,confidence:p.confidence,evidence:[...p.evidence_quotes],status:"candidate_only"};
   // Repeated or cross-paragraph evidence is left unassigned, even if another quote is unique.
   if(matches.every(m=>m.length===1&&m[0]===matches[0][0]))mapped.push({...row,paragraph:matches[0][0]});
   else unmapped.push({...row,reason:"Belegget er flertydig eller går over flere avsnitt."});
  }
  return {source:{title:s.title,url:url.href,sha256:hash},mapped,unmapped};
 }
 const api={hashSource,importSuggestions};
 if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.IdeologiAHA=api;
})();
