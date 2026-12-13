const labels={source_observation:"Kildeobservasjon",attributed_claim:"Kildepåstand – ikke uavhengig bekreftet",editorial_interpretation:"Redaksjonell tolkning"};
export function currentRecords(register,atlas,query=""){
 if(register?.schema!=="paradisavisa.atlas-knowledge.v1"||!Array.isArray(register.records))throw Error("Ugyldig fagregister");
 const q=query.trim().toLocaleLowerCase("nb");
 return register.records.filter(r=>r.atlas_id===atlas&&r.revisions?.length).map(r=>({id:r.id,history:r.revisions,current:r.revisions.at(-1)})).filter(r=>[r.current.title,r.current.summary,r.current.topic].some(x=>x.toLocaleLowerCase("nb").includes(q))).sort((a,b)=>a.current.title.localeCompare(b.current.title,"nb"));
}
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id),el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
 const safeLink=url=>{try{const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}};
 async function init(){try{
  const response=await fetch("kategoriatlas-kunnskap.json");if(!response.ok)throw Error();const reg=await response.json();
  const all=currentRecords(reg,document.body.dataset.atlas);
  const query=$("knowledge-query"),results=$("knowledge-results");
  function render(){
   const records=currentRecords(reg,document.body.dataset.atlas,query.value);results.replaceChildren();
   $("knowledge-status").textContent=all.length===0?"Ingen redaksjonelt godkjente fagoppføringer ennå. Artikkelreferanser vises separat.":records.length+" av "+all.length+" godkjente fagoppføringer";
   for(const r of records){
    const s=el("section",""),h=el("h3",r.current.title);
    s.append(h,el("p",labels[r.current.classification]||"Ukjent kunnskapstype"),el("p",r.current.summary),el("p",r.current.topic+" · Revisjon "+r.current.version));
    const history=el("details","");history.append(el("summary","Kilder og revisjoner ("+r.history.length+")"));
    const list=el("ol","");
    for(const rev of [...r.history].reverse()){
     const item=el("li","");item.append(el("p","Versjon "+rev.version+" · "+rev.reviewed_at+" · "+(labels[rev.classification]||"")),el("p",rev.summary));
     const url=safeLink(rev.source.url);if(url){const a=el("a",rev.source.title);a.href=url;item.append(a);}
     item.append(el("p","Kildedato "+rev.source.published_at+" · Redaksjonell kontroll: "+rev.review_note));list.append(item);
    }
    history.append(list);s.append(history);results.append(s);
   }
  }
  query.addEventListener("input",render);render();
 }catch{$("knowledge-status").textContent="Fagregisteret kunne ikke lastes. Ingen erstatningstall vises.";}}
 init();
}
