import {createEditorialSession,importWorkspace,reviewLabels,reviewStatus,safeSourceUrl,manuscript,editorialOverview,priorityLabels,stageLabels,draftPriority,draftTitle,osloDate,draftDeadline,planLabels,dailyPlan} from "./nyhetsfinner-redaksjonsrom.mjs";
const session=createEditorialSession(),$=id=>document.getElementById(id);
const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
let selected=null,opened=false,revision=0,stageFilter="all",planFilter="all";
$("room-plan-date").value=osloDate();
const planDate=()=>draftDeadline({deadline:$("room-plan-date").value})||osloDate();
const status=text=>$("room-status").textContent=text;
const currentDraft=()=>session.snapshot().local.drafts.find(x=>x.id===selected);
function changed(){status("Arbeidsfilen er endret. Last ned for å bevare arbeidet.");refreshReview();renderOverview();}
function refreshReview(){
 const d=currentDraft(),summary=$("review-summary");if(!d||!summary)return;
 const r=reviewStatus(d);
 summary.textContent=(r.ready?"Klarsjekk fullført – redaktørbeslutning gjenstår.":"Klarsjekk ikke fullført.")+" Tekst: "+(r.textReady?"utfylt":"mangler")+". Kilder: "+r.complete+"/"+r.total+" (inkl. dokumentert dato og uavhengighet). Kontroller: "+r.checks+"/"+r.checkTotal+".";
 if(!r.sourcesReady)summary.textContent+=" Minst én selvstendig kilde og unike, fullstendig kontrollerte kilder kreves.";
 for(const key of Object.keys(reviewLabels))$("review-"+key).checked=d.editorialChecks?.[key]===true;
}
function download(text,type,name){
 const url=URL.createObjectURL(new Blob([text],{type})),a=el("a","");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function renderOverview(){
 const p=session.snapshot().local,nav=$("room-list"),stages=$("room-stages");
 $("room-overview").hidden=!opened;
 if(!opened){nav.replaceChildren();stages.replaceChildren();return;}
 const overview=editorialOverview(p,{query:$("room-query").value,stage:stageFilter,priority:$("room-priority-filter").value,plan:planFilter,date:planDate()});
 for(const [key,title] of [["all","Alle utkast"],...Object.entries(stageLabels)]){
  let b=stages.querySelector('[data-stage="'+key+'"]');
  if(!b){
   b=el("button","");b.type="button";b.dataset.stage=key;b.append(el("strong",""),el("span",title));
   b.onclick=()=>{stageFilter=key;renderOverview();};stages.append(b);
  }
  b.setAttribute("aria-pressed",String(key===stageFilter));b.firstChild.textContent=String(key==="all"?overview.total:overview.counts[key]);
 }
 const planButtons=$("room-plan-filters");
 for(const [key,title] of [["all","Alle frister"],...Object.entries(planLabels)]){
  let b=planButtons.querySelector('[data-plan="'+key+'"]');
  if(!b){b=el("button","");b.type="button";b.dataset.plan=key;b.append(el("strong",""),el("span",title));b.onclick=()=>{planFilter=key;renderOverview();};planButtons.append(b);}
  b.setAttribute("aria-pressed",String(key===planFilter));b.firstChild.textContent=String(key==="all"?overview.total:overview.planCounts[key]);
 }
 $("room-queue").textContent="Til redaktørens vurdering ("+overview.queue.length+")";
 $("room-queue").setAttribute("aria-pressed",String(stageFilter==="ready"&&planFilter==="all"));
 $("room-results").textContent=overview.visible.length+" av "+overview.total+" arbeidsutkast";
 const visibleIds=new Set(overview.visible.map(r=>r.id));
 for(const item of [...nav.children])if(!visibleIds.has(item.dataset.draftId))item.remove();
 for(const [i,row] of overview.visible.entries()){
  let b=nav.querySelector('[data-draft-id="'+row.id+'"]');
  if(!b){
   b=el("button","");b.className="room-draft";b.type="button";b.dataset.draftId=row.id;
   b.append(el("strong",""),el("span",""),el("span",""),el("span",""));
   b.onclick=()=>{selected=row.id;render();};
  }
  b.setAttribute("aria-pressed",String(selected===row.id));
  const fields=[row.title,stageLabels[row.stage]+" · "+priorityLabels[row.priority]+" prioritet",[row.category,row.format].filter(Boolean).join(" · "), (row.deadline?(row.bucket==="overdue"?"Frist passert: ":"Frist: ")+row.deadline:"Ingen frist")+" · "+row.nextAction];
  fields.forEach((value,j)=>{if(b.children[j].textContent!==value)b.children[j].textContent=value;});
  if(nav.children[i]!==b)nav.insertBefore(b,nav.children[i]||null);
 }
 if(!overview.visible.length)nav.append(el("p",overview.total?"Ingen saker samsvarer med filtrene.":"Ingen arbeidsutkast."));
 if(selected&&!visibleIds.has(selected))nav.append(el("p","Åpent utkast er utenfor gjeldende filter. Du kan fortsette å redigere det."));
 const title=$("room-current-title"),current=p.drafts.find(d=>d.id===selected);if(title&&current)title.textContent=draftTitle(current);
}
function render(){
 const p=session.snapshot().local;
 $("room-export").disabled=!opened;$("room-edit").replaceChildren();
 renderOverview();
 const d=p.drafts.find(x=>x.id===selected);
 if(!d){$("room-edit").append(el("p",opened?"Ingen arbeidsutkast i filen.":"Åpne en utkastspakke fra Nyhetsfinner for å begynne."));return;}
 const section=$("room-edit");
 const title=el("h2",draftTitle(d));title.id="room-current-title";
 section.append(el("div",String(d.category||"Arbeidsutkast")+" · "+String(d.format||"artikkel")),title,el("p","Faktasjekk kreves · ikke publisert"));
 if(d.researchPlan){
  const rp=d.researchPlan,box=el("section","");box.className="room-source";box.append(el("h3","Importert saksplan"),el("p","Sak: "+rp.caseTitle),el("p","Planlagt bidrag: "+rp.contribution));
  const parents=Array.isArray(rp.parents)?rp.parents:[];
  box.append(el("p","Bygger på: "+(parents.length?parents.join(", "):"selvstendig inngang")));
  box.append(el("p","Fagreferanser (må kontrolleres): "+[...(Array.isArray(rp.fieldIds)?rp.fieldIds:[]),...(Array.isArray(rp.subfieldIds)?rp.subfieldIds:[]),rp.caseTypeId].filter(v=>typeof v==="string").join(" · ")));
  box.append(el("p","Planlagt sjanger: "+rp.genre+" · Forløp: "+rp.rhythm));
  box.append(el("p","Artikkelplanen er ikke en kilde. Kontroller fagreferanser og legg til dokumentert kildegrunnlag før redaksjonell vurdering."));
  section.append(box);
 }
 const priorityLabel=el("label","Prioritet"),priority=el("select","");priority.id="room-priority";
 for(const [key,name] of Object.entries(priorityLabels)){const option=el("option",name);option.value=key;priority.append(option);}
 priority.value=draftPriority(d);priority.onchange=()=>{try{session.prioritize(d.id,priority.value);changed();}catch(e){priority.value=draftPriority(currentDraft());status(e.message);}};priorityLabel.append(priority);section.append(priorityLabel);
 const deadlineLabel=el("label","Arbeidsfrist (valgfri)"),deadline=el("input","");deadline.id="room-deadline";deadline.type="date";deadline.value=draftDeadline(d)||"";
 deadline.onchange=()=>{try{session.deadline(d.id,deadline.value||null);changed();}catch(e){deadline.value=draftDeadline(currentDraft())||"";status(e.message);}};deadlineLabel.append(deadline);section.append(deadlineLabel);
 const note=d.format==="notis";const fields=note?[["text","Notistekst",true]]:[["title","Overskrift",false],["lead","Ingress",true],["paragraphs","Brødtekst (ett avsnitt per tom linje)",true]];
 for(const [key,name,multiline] of fields){
  const l=el("label",name),input=el(multiline?"textarea":"input","");
  input.id="write-"+key;
  const value=d.writing?.[key];input.value=Array.isArray(value)?value.join("\n\n"):typeof value==="string"?value:"";
  input.oninput=()=>{
   const v=key==="paragraphs"?input.value.split(/\n\s*\n/):input.value;
   try{session.edit(d.id,{[key]:v});changed();}
   catch(e){const previous=session.snapshot().local.drafts.find(x=>x.id===d.id)?.writing?.[key];input.value=Array.isArray(previous)?previous.join("\n\n"):typeof previous==="string"?previous:"";status("Endringen ble avvist. Forrige tekst er bevart: "+e.message);}
  };l.append(input);section.append(l);
 }
 section.append(el("h3","Kildekontroll"));
 const sources=Array.isArray(d.sourceChecklist)?d.sourceChecklist:[];
 if(!sources.length)section.append(el("p","Ingen kilder registrert i utkastspakken."));
 for(const [i,source] of sources.entries()){
  const group=el("fieldset","");group.className="room-source";
  group.append(el("legend","Kilde "+(i+1)));
  const url=safeSourceUrl(source?.url);
  if(!url){group.append(el("p","Ugyldig kildeadresse. Hent korrigert utkastspakke."));section.append(group);continue;}
  const a=el("a",url.href);a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";group.append(a);
  const controls={};
  function sync(){
   const current=currentDraft().sourceChecklist[i];
   for(const key of ["title","publisher","date"])controls[key].value=typeof current[key]==="string"?current[key]:"";
   controls.independent.value=current.independent===true?"yes":current.independent===false?"no":"";
   controls.checked.checked=current.checked===true;
  }
  function update(key,value){
   try{session.source(d.id,i,{[key]:value});changed();}
   catch(e){status("Kildekontroll: "+e.message);}
   sync();
  }
  for(const [key,title] of [["title","Kildens tittel"],["publisher","Utgiver"],["date","Publiseringsdato"]]){
   const label=el("label",title),input=el("input","");input.id="source-"+i+"-"+key;if(key==="date")input.type="date";
   input.onchange=()=>update(key,input.value||null);controls[key]=input;label.append(input);group.append(label);
  }
  const label=el("label","Selvstendig kilde (ikke bare gjengivelse av en annen kilde)?"),select=el("select","");
  select.id="source-"+i+"-independent";
  for(const [value,title] of [["","Ikke vurdert"],["yes","Ja"],["no","Nei"]]){const o=el("option",title);o.value=value;select.append(o);}
  select.onchange=()=>update("independent",select.value===""?null:select.value==="yes");controls.independent=select;label.append(select);group.append(label);
  const checkLabel=el("label",""),check=el("input","");check.type="checkbox";check.id="source-"+i+"-checked";checkLabel.className="room-check";
  check.onchange=()=>update("checked",check.checked);controls.checked=check;checkLabel.append(check,el("span","Kilden er lest og opplysningene kontrollert"));group.append(checkLabel);sync();section.append(group);
 }
 section.append(el("h3","Redaksjonell klarsjekk"));
 const review=el("p","");review.id="review-summary";review.setAttribute("aria-live","polite");section.append(review);
 for(const [key,title] of Object.entries(reviewLabels)){
  const label=el("label",""),check=el("input","");check.type="checkbox";check.id="review-"+key;label.className="room-check";
  check.onchange=()=>{try{session.review(d.id,key,check.checked);changed();}catch(e){status(e.message);refreshReview();}};
  label.append(check,el("span",title));section.append(label);
 }
 const exportText=el("button","Last ned manusutkast");exportText.type="button";exportText.id="room-manuscript";
 exportText.onclick=()=>{const current=currentDraft();download(manuscript(current),"text/plain;charset=utf-8",current.id+"-arbeidsutkast.txt");status("Privat manusutkast klargjort for nedlasting. Ikke publisert.");};
 section.append(exportText);refreshReview();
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
  session.replace(p);opened=true;stageFilter="all";planFilter="all";$("room-plan-date").value=osloDate();$("room-query").value="";$("room-priority-filter").value="all";selected=p.drafts[0]?.id??null;render();status(p.drafts.length+" arbeidsutkast åpnet. Ingen data sendes til serveren.");
 }catch(e){if(ticket===revision)status("Import avvist: "+e.message);}
 finally{if(ticket===revision)$("room-import").value="";}
});
$("room-plan-date").addEventListener("change",()=>{$("room-plan-date").value=planDate();renderOverview();});
$("room-queue").addEventListener("click",()=>{stageFilter="ready";planFilter="all";$("room-query").value="";$("room-priority-filter").value="all";renderOverview();});
$("room-plan-export").addEventListener("click",()=>{if(!opened)return;const date=planDate();download(dailyPlan(session.snapshot().local,date),"text/plain;charset=utf-8","nyhetsfinner-dagsplan-"+date+".txt");status("Privat dagsplan klargjort for nedlasting.");});
$("room-query").addEventListener("input",renderOverview);
$("room-priority-filter").addEventListener("change",renderOverview);
$("room-export").addEventListener("click",()=>{
 if(!opened)return;
 download(JSON.stringify(session.snapshot().local,null,2),"application/json","nyhetsfinner-redaksjonsrom.json");
 status("Arbeidsfilen er klargjort for nedlasting.");
});
render();
