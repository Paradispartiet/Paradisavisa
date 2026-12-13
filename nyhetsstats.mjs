// The campaign describes the selection; the snapshot describes measurements, not coverage.
export function summarize(campaign, snapshot, medium="", genre="") {
  if (!Array.isArray(campaign?.articles) || !Array.isArray(snapshot?.articles)) throw new Error("Ugyldig kildeformat");
  const measured=new Map(snapshot.articles.filter(a=>a.status==="candidate_measurement"&&Number.isFinite(a.editorial?.words)&&a.editorial.words>0).map(a=>[a.url,a]));
  const articles=[...new Map(campaign.articles.filter(a=>typeof a.url==="string"&&a.medium&&a.genre).map(a=>[a.url,a])).values()].filter(a=>(!medium||a.medium===medium)&&(!genre||a.genre===genre));
  const groups=new Map();
  const total={registered:0,paywall:0,pending:0,measured:0,words:0};
  for(const a of articles){
    const key=JSON.stringify([a.medium,a.genre]);
    if(!groups.has(key))groups.set(key,{medium:a.medium,genre:a.genre,registered:0,paywall:0,pending:0,measured:0,words:0});
    const m=measured.get(a.url);
    const valid=m&&m.medium===a.medium&&m.genre===a.genre;
    for(const x of [groups.get(key),total]){
      x.registered++;if(a.access==="paywall")x.paywall++;if(a.access==="permission_pending")x.pending++;
      if(valid){x.measured++;x.words+=m.editorial.words;}
    }
  }
  return {total,rows:[...groups.values()].sort((a,b)=>a.medium.localeCompare(b.medium,"nb")||a.genre.localeCompare(b.genre,"nb"))};
}
if(typeof document!=="undefined"){
 const $=id=>document.getElementById(id);
 const el=(tag,content)=>{const n=document.createElement(tag);n.textContent=content;return n;};
 const load=async path=>{const r=await fetch(path);if(!r.ok)throw new Error("Kilden er utilgjengelig");return r.json();};
 async function init(){
  try{
   const [c,s]=await Promise.all([load("klisjemeter/opinion-campaign.json"),load("klisjemeter/opinion-sample-2026-12-13.json")]);
   summarize(c,s);
   for(const m of [...new Set(c.articles.map(a=>a.medium).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"nb"))){const o=el("option",m);o.value=m;$("ns-medium").append(o);}
   function render(){
    const {total,rows}=summarize(c,s,$("ns-medium").value,$("ns-genre").value);
    $("ns-kpis").replaceChildren();
    for(const [label,value] of [["Registrerte artikler",total.registered],["Kandidatmålt i snapshot",total.measured],["Uten kandidatmåling i snapshot",total.registered-total.measured],["Ord i målt journalisttekst",total.words]]){
     const card=el("section","");card.append(el("h3",label),el("p",value.toLocaleString("nb-NO")));$("ns-kpis").append(card);
    }
    $("ns-rows").replaceChildren();
    for(const r of rows){const tr=el("tr","");for(const v of [r.medium,r.genre,r.registered,r.paywall,r.pending,r.measured])tr.append(el("td",v));$("ns-rows").append(tr);}
    if(!rows.length){const tr=el("tr",""),td=el("td","Ingen artikler i valgt utvalg.");td.colSpan=6;tr.append(td);$("ns-rows").append(tr);}
   }
   $("ns-medium").addEventListener("change",render);$("ns-genre").addEventListener("change",render);render();
   $("ns-status").textContent="Kildeutvalg: "+(c.checked_date||"ukjent dato")+" · Målesnapshot: "+(s.checked_date||"ukjent dato")+". Kandidatmåling er ikke kontekstbekreftet klisjétreff.";
   $("ns-method").textContent=[c.selection,s.method].filter(Boolean).join(" ");
  }catch{$("ns-status").textContent="Kunne ikke laste statistikk. Ingen tall vises som erstatning."; }
 }
 init();
}