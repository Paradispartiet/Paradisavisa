const AXES=["market","public","labor","growth","consumption","individual","solidarity","nation","religion","technology","equality","ecology","freedom","security"];
export function summarizeExpansion(d,prior=[]){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 ok(d?.schema===1&&d.kind==="ideologimeter-expansion"&&d.method==="ideology-web-block-v1"&&d.rubric_blob==="75c20fd134f6b51eed5b567d637dfa254c4e9c87"&&d.status==="single_review_provisional"&&Array.isArray(d.articles),"Ukjent metode");
 const seen=new Set(prior.flatMap(p=>p.articles.map(a=>a.url)));
 return d.articles.map(a=>{
  const u=new URL(a.url);ok(u.protocol==="https:"&&!u.username&&!u.password&&!seen.has(a.url)&&["Leder","Kommentar"].includes(a.genre)&&["body","excerpt"].includes(a.coverage)&&typeof a.author==="string"&&a.author.trim()&&typeof a.scope==="string"&&a.scope.length>=20&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&/^\d{4}-\d{2}-\d{2}$/.test(a.source_checked)&&Array.isArray(a.annotations)&&a.annotations.length>0,"Ugyldig eller duplisert artikkel");seen.add(a.url);
  const counts={total:a.annotations.length,value:0,none:0,unknown:0};let last=0;
  for(const [i,r] of a.annotations.entries()){
   ok(r.id===i+1&&Number.isInteger(r.source_line)&&r.source_line>last&&["value","none","unknown"].includes(r.status)&&typeof r.note==="string"&&r.note.length>=10&&Array.isArray(r.labels)&&new Set(r.labels.map(l=>l.axis)).size===r.labels.length&&r.labels.every(l=>AXES.includes(l.axis)&&["support","critique","mixed"].includes(l.stance))&&(r.status==="value"?typeof r.evidence==="string"&&r.evidence.trim().length>=8&&r.labels.length>0:r.evidence===undefined&&r.labels.length===0),"Ugyldig tekstblokk");last=r.source_line;counts[r.status]++;
  }
  ok(a.annotations.filter(r=>r.evidence).map(r=>r.evidence).join(" ").trim().split(/\s+/).filter(Boolean).length<=25,"Sitatgrense overskredet");
  return {...a,counts};
 });
}
if(typeof document!=="undefined")(async()=>{
 const root=document.getElementById("ix-results"),status=document.getElementById("ix-status");if(!root)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 try{
  const load=async path=>{const r=await fetch("medieobservatorium/"+path,{credentials:"same-origin"});if(!r.ok)throw Error("Kilde utilgjengelig");return r.json();};
  const [d,o,e,access]=await Promise.all(["ideology-expansion-2026-12-15.json","ideology-pilot-2026-12-14.json","ideology-external-pilot-2026-12-14.json","ideology-expansion-access-2026-12-15.json"].map(load));
  const rows=summarizeExpansion(d,[o,e]),names=new Map(window.Ideologimeter.axes);
  if(access?.kind!=="ideology-expansion-access"||!Array.isArray(access.entries)||new Set(access.entries.map(a=>a.url)).size!==access.entries.length||!access.entries.every(a=>a.measurement==="not_reviewed"&&["paywall","body_unavailable"].includes(a.access)&&![...rows,...o.articles,...e.articles].some(r=>r.url===a.url)))throw Error("Ugyldig tilgangskø");
  document.getElementById("ix-access").textContent=access.entries.length+" artikler avventer tilgang til brødtekst; ikke målt.";
  document.getElementById("ix-roles").textContent=rows.filter(a=>a.role==="regular_editorial_column").length+" profiler i denne puljen har dokumentert fast kommentatorspalte. Lønnsforhold ikke kontrollert.";
  status.textContent=rows.filter(a=>a.coverage==="body").length+" brødtekstprofiler · "+rows.filter(a=>a.coverage==="excerpt").length+" avgrenset utdrag · "+rows.reduce((s,a)=>s+a.counts.total,0)+" tekstblokker. Foreløpig enkeltkoding.";
  for(const a of rows){const c=a.counts,card=el("details"),link=el("a","Originalkilde");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";
   card.append(el("summary",a.medium+" · "+a.title+(a.coverage==="excerpt"?" (utdrag)":"")),el("p",a.genre+" · "+a.author+" · "+a.date),el("p",c.value+" av "+c.total+" gjennomgåtte blokker med verdipremiss · "+c.unknown+" uavklart."),el("p",a.scope),link);if(a.role==="regular_editorial_column")card.append(el("p","Fast kommentatorspalte: "+a.role_evidence));
   for(const r of a.annotations){const s=el("section");s.append(el("h4","Blokk "+r.id+" · nettuttrekk linje "+r.source_line),el("p",r.status==="value"?"Verdipremiss":r.status==="unknown"?"Uavklart":"Ingen påvist verdi"),el("p",r.note));if(r.evidence)s.append(el("p","Belegg: "+r.evidence),el("p",r.labels.map(l=>names.get(l.axis)+" – "+({support:"støtte",critique:"kritikk",mixed:"blandet"})[l.stance]).join(" · ")));card.append(s);}root.append(card);
  }
 }catch{root.replaceChildren();status.textContent="Utvidelsen kunne ikke valideres. Ingen erstatningstall vises.";}
})();
