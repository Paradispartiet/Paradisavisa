export function validateCandidates(reg,refs){
 if(reg?.schema!=="paradisavisa.atlas-source-candidates.v1"||!Array.isArray(reg.candidates))throw Error("invalid_candidate_register");
 const ids=new Set();for(const c of reg.candidates){
  if(ids.has(c.id)||c.id!==c.atlas_id+":"+c.key||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(c.key)||!refs.some(a=>a.id===c.atlas_id)||c.status!=="source_checked_pending_editorial_review"||c.origin!=="manual_public_source_research"||c.aha_analysis!=="not_run")throw Error("invalid_identity_or_status");
  ids.add(c.id);if(![c.title,c.topic,c.summary,c.checked_at].every(v=>typeof v==="string"&&v.trim())||!/^\d{4}-\d{2}-\d{2}$/.test(c.checked_at)||Number.isNaN(Date.parse(c.checked_at))||new Date(c.checked_at).toISOString().slice(0,10)!==c.checked_at)throw Error("invalid_content");
  if(!Array.isArray(c.sources)||!c.sources.length||!c.sources.every(s=>{try{const u=new URL(s.url);return u.protocol==="https:"&&!u.username&&!u.password&&typeof s.publisher==="string"&&s.publisher.trim()&&typeof s.supports==="string"&&s.supports.trim()}catch{return false}}))throw Error("missing_source");
  if(!refs.find(a=>a.id===c.atlas_id).entries.some(e=>e.url===c.related_article?.url&&e.title===c.related_article.title&&e.date===c.related_article.date))throw Error("unknown_article");
  if(!Array.isArray(c.related_candidates)||new Set(c.related_candidates).size!==c.related_candidates.length||c.related_candidates.includes(c.id))throw Error("invalid_candidate_links");
 }for(const c of reg.candidates)if(!c.related_candidates.every(id=>ids.has(id)))throw Error("unknown_candidate_link");
 return reg;
}
export function selectCandidates(reg,atlas,query=""){const q=query.trim().toLocaleLowerCase("nb");return reg.candidates.filter(c=>c.atlas_id===atlas&&[c.title,c.topic,c.summary].some(s=>s.toLocaleLowerCase("nb").includes(q))).sort((a,b)=>a.title.localeCompare(b.title,"nb"));}
if(typeof document!=="undefined"&&document.getElementById("candidate-status")){
 const $=id=>document.getElementById(id),el=(tag,v)=>{const n=document.createElement(tag);n.textContent=v;return n;};
 async function init(){try{
  const load=async p=>{const r=await fetch(p);if(!r.ok)throw Error();return r.json();};
  const [reg,refs]=await Promise.all([load("kategoriatlas-kandidater.json"),load("kategoriatlas-data.json")]);validateCandidates(reg,refs);
  const atlas=document.body.dataset.atlas,query=$("candidate-query"),results=$("candidate-results");
  function render(){const list=selectCandidates(reg,atlas,query.value);results.replaceChildren();$("candidate-status").textContent=list.length+" kildekontrollerte kandidater – avventer redaksjonell godkjenning";
   for(const c of list){const s=el("section","");s.id="kandidat-"+c.key;s.append(el("h3",c.title),el("p",c.topic+" · "+c.checked_at),el("p",c.summary),el("p","Manuell kildeundersøkelse · AHA-analyse ikke kjørt"));
    const ul=el("ul","");for(const src of c.sources){const li=el("li",""),a=el("a",src.publisher+" – "+src.supports);a.href=src.url;li.append(a);ul.append(li);}
    const link=el("a",c.related_article.title);link.href=c.related_article.url;s.append(ul,el("p","Relatert artikkel i Paradisavisa:"),link);
    const relatedIds=[...new Set([...c.related_candidates,...reg.candidates.filter(x=>x.related_candidates.includes(c.id)).map(x=>x.id)])];if(relatedIds.length){const related=el("ul","");for(const id of relatedIds){const target=reg.candidates.find(x=>x.id===id),li=el("li",""),a=el("a",target.title+" · "+refs.find(x=>x.id===target.atlas_id).name);a.href=target.atlas_id+".html#kandidat-"+target.key;li.append(a);related.append(li);}s.append(el("p","Beslektet kunnskap:"),related);}results.append(s);
   }
  }query.addEventListener("input",render);render();if(location.hash.startsWith("#kandidat-"))document.getElementById(location.hash.slice(1))?.scrollIntoView();
 }catch{$("candidate-status").textContent="Kandidatregisteret kunne ikke lastes.";}}
 init();
}
