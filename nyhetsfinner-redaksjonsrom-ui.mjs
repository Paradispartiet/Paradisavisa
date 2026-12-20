import {createEditorialSession,importWorkspace} from "./nyhetsfinner-redaksjonsrom.mjs";
const session=createEditorialSession(),$=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
let selected=null,opened=false,revision=0;
const status=text=>$("room-status").textContent=text;
function render(){
 const p=session.snapshot().local;
 $("room-export").disabled=!opened;$("room-list").replaceChildren();$("room-edit").replaceChildren();
 for(const d of p.drafts){
  const b=el("button",d.workingTitle||d.id);b.type="button";b.setAttribute("aria-pressed",String(selected===d.id));
  b.onclick=()=>{selected=d.id;render();};$("room-list").append(b);
 }
 const d=p.drafts.find(x=>x.id===selected);
 if(!d){$("room-edit").append(el("p",opened?"Ingen arbeidsutkast i filen.":"Åpne en utkastspakke fra Nyhetsfinner for å begynne."));return;}
 const section=$("room-edit");
 section.append(el("div",String(d.category||"Arbeidsutkast")+" · "+String(d.format||"artikkel")),el("h2",d.workingTitle||d.id),el("p","Faktasjekk kreves · ikke publisert"));
 const note=d.format==="notis";const fields=note?[["text","Notistekst",true]]:[["title","Overskrift",false],["lead","Ingress",true],["paragraphs","Brødtekst (ett avsnitt per tom linje)",true]];
 for(const [key,name,multiline] of fields){
  const l=el("label",name),input=el(multiline?"textarea":"input","");
  input.id="write-"+key;
  const value=d.writing?.[key];input.value=Array.isArray(value)?value.join("\n\n"):typeof value==="string"?value:"";
  input.oninput=()=>{
   const v=key==="paragraphs"?input.value.split(/\n\s*\n/):input.value;
   try{session.edit(d.id,{[key]:v});status("Arbeidsfilen er endret. Last ned for å bevare arbeidet.");}
   catch(e){const previous=session.snapshot().local.drafts.find(x=>x.id===d.id)?.writing?.[key];input.value=Array.isArray(previous)?previous.join("\n\n"):typeof previous==="string"?previous:"";status("Endringen ble avvist. Forrige tekst er bevart: "+e.message);}
  };l.append(input);section.append(l);
 }
 if(Array.isArray(d.sourceChecklist)&&d.sourceChecklist.length){
  section.append(el("h3","Kildegrunnlag"));
  const list=el("ul","");
  for(const source of d.sourceChecklist){
   try{const url=new URL(source.url);if(url.protocol!=="https:"||url.username||url.password)continue;
    const li=el("li",""),a=el("a",url.hostname);a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";li.append(a);list.append(li);
   }catch{}
  }
  section.append(list);
 }
 if(typeof d.next==="string")section.append(el("p",d.next));
}
$("room-import").addEventListener("change",async()=>{
 const f=$("room-import").files[0];if(!f)return;
 const ticket=++revision;
 try{
  if(f.size>1000000)throw Error("Filen er for stor");
  const p=importWorkspace(JSON.parse(await f.text()));
  if(ticket!==revision)return;
  if(opened&&!window.confirm("Erstatt arbeidsrommet i denne fanen? Last ned gjeldende arbeidsfil først hvis du vil bevare den."))return;
  session.replace(p);opened=true;selected=p.drafts[0]?.id??null;render();status(p.drafts.length+" arbeidsutkast åpnet. Ingen data sendes til serveren.");
 }catch(e){if(ticket===revision)status("Import avvist: "+e.message);}
 finally{if(ticket===revision)$("room-import").value="";}
});
$("room-export").addEventListener("click",()=>{
 if(!opened)return;
 const blob=new Blob([JSON.stringify(session.snapshot().local,null,2)],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=el("a","");a.href=url;a.download="nyhetsfinner-redaksjonsrom.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 status("Arbeidsfilen er klargjort for nedlasting.");
});
render();
