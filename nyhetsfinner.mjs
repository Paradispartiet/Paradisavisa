import {validateRegister,normalizeDecisions,exportDecisions,importDecisions,buildWorkQueue} from "./nyhetsfinner-core.mjs";
import {buildDraftPacket,collectExistingIds} from "./nyhetsfinner-utkast.mjs";
const $=id=>document.getElementById(id);
const key="paradisavisa.nyhetsfinner.selection.v1";
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
let rows=[],register=null,decisions={},persistent=true,loaded=false;
let draftRevision=0,draftBusy=false,draftPacket=null,draftSelection="";
try{const saved=JSON.parse(localStorage.getItem(key)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved))decisions=saved;}catch{persistent=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(decisions));}catch{persistent=false;}}
function decision(id){return ["selected","deferred"].includes(decisions[id])?decisions[id]:"undecided";}
function selectionKey(){return JSON.stringify(rows.filter(r=>decision(r.id)==="selected").map(r=>r.id).sort());}
function resetDrafts(message){
 draftRevision++;draftBusy=false;draftPacket=null;
 $("draft-status").textContent=message;$("draft-result").replaceChildren();$("draft-result").hidden=true;$("draft-export").disabled=true;
}
function syncDrafts(chosen){
 const next=selectionKey();
 if(next!==draftSelection){
  draftSelection=next;
  resetDrafts(chosen.length?"Utvalget er klart for ny kontroll.":"Velg en eller flere saker.");
 }
 $("draft-check").disabled=!loaded||!chosen.length||draftBusy;
}
async function fetchJSON(path){
 const response=await fetch(path,{cache:"no-store"});
 if(!response.ok)throw Error("Kunne ikke laste "+path);
 return response.json();
}
function downloadJSON(packet,filename){
 const blob=new Blob([JSON.stringify(packet,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function showDrafts(packet,queue){
 const titles=new Map(queue.tasks.map(t=>[t.candidate.id,t.candidate.title]));
 const waiting=[...packet.blocked.map(t=>({id:t.id,reason:t.reason})),
  ...packet.changed.map(id=>({id,reason:"kandidat endret – last siden på nytt og vurder saken"})),
  ...packet.missing.map(id=>({id,reason:"kandidat ikke lenger i registeret"}))];
 $("draft-status").textContent=packet.drafts.length+" utkast klargjort · "+waiting.length+" til ny vurdering. Faktasjekk og godkjenning gjenstår.";
 const groups=[["Klare arbeidsutkast",packet.drafts.map(d=>d.workingTitle+" · "+d.format)],["Krever oppfølging",waiting.map(t=>(titles.get(t.id)||t.id)+" – "+t.reason)]];
 const result=$("draft-result");result.replaceChildren();
 for(const [label,items] of groups){
  if(!items.length)continue;
  const section=el("section","","draft-group"),heading=el("h4",label),list=el("ul","");
  for(const item of items)list.append(el("li",item));
  section.append(heading,list);result.append(section);
 }
 result.hidden=!result.childElementCount;
 $("draft-export").disabled=!packet.drafts.length&&!waiting.length;
}
function render(){
 const q=$("search").value.trim().toLocaleLowerCase("nb"),cat=$("category").value,f=$("filter").value;
 const chosen=rows.filter(r=>decision(r.id)==="selected");
 syncDrafts(chosen);
 $("total").textContent=rows.length;$("chosen").textContent=chosen.length;$("pending").textContent=rows.filter(r=>r.verification!=="bekreftet").length;$("export").disabled=!Object.keys(decisions).length;$("work-export").disabled=!chosen.length; $("work-count").textContent=chosen.length+" valgt · "+chosen.filter(r=>r.verification!=="bekreftet").length+" trenger kildeavklaring";
 const visible=rows.filter(r=>(!cat||cat===r.category)&&(!f||f===decision(r.id))&&(!q||[r.title,r.next,r.category].join(" ").toLocaleLowerCase("nb").includes(q)));
 $("items").replaceChildren();$("status").textContent=visible.length+" av "+rows.length+" saker"+(persistent?"":" · Lokal lagring utilgjengelig; eksporter før du lukker siden.");
 for(const r of visible){
  const a=el("article","");a.dataset.candidateId=r.id;a.append(el("div",[r.category,r.format,r.found,r.kind].join(" · "),"meta"),el("h2",r.title),el("p","Kildestatus: "+r.verification+" · "+r.publication),el("p",r.next));
  if(r.eventDate)a.append(el("p","Hendelsesdato: "+r.eventDate));
  if(r.sourceDate)a.append(el("p","Kildedato: "+r.sourceDate));
  if(typeof r.facts==="string"&&r.facts)a.append(el("p","Fakta: "+r.facts));
  if(typeof r.relevance==="string"&&r.relevance)a.append(el("p","Relevans: "+r.relevance));
  if(!r.sources.length)a.append(el("p","Direkte kilde mangler."));
  for(const s of r.sources){try{const u=new URL(s);if(u.protocol!=="https:")continue;const l=el("a",u.hostname+" ↗");l.href=u.href;l.target="_blank";l.rel="noopener noreferrer";a.append(l);}catch{}}
  const actions=el("div","","actions");
  for(const [value,label] of [["selected","Velg til hovedavisa"],["deferred","Avvent"],["undecided","Nullstill valg"]]){const b=el("button",label);b.type="button";b.setAttribute("aria-pressed",String(decision(r.id)===value));b.onclick=()=>{const y=window.scrollY;if(value==="undecided")delete decisions[r.id];else decisions[r.id]=value;save();render();window.scrollTo(0,y);};actions.append(b);}
  a.append(actions);$("items").append(a);
 }
 if(!visible.length)$("items").append(el("p","Ingen saker samsvarer med filteret."));
}
for(const id of ["search","category","filter"])$(id).addEventListener("input",render);
$("export").addEventListener("click",()=>{if(!loaded)return;const packet=exportDecisions(rows,decisions,new Date().toISOString());const blob=new Blob([JSON.stringify(packet,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="nyhetsfinner-utvalg.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("import").addEventListener("change",async()=>{const f=$("import").files[0];if(!loaded||!f)return;try{if(f.size>1000000)throw Error("Filen er for stor");const incoming=importDecisions(rows,JSON.parse(await f.text()));if(!window.confirm("Importer utvalg? Dette erstatter lokale valg for kjente saker."))return;decisions=incoming.decisions;save();render();$("status").textContent+=" · Utvalg importert"+(incoming.ignored?" · "+incoming.ignored+" ukjente/ugyldige valg ignorert":"");}catch(e){$("status").textContent="Import avvist: "+e.message;}finally{$("import").value="";}});

$("work-export").addEventListener("click",()=>{if(!loaded||!register)return;const packet=buildWorkQueue(register,decisions,new Date().toISOString());if(!packet.tasks.length)return;const blob=new Blob([JSON.stringify(packet,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="nyhetsfinner-arbeidsko.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("work-filter").addEventListener("click",()=>{$("search").value="";$("category").value="";$("filter").value="selected";render();});
$("draft-check").addEventListener("click",async()=>{
 if(!loaded||!register||draftBusy)return;
 const queue=buildWorkQueue(register,decisions,new Date().toISOString());
 if(!queue.tasks.length)return;
 resetDrafts("Kontrollerer kandidat-, artikkel- og notisregister …");
 const revision=draftRevision;
 draftBusy=true;$("draft-check").disabled=true;
 try{
  // Static, same-origin GET requests only. No selected IDs or drafts are transmitted.
  const [current,articles,notes]=await Promise.all([
   fetchJSON("redaksjon/nyhetsfinner-kandidater.json"),fetchJSON("utkast/artikler.json"),fetchJSON("notiser.json")
  ]);
  if(revision!==draftRevision)return;
  draftPacket=buildDraftPacket(current,queue,collectExistingIds(articles,notes),new Date().toISOString());
  showDrafts(draftPacket,queue);
 }catch(e){
  if(revision===draftRevision)$("draft-status").textContent="Kontrollen kunne ikke fullføres: "+e.message+". Ingen utkast klargjort.";
 }finally{
  if(revision===draftRevision){draftBusy=false;$("draft-check").disabled=!rows.some(r=>decision(r.id)==="selected");}
 }
});
$("draft-export").addEventListener("click",()=>{
 if(!draftPacket||draftBusy||draftSelection!==selectionKey()||$("draft-export").disabled)return;
 downloadJSON(draftPacket,"nyhetsfinner-private-utkast.json");
});

try{const response=await fetch("redaksjon/nyhetsfinner-kandidater.json",{cache:"no-store"});if(!response.ok)throw Error("Registeret kan ikke lastes");const data=validateRegister(await response.json());register=data;rows=data.candidates.sort((a,b)=>b.found.localeCompare(a.found));decisions=normalizeDecisions(rows,decisions);loaded=true;$("import").disabled=false;for(const c of [...new Set(rows.map(r=>r.category))].sort()){$("category").append(new Option(c,c));}for(const round of data.rounds||[])$("rounds").append(el("p",round.date+" · "+round.note));render();}catch(e){$("status").textContent="Kunne ikke åpne Nyhetsfinner: "+e.message;}
