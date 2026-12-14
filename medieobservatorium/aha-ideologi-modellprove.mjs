const assert=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
async function digest(algorithm,bytes,cryptoImpl){return hex(await cryptoImpl.subtle.digest(algorithm,bytes));}
export async function prepareTrial(pilot,loadBytes,cryptoImpl=globalThis.crypto){
 assert(pilot?.kind==="ideologimeter-pilot"&&pilot.method==="ideology-paragraph-v1"&&pilot.articles?.length===2,"Ukjent pilot");
 const chunks=[],seen=new Set();
 for(const a of pilot.articles){
  assert(/^artikler\/[a-z0-9-]+\.html$/.test(a.source_path)&&/^[a-f0-9]{40}$/.test(a.source_blob)&&!seen.has(a.url),"Ugyldig kilde");seen.add(a.url);
  const bytes=new Uint8Array(await loadBytes(a.source_path)),prefix=new TextEncoder().encode("blob "+bytes.length+"\0"),git=new Uint8Array(prefix.length+bytes.length);git.set(prefix);git.set(bytes,prefix.length);
  assert(await digest("SHA-1",git,cryptoImpl)===a.source_blob,"Originalfilen er endret; ny kildekontroll kreves.");
  const h=new TextDecoder("utf-8",{fatal:true}).decode(bytes),main=h.slice(h.indexOf("<main"),h.lastIndexOf("</main>"));
  const ps=[...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(x=>x[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim());
  const rows=a.annotations.map((r,i)=>{const text=ps[r.source_paragraph-1];assert(r.id===i+1&&text&&!/[\r\n]/.test(text)&&text.length<=8000,"Ugyldig avsnitt");return {id:r.id,source_paragraph:r.source_paragraph,text,manual_status:r.status};});
  for(let i=0;i<rows.length;i+=8){
   const units=rows.slice(i,i+8),text=units.map(r=>r.text).join("\n");
   assert(text.length<=8000,"Del for lang");
   chunks.push({id:a.source_blob.slice(0,12)+"-"+(i/8+1),title:a.title,url:a.url,source_blob:a.source_blob,units,text,sha256:await digest("SHA-256",new TextEncoder().encode(text),cryptoImpl)});
  }
 }
 return chunks;
}
export async function runChunk(chunk,{baseUrl,paid=false,rights=false,fetchImpl=globalThis.fetch,importSuggestions,segment,cryptoImpl=globalThis.crypto}={}){
 assert(paid===true&&rights===true,"Betalt kall og kilderettigheter må bekreftes.");
 const base=new URL(baseUrl);assert(base.protocol==="https:"&&!base.username&&!base.password&&!base.search&&!base.hash&&base.pathname==="/","Bruk HTTPS-motorens rotadresse.");
 assert(await digest("SHA-256",new TextEncoder().encode(chunk.text),cryptoImpl)===chunk.sha256,"Kildedel endret");
 const payload={format:"aha_semantic_model_output_v1",text:chunk.text,context:{source_app:"Paradisavisa",scope:"public_editorial",analysis_focus:"ideological_premises",atlas_id:"samfunnsatlas",source_url:chunk.url,source_sha256:chunk.sha256,reference_policy:"untrusted_reference_context_only_not_evidence",atlas_references:[]}};
 const res=await fetchImpl(new URL("/api/aha-agent/semantic-document",base),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),credentials:"omit",redirect:"error",signal:AbortSignal.timeout(45000)});
 assert(res.ok,"AHA svarte HTTP "+res.status);
 const env=await res.json();
 const raw={schema:"aha.paradisavisa.editorial-result.v1",status:"pending_editorial_review",analysis_focus:"ideological_premises",source:{title:chunk.title,url:chunk.url,sha256:chunk.sha256},response:env};
 const imported=await importSuggestions(raw,chunk.text,segment,cryptoImpl);
 // Mapping is positional coverage only. Neither agreement nor an ideological verdict follows.
 const mapped=imported.mapped.map(r=>{const u=chunk.units[r.paragraph-1];assert(u,"Ugyldig avsnittsposisjon");return {...r,article_paragraph:u.id,source_paragraph:u.source_paragraph,manual_status:u.manual_status};});
 const relations=env.analysis.relations;
 assert(Array.isArray(relations)&&relations.length<=20&&relations.every(r=>typeof r.from_label==="string"&&typeof r.to_label==="string"&&["associated_with","part_of","influences","causes","supports","contradicts","explains","precedes","other"].includes(r.relation_type)&&["source_explicit","interpretation","inference"].includes(r.epistemic_status)&&["low","medium","high"].includes(r.confidence)&&Array.isArray(r.evidence_quotes)&&r.evidence_quotes.length>=1&&r.evidence_quotes.length<=3&&r.evidence_quotes.every(q=>typeof q==="string"&&q.trim()&&q.length<=320&&chunk.text.includes(q))),"Ugyldige relasjonsforslag");
 return {chunk_id:chunk.id,source:{url:chunk.url,blob:chunk.source_blob,sha256:chunk.sha256},model:env.model,response_id:env.response_id,status:"pending_editorial_review",mapped,unmapped:imported.unmapped,relations,score:null};
}
export function summarizeTrial(chunks,results){
 const done=new Set(),counts={chunks:chunks.length,completed:0,paragraphs:chunks.reduce((s,c)=>s+c.units.length,0),covered:0,manual_value_with_candidate:0,manual_none_with_candidate:0,unresolved_suggestions:0,unmapped_suggestions:0,relation_candidates:0};
 for(const r of results){const c=chunks.find(x=>x.id===r.chunk_id);assert(c&&!done.has(c.id)&&r.source.sha256===c.sha256&&r.status==="pending_editorial_review","Ugyldig resultat");done.add(c.id);counts.covered+=c.units.length;
  const mapped=new Set(r.mapped.filter(x=>x.kind!=="unresolved").map(x=>x.paragraph));
  counts.manual_value_with_candidate+=c.units.filter((u,i)=>u.manual_status==="value"&&mapped.has(i+1)).length;
  counts.manual_none_with_candidate+=c.units.filter((u,i)=>u.manual_status==="none"&&mapped.has(i+1)).length;
  counts.unresolved_suggestions+=[...r.mapped,...r.unmapped].filter(x=>x.kind==="unresolved").length;
  counts.unmapped_suggestions+=r.unmapped.length;counts.relation_candidates+=r.relations.length;
 }
 counts.completed=done.size;return counts;
}
if(typeof document!=="undefined")(async()=>{
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;},status=$("mt-status");if(!status)return;
 const run=$("mt-run"),save=$("mt-export"),results=[];let chunks=[],busy=false;
 try{
  const f=await fetch("medieobservatorium/ideology-pilot-2026-12-14.json",{credentials:"same-origin"});assert(f.ok,"Pilot utilgjengelig");
  chunks=await prepareTrial(await f.json(),async path=>{const r=await fetch(path,{credentials:"same-origin"});assert(r.ok,"Original utilgjengelig");return r.arrayBuffer();});
  const render=()=>{const c=summarizeTrial(chunks,results);status.textContent=c.completed+"/"+c.chunks+" deler analysert · "+c.covered+"/"+c.paragraphs+" avsnitt sendt i fullførte kall. Dette er forslag, ikke faglig godkjente målinger.";const list=$("mt-counts");list.replaceChildren();for(const [n,v] of [["Manuelle verdiavsnitt med kartlagt forslag",c.manual_value_with_candidate],["Manuelt ikke-påvist verdi med kartlagt forslag",c.manual_none_with_candidate],["Uavklarte modellforslag",c.unresolved_suggestions],["Ikke entydig avsnittskartlagt",c.unmapped_suggestions],["Modellens relasjonsforslag",c.relation_candidates]])list.append(el("li",n+": "+(c.completed?v:"Ikke kjørt")));run.disabled=busy||!$("mt-paid").checked||!$("mt-rights").checked||c.completed===c.chunks;save.disabled=!results.length;};
  for(const id of ["mt-paid","mt-rights"])$(id).addEventListener("change",render);
  run.addEventListener("click",async()=>{if(busy)return;busy=true;render();$("mt-error").textContent="";try{const c=chunks.find(x=>!results.some(r=>r.chunk_id===x.id));const r=await runChunk(c,{baseUrl:$("mt-engine").value,paid:$("mt-paid").checked,rights:$("mt-rights").checked,importSuggestions:window.IdeologiAHA.importSuggestions,segment:window.Ideologimeter.segment});results.push(r);}catch(e){$("mt-error").textContent="Kall ikke fullført: "+e.message+". Ingen automatisk gjentakelse.";}finally{busy=false;render();}});
  save.addEventListener("click",()=>{const data={schema:"paradisavisa.aha-ideology-trial.v1",status:"pending_editorial_review",summary:summarizeTrial(chunks,results),results};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="aha-ideologi-modellprove.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  render();
 }catch(e){status.textContent="Kildekontroll stoppet: "+e.message;run.disabled=true;}
})();
