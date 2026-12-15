// Access metadata is not an evidence-quality rating. Never infer full-text access from a link or check date.
export const sourceAccessLabels={search_excerpt:"Søkeutdrag registrert",full_text:"Fulltekst registrert",table_text:"Kildetabell registrert",unspecified:"Tilgangsnivå ikke registrert"};
export function sourceAccess(source){
 const value=source?.access;
 if(value!==undefined){if(!Object.hasOwn(sourceAccessLabels,value))throw Error("invalid_source_access");return value;}
 const description=typeof source?.supports==="string"?source.supports:"";
 return /søkeutdrag|search excerpt/i.test(description)?"search_excerpt":"unspecified";
}
export function candidateAccess(candidate){
 const modes=candidate.sources.map(sourceAccess);
 // Legacy summary-only annotations may describe the entire candidate, but cannot prove access to each source.
 if(modes.includes("search_excerpt")||/søkeutdrag|search excerpt/i.test(candidate.summary))return "excerpt_recheck";
 if(modes.some(mode=>mode==="unspecified"))return "access_unspecified";
 return "access_documented";
}
export const candidateAccessLabels={excerpt_recheck:"Søkeutdrag – prioriter fulltekst",access_unspecified:"Tilgangsnivå ikke registrert",access_documented:"Tilgang registrert – avventer fagkontroll"};
export function sourceAccessOverview(reg,refs){
 validateCandidates(reg,refs);
 const rows=refs.map(a=>{const list=reg.candidates.filter(c=>c.atlas_id===a.id);return {id:a.id,name:a.name,excerpt_recheck:list.filter(c=>candidateAccess(c)==="excerpt_recheck").length,access_unspecified:list.filter(c=>candidateAccess(c)==="access_unspecified").length,access_documented:list.filter(c=>candidateAccess(c)==="access_documented").length,total:list.length};});
 const totals=Object.fromEntries(["excerpt_recheck","access_unspecified","access_documented","total"].map(k=>[k,rows.reduce((sum,row)=>sum+row[k],0)]));
 return {rows,totals};
}
export function validateCandidates(reg,refs){
 if(reg?.schema!=="paradisavisa.atlas-source-candidates.v1"||!Array.isArray(reg.candidates))throw Error("invalid_candidate_register");
 const ids=new Set();for(const c of reg.candidates){
  if(ids.has(c.id)||c.id!==c.atlas_id+":"+c.key||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.key)||!refs.some(a=>a.id===c.atlas_id)||c.status!=="source_checked_pending_editorial_review"||c.origin!=="manual_public_source_research"||c.aha_analysis!=="not_run")throw Error("invalid_identity_or_status");
  ids.add(c.id);if(![c.title,c.topic,c.summary,c.checked_at].every(v=>typeof v==="string"&&v.trim())||!/^\d{4}-\d{2}-\d{2}$/.test(c.checked_at)||Number.isNaN(Date.parse(c.checked_at))||new Date(c.checked_at).toISOString().slice(0,10)!==c.checked_at)throw Error("invalid_content");
  if(!Array.isArray(c.sources)||!c.sources.length||!c.sources.every(s=>{try{const u=new URL(s.url);return u.protocol==="https:"&&!u.username&&!u.password&&typeof s.publisher==="string"&&s.publisher.trim()&&typeof s.supports==="string"&&s.supports.trim()}catch{return false}}))throw Error("missing_source");
  for(const source of c.sources)sourceAccess(source);
  if(!refs.find(a=>a.id===c.atlas_id).entries.some(e=>e.url===c.related_article?.url&&e.title===c.related_article.title&&e.date===c.related_article.date))throw Error("unknown_article");
  if(!Array.isArray(c.related_candidates)||new Set(c.related_candidates).size!==c.related_candidates.length||c.related_candidates.includes(c.id))throw Error("invalid_candidate_links");
 }for(const c of reg.candidates)if(!c.related_candidates.every(id=>ids.has(id)))throw Error("unknown_candidate_link");
 return reg;
}
export function selectCandidates(reg,atlas,query="",access=""){const q=query.trim().toLocaleLowerCase("nb");return reg.candidates.filter(c=>c.atlas_id===atlas&&(!access||candidateAccess(c)===access)&&[c.title,c.topic,c.summary].some(s=>s.toLocaleLowerCase("nb").includes(q))).sort((a,b)=>a.title.localeCompare(b.title,"nb"));}
if(typeof document!=="undefined"&&document.getElementById("candidate-status")){
 const $=id=>document.getElementById(id),el=(tag,v)=>{const n=document.createElement(tag);n.textContent=v;return n;};
 async function init(){try{
  const load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
  const [reg,refs]=await Promise.all([load("kategoriatlas-kandidater.json"),load("kategoriatlas-data.json")]);validateCandidates(reg,refs);
  const atlas=document.body.dataset.atlas,query=$("candidate-query"),results=$("candidate-results");
  const filter=el("select",""),label=el("label","Kildestatus ");filter.id="candidate-access-filter";for(const [value,name] of [["","Alle kandidater"],...Object.entries(candidateAccessLabels)]){const o=el("option",name);o.value=value;filter.append(o);}label.append(filter);query.closest("label").after(label);
  function render(){const list=selectCandidates(reg,atlas,query.value,filter.value);results.replaceChildren();$("candidate-status").textContent=list.length+" fagkandidater – avventer redaksjonell godkjenning";
   for(const c of list){const s=el("section","");s.id="kandidat-"+c.key;s.append(el("h3",c.title),el("p",c.topic+" · "+c.checked_at),el("p",c.summary),el("p","Manuell kildeundersøkelse · AHA-analyse ikke kjørt"),el("p",candidateAccessLabels[candidateAccess(c)]));
    const ul=el("ul","");for(const src of c.sources){const li=el("li",""),a=el("a",src.publisher+" – "+src.supports);a.href=src.url;li.append(a,el("p",sourceAccessLabels[sourceAccess(src)]));ul.append(li);}
    const link=el("a",c.related_article.title);link.href=c.related_article.url;s.append(ul,el("p","Relatert artikkel i Paradisavisa:"),link);
    const relatedIds=[...new Set([...c.related_candidates,...reg.candidates.filter(x=>x.related_candidates.includes(c.id)).map(x=>x.id)])];if(relatedIds.length){const related=el("ul","");for(const id of relatedIds){const target=reg.candidates.find(x=>x.id===id),li=el("li",""),a=el("a",target.title+" · "+refs.find(x=>x.id===target.atlas_id).name);a.href=target.atlas_id+".html#kandidat-"+target.key;li.append(a);related.append(li);}s.append(el("p","Beslektet kunnskap:"),related);}results.append(s);
   }
  }query.addEventListener("input",render);filter.addEventListener("change",render);render();if(location.hash.startsWith("#kandidat-"))document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }catch{$("candidate-status").textContent="Kandidatregisteret kunne ikke lastes.";}}
 init();
}
