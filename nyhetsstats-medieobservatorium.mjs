const meters=[
  {
    "id": "propaganda",
    "name": "Propagandameteret",
    "criteria": [
      "capital",
      "labor",
      "growth",
      "consumer",
      "individual",
      "collective",
      "anticapital",
      "authority",
      "moral",
      "religious",
      "nation",
      "technology",
      "closure"
    ]
  },
  {
    "id": "tabloid",
    "name": "Tabloidmeteret",
    "criteria": [
      "sensation",
      "clickbait",
      "drama",
      "emotion",
      "conflict",
      "person",
      "intimacy",
      "simplify",
      "headline",
      "context",
      "speculation"
    ]
  },
  {
    "id": "conspiracy",
    "name": "Konspimeteret",
    "criteria": [
      "agenda",
      "coordination",
      "pattern",
      "motive",
      "skepticism",
      "unfalsifiable",
      "generalization",
      "causal",
      "monopoly",
      "scapegoat"
    ]
  }
];
const rubricBlob="22c8602c727fdeed96fddadc867c2397ac1f7ac7";
export function summarizeMedia(pilots,calibration,{medium="",genre=""}={}){
 if(!Array.isArray(pilots)||!pilots.length||calibration?.kind!=="medieobservatorium-calibration"||calibration.schema!==1||calibration.method!=="manual-rubric-v1"||calibration.rubric_blob!==rubricBlob||!Array.isArray(calibration.articles))throw Error("Ukjent metode eller kildeformat");
 const corpus=new Map(),coded=new Map(),ids=meters.flatMap(m=>m.criteria);
 for(const p of pilots){
  if(p?.kind!=="medieobservatorium-pilot"||p.schema!==1||!Array.isArray(p.articles))throw Error("Ugyldig pilot");
  for(const a of p.articles){
   if(!a||typeof a.url!=="string"||!a.url.startsWith("https://")||!a.medium||!a.genre||corpus.has(a.url)||!["open_manual","paywall","permission_pending"].includes(a.access))throw Error("Ugyldig eller gjentatt kilde");
   corpus.set(a.url,a);
  }
 }
 for(const a of calibration.articles){
  const src=corpus.get(a.url);
  if(!src||src.access!=="open_manual"||src.medium!==a.medium||src.genre!==a.genre||coded.has(a.url)||!Array.isArray(a.ratings)||a.ratings.length!==ids.length||!Array.isArray(a.values)||!a.values.every(v=>typeof v==="string"&&v.trim())||!a.ratings.every((r,i)=>r.id===ids[i]&&(r.level===null||Number.isInteger(r.level)&&r.level>=0&&r.level<=3)&&typeof r.note==="string"&&r.note.trim().length>=10&&(r.level===null||r.level===0||typeof r.evidence==="string"&&r.evidence.trim().length>=8)))throw Error("Ugyldig kriteriegjennomgang");
  coded.set(a.url,a);
 }
 const selected=[...corpus.values()].filter(a=>(!medium||a.medium===medium)&&(!genre||a.genre===genre));
 const articles=selected.map(a=>coded.get(a.url)).filter(Boolean);
 const counts={registered:selected.length,open:selected.filter(a=>a.access==="open_manual").length,paywall:selected.filter(a=>a.access==="paywall").length,pending:selected.filter(a=>a.access==="permission_pending").length,coded:articles.length};
 const rows=meters.map(m=>{
  const ratings=articles.flatMap(a=>a.ratings.filter(r=>m.criteria.includes(r.id)));
  return {id:m.id,name:m.name,possible:ratings.length,graded:ratings.filter(r=>r.level!==null).length,unknown:ratings.filter(r=>r.level===null).length,positive:ratings.filter(r=>r.level>0).length};
 });
 return {counts,rows,articles};
}
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const load=async path=>{const r=await fetch(path,{credentials:"same-origin"});if(!r.ok)throw Error("Kilde ikke tilgjengelig");return r.json();};
 async function init(){
  const status=$("ns-mo-status");if(!status)return;
  try{
   const [p,q,c]=await Promise.all(["medieobservatorium/pilot-2026-12-14.json","medieobservatorium/pilot-supplement-2026-12-14.json","medieobservatorium/calibration-2026-12-14.json"].map(load));
   const all=summarizeMedia([p,q],c);
   const medium=$("ns-mo-medium"),genre=$("ns-mo-genre");
   for(const [select,values] of [[medium,[...new Set([...p.articles,...q.articles].map(a=>a.medium))]],[genre,[...new Set([...p.articles,...q.articles].map(a=>a.genre))]]]){
    for(const v of values.sort((a,b)=>a.localeCompare(b,"nb"))){const o=el("option",v);o.value=v;select.append(o);}
   }
   function render(){
    const {counts,rows,articles}=summarizeMedia([p,q],c,{medium:medium.value,genre:genre.value});
    const cards=$("ns-mo-kpis");cards.replaceChildren();
    for(const [label,v] of [["Registrert",counts.registered],["Åpen for pilot",counts.open],["Kriteriegjennomgått",counts.coded],["Betalingsmur",counts.paywall],["Avventer avklaring",counts.pending]]){
     const card=el("section");card.append(el("h3",label),el("p",v.toLocaleString("nb-NO")));cards.append(card);
    }
    const tbody=$("ns-mo-rows");tbody.replaceChildren();
    for(const r of rows){const tr=el("tr");for(const v of [r.name,r.possible,r.graded,r.unknown,r.positive])tr.append(el("td",counts.coded?v:(typeof v==="string"?v:"–")));tbody.append(tr);}
    const list=$("ns-mo-values");list.replaceChildren();
    if(!articles.length){list.append(el("p","Ingen kriteriegjennomgåtte artikler i valgt utvalg."));return;}
    for(const a of articles){
     const details=el("details"),link=el("a","Originalartikkel");const url=new URL(a.url);if(url.protocol!=="https:")continue;
     link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";
     details.append(el("summary",a.medium+" · "+a.title),el("p",a.genre+" · "+a.date),link,el("p","Uttrykte verdier (kvalitativt): "+a.values.join(" · ")));
     list.append(details);
    }
   }
   medium.addEventListener("change",render);genre.addEventListener("change",render);render();
   status.textContent="Foreløpig enkeltkoding · "+c.method+" · "+all.counts.coded+" artikler totalt. Ingen uavhengig dobbeltkoding.";
  }catch(e){status.textContent="Medieobservatoriets data er ikke tilgjengelige eller metodeversjonen er endret. Ingen erstatningstall vises.";}
 }
 init();
}
