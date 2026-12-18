const $=id=>document.getElementById(id);
const key="paradisavisa.nyhetsfinner.selection.v1";
const el=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n;};
let rows=[],decisions={},persistent=true;
try{const saved=JSON.parse(localStorage.getItem(key)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved))decisions=saved;}catch{persistent=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(decisions));}catch{persistent=false;}}
function decision(id){return ["selected","deferred"].includes(decisions[id])?decisions[id]:"undecided";}
function render(){
 const q=$("search").value.trim().toLocaleLowerCase("nb"),cat=$("category").value,f=$("filter").value;
 const chosen=rows.filter(r=>decision(r.id)==="selected");
 $("total").textContent=rows.length;$("chosen").textContent=chosen.length;$("pending").textContent=rows.filter(r=>r.verification!=="bekreftet").length;$("export").disabled=!chosen.length;
 const visible=rows.filter(r=>(!cat||cat===r.category)&&(!f||f===decision(r.id))&&(!q||[r.title,r.next,r.category].join(" ").toLocaleLowerCase("nb").includes(q)));
 $("items").replaceChildren();$("status").textContent=visible.length+" av "+rows.length+" saker"+(persistent?"":" · Lokal lagring utilgjengelig; eksporter før du lukker siden.");
 for(const r of visible){
  const a=el("article","");a.append(el("div",[r.category,r.format,r.found,r.kind].join(" · "),"meta"),el("h2",r.title),el("p","Kildestatus: "+r.verification+" · "+r.publication),el("p",r.next));
  if(!r.sources.length)a.append(el("p","Direkte kilde mangler."));
  for(const s of r.sources){try{const u=new URL(s);if(u.protocol!=="https:")continue;const l=el("a",u.hostname+" ↗");l.href=u.href;l.target="_blank";l.rel="noopener noreferrer";a.append(l);}catch{}}
  const actions=el("div","","actions");
  for(const [value,label] of [["selected","Velg til hovedavisa"],["deferred","Avvent"],["undecided","Nullstill valg"]]){const b=el("button",label);b.type="button";b.setAttribute("aria-pressed",String(decision(r.id)===value));b.onclick=()=>{const y=window.scrollY;if(value==="undecided")delete decisions[r.id];else decisions[r.id]=value;save();render();window.scrollTo(0,y);};actions.append(b);}
  a.append(actions);$("items").append(a);
 }
 if(!visible.length)$("items").append(el("p","Ingen saker samsvarer med filteret."));
}
for(const id of ["search","category","filter"])$(id).addEventListener("input",render);
$("export").addEventListener("click",()=>{const selected=rows.filter(r=>decision(r.id)==="selected").map(r=>({...r,editorialDecision:"valgt til behandling",publication:"ikke publisert"}));if(!selected.length)return;const blob=new Blob([JSON.stringify({schema:"paradisavisa.nyhetsfinner.utvalg.v1",exportedAt:new Date().toISOString(),selected},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="nyhetsfinner-utvalg.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
try{const response=await fetch("redaksjon/nyhetsfinner-kandidater.json",{cache:"no-store"});if(!response.ok)throw Error("Registeret kan ikke lastes");const data=await response.json();if(data.schema!=="paradisavisa.nyhetsfinner.v1"||!Array.isArray(data.candidates)||new Set(data.candidates.map(r=>r.id)).size!==data.candidates.length)throw Error("Ugyldig kandidatregister");rows=data.candidates.sort((a,b)=>b.found.localeCompare(a.found));for(const c of [...new Set(rows.map(r=>r.category))].sort()){$("category").append(new Option(c,c));}for(const round of data.rounds||[])$("rounds").append(el("p",round.date+" · "+round.note));render();}catch(e){$("status").textContent="Kunne ikke åpne Nyhetsfinner: "+e.message;}
