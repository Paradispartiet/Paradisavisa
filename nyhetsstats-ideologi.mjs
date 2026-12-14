const axes=[["market","Marked og privat eierskap"],["public","Offentlig styring"],["labor","Arbeidsmoral"],["growth","Vekst"],["consumption","Forbruk"],["individual","Individuelt ansvar"],["solidarity","Solidaritet"],["nation","Nasjonal identitet"],["religion","Religiøse normer"],["technology","Teknologi"],["equality","Likhet"],["ecology","Økologi"],["freedom","Frihet"],["security","Trygghet"]];
const rubric="75c20fd134f6b51eed5b567d637dfa254c4e9c87";
export function summarizeIdeology(pilots,own,external,{medium="",genre=""}={}){
 const corpus=new Map(),seen=new Set(),axisIds=new Set(axes.map(a=>a[0]));
 if(!Array.isArray(pilots)||!pilots.length)throw Error("Ugyldig pilotutvalg");
 for(const p of pilots){if(p?.kind!=="medieobservatorium-pilot"||p.schema!==1||!Array.isArray(p.articles))throw Error("Ugyldig pilotutvalg");for(const a of p.articles){if(!a||typeof a.url!=="string"||!a.url.startsWith("https://")||!a.medium||!a.genre||corpus.has(a.url)||!["open_manual","paywall","permission_pending"].includes(a.access))throw Error("Ugyldig eller duplisert kilde");corpus.set(a.url,a);}}
 const selected=a=>(!medium||a.medium===medium)&&(!genre||a.genre===genre);
 const groups=[];
 for(const [data,kind,method,unit] of [[own,"ideologimeter-pilot","ideology-paragraph-v1","Originalavsnitt"],[external,"ideologimeter-external-pilot","ideology-web-block-v1","Nettuttrekkblokker"]]){
  if(data?.schema!==1||data.kind!==kind||data.method!==method||data.rubric_blob!==rubric||data.status!=="single_review_provisional"||!Array.isArray(data.articles))throw Error("Ukjent ideologimetode");
  const g={method,unit,articles:[],total:0,value:0,none:0,unknown:0,directions:axes.map(([id,name])=>({id,name,support:0,critique:0,mixed:0}))};
  for(const a of data.articles){
   const src=corpus.get(a.url);
   if(!src||src.access!=="open_manual"||src.medium!==a.medium||src.genre!==a.genre||seen.has(a.url)||!Array.isArray(a.annotations)||!a.annotations.length)throw Error("Ugyldig artikkel");
   seen.add(a.url);
   let last=0;
   for(const [i,r] of a.annotations.entries()){
    const ordinal=method==="ideology-paragraph-v1"?r.source_paragraph:r.source_line;
    if(r.id!==i+1||!Number.isInteger(ordinal)||ordinal<=last||!["value","none","unknown"].includes(r.status)||typeof r.note!=="string"||r.note.trim().length<10||!Array.isArray(r.labels)||new Set(r.labels.map(l=>l.axis)).size!==r.labels.length||!r.labels.every(l=>axisIds.has(l.axis)&&["support","critique","mixed"].includes(l.stance))||(r.status==="value"?typeof r.evidence!=="string"||r.evidence.trim().length<8||!r.labels.length:r.labels.length||r.evidence!==undefined))throw Error("Ugyldig ideologikoding");
    last=ordinal;
   }
   if(!selected(a))continue;
   const counts={total:a.annotations.length,value:0,none:0,unknown:0};
   for(const r of a.annotations){counts[r.status]++;for(const l of r.labels)g.directions.find(x=>x.id===l.axis)[l.stance]++;}
   for(const k of ["total","value","none","unknown"])g[k]+=counts[k];
   g.articles.push({title:a.title,medium:a.medium,genre:a.genre,url:a.url,...counts});
  }
  groups.push(g);
 }
 const pool=[...corpus.values()].filter(selected);
 const available=pool.filter(a=>a.access==="open_manual");
 return {registered:pool.length,available:available.length,reviewed:available.filter(a=>seen.has(a.url)).length,groups};
}
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const status=$("ns-im-status");
 if(status)(async()=>{try{
  const load=async path=>{const r=await fetch(path,{credentials:"same-origin"});if(!r.ok)throw Error("Kilden utilgjengelig");return r.json();};
  const [p,q,o,e]=await Promise.all(["medieobservatorium/pilot-2026-12-14.json","medieobservatorium/pilot-supplement-2026-12-14.json","medieobservatorium/ideology-pilot-2026-12-14.json","medieobservatorium/ideology-external-pilot-2026-12-14.json"].map(load));
  const medium=$("ns-im-medium"),genre=$("ns-im-genre");
  const all=summarizeIdeology([p,q],o,e);
  for(const [select,values] of [[medium,[...new Set([...p.articles,...q.articles].map(a=>a.medium))]],[genre,[...new Set([...p.articles,...q.articles].map(a=>a.genre))]]])for(const v of values.sort((a,b)=>a.localeCompare(b,"nb"))){const op=el("option",v);op.value=v;select.append(op);}
  function render(){
   const s=summarizeIdeology([p,q],o,e,{medium:medium.value,genre:genre.value});
   const kpis=$("ns-im-kpis");kpis.replaceChildren();
   for(const [label,n] of [["Registrerte artikler",s.registered],["Tilgjengelig i pilot",s.available],["Ideologisk gjennomgått",s.reviewed]]){const card=el("section");card.append(el("h3",label),el("p",String(n)));kpis.append(card);}
   const rows=$("ns-im-rows"),details=$("ns-im-directions");rows.replaceChildren();details.replaceChildren();
   for(const g of s.groups){
    const tr=el("tr");for(const v of [g.unit,g.articles.length,g.total,g.value,g.none,g.unknown])tr.append(el("td",g.articles.length||typeof v==="string"?v:"–"));rows.append(tr);
    if(!g.articles.length)continue;
    const group=el("section");group.append(el("h3",g.unit+" – registrerte aksekodinger"));
    const ul=el("ul");for(const d of g.directions)if(d.support+d.critique+d.mixed)ul.append(el("li",d.name+": "+d.support+" støtte · "+d.critique+" kritikk · "+d.mixed+" blandet"));group.append(ul);
    const list=el("ul");for(const a of g.articles){const li=el("li"),link=el("a",a.title),url=new URL(a.url);if(url.protocol!=="https:"||url.username||url.password)throw Error("Ugyldig lenke");link.href=url.href;li.append(link,document.createTextNode(" – "+a.value+" av "+a.total+" med kodet verdipremiss; "+a.unknown+" uavklart."));list.append(li);}group.append(list);details.append(group);
   }
   if(!s.reviewed)details.append(el("p","Ingen ideologisk gjennomgåtte artikler i valgt utvalg."));
  }
  medium.addEventListener("change",render);genre.addEventListener("change",render);render();
  status.textContent="Foreløpig manuell enkeltkoding av "+all.reviewed+" av "+all.available+" tilgjengelige pilotartikler. Ingen uavhengig dobbeltkoding.";
 }catch{for(const id of ["ns-im-kpis","ns-im-rows","ns-im-directions"])$(id).replaceChildren();status.textContent="Ideologiregistrene kunne ikke lastes eller valideres. Ingen erstatningstall vises.";}})();
}
