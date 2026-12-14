"use strict";
(function(){
 const {groups,evaluate}=window.Medieobservatorium,$=id=>document.getElementById(id);
 const node=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 const meter=$("mo-meter"),criteria=$("mo-criteria"),status=$("mo-status"),result=$("mo-result"),review=$("mo-reviewed"),source=$("mo-text");
 let archive=[],lastMeasurement=null;
 const archiveApi=window.MedieArkiv;
 const drafts=new Map(), candidateResult=$("mo-candidates"), candidateStatus=$("mo-scan-status");
 function clearCandidates(){candidateResult.replaceChildren();candidateStatus.textContent="";$("mo-premises").replaceChildren();$("mo-dichotomies").replaceChildren();$("mo-arguments").replaceChildren();}
 function group(){return groups.find(g=>g.id===meter.value);}
 function clearProfile(){lastMeasurement=null;$("mo-save").disabled=true;status.textContent="";result.replaceChildren();}
 function invalidate(){clearProfile();review.checked=false;}
 function render(){
  criteria.replaceChildren();
  for(const [id,name,description] of group().criteria){
   const details=node("details"),summary=node("summary",name),p=node("p",description),row=node("div");
   const level=node("select"),evidence=node("textarea"),note=node("textarea");
   level.id="mo-level-"+id;evidence.id="mo-evidence-"+id;note.id="mo-note-"+id;
   for(const [v,l] of [["","Ikke vurdert"],["0","0 – ingen påvist"],["1","1 – avgrenset"],["2","2 – vesentlig"],["3","3 – dominerende"]]){const o=node("option",l);o.value=v;level.append(o);}
   const prior=drafts.get(group().id+":"+id)||{};
   level.value=prior.level??"";evidence.value=prior.evidence??"";note.value=prior.note??"";
   evidence.rows=2;evidence.maxLength=3000;note.rows=2;note.maxLength=3000;
   for(const [input,label] of [[level,"Nivå"],[evidence,"Ordrett tekstbelegg"],[note,"Begrunnelse og kontekst"]]){
    const lab=node("label",label);lab.htmlFor=input.id;row.append(lab,input);
    input.addEventListener("input",()=>{drafts.set(group().id+":"+id,{level:level.value,evidence:evidence.value,note:note.value});invalidate();});
   }
   details.append(summary,p,row);criteria.append(details);
  }
  invalidate();
 }
 for(const g of groups){const o=node("option",g.name);o.value=g.id;meter.append(o);}
 meter.addEventListener("change",render);
 source.addEventListener("input",()=>{drafts.clear();clearCandidates();render();});
 $("mo-voice").addEventListener("change",()=>{drafts.clear();clearCandidates();render();});
 for(const id of ["mo-title","mo-medium","mo-author","mo-genre","mo-url","mo-date"])$(id).addEventListener("input",invalidate);
 review.addEventListener("change",clearProfile);
 $("mo-clear").addEventListener("click",()=>{for(const id of ["mo-title","mo-medium","mo-author","mo-url","mo-date","mo-text"])$(id).value="";$("mo-voice").selectedIndex=0;$("mo-genre").selectedIndex=0;drafts.clear();clearCandidates();render();});
 function renderArguments(){
  const out=$("mo-arguments"),rows=window.MedieArgumenter.extractArguments(source.value);
  out.replaceChildren(node("p",rows.length+" argumentmarkører – ingen automatisk gyldighetsdom."));
  for(const r of rows){
   const d=node("details");
   d.append(node("summary",r.label+": "+r.marker),node("p","Kontekst: "+r.context),node("p","Tekst før markøren: "+(r.left||"Må avgrenses manuelt")),node("p","Tekst etter markøren: "+(r.right||"Må avgrenses manuelt")),node("p","Kontrollspørsmål: "+r.question),node("p",r.flags.join(" · ")||"Vurder argumentleddenes funksjon i sammenheng."));
   out.append(d);
  }
 }
 function renderDichotomies(){
  const out=$("mo-dichotomies"),rows=window.MedieDikotomier.detectDichotomies(source.value);
  out.replaceChildren(node("p",rows.length+" språklige mønsterkandidater – ingen automatisk vurdering av falske dikotomier."));
  for(const r of rows){
   const d=node("details");
   d.append(node("summary",r.title),node("p","Tekstbelegg: "+r.evidence),node("p","Kontekst: "+r.context),node("p","Mulige ledd: "+(r.poles.join(" / ")||"Må avgrenses manuelt")),node("p","Relasjonstype i atlaset: "+r.type),node("p","Kontrollspørsmål: "+r.question),node("p",r.flags.join(" · ")||"Kontroller tekststemme, sammenheng og alternativer."));
   out.append(d);
  }
 }
 function renderPremises(hits){
  const out=$("mo-premises"),rows=window.MediePremisser.analyzePremises(source.value,hits);
  out.replaceChildren(node("p",rows.length+" mulige premisslesninger – ikke bekreftet."));
  for(const r of rows){
   const d=node("details");d.append(node("summary",r.evidence),node("p","Tekstgrunnlag: "+r.context),node("p","Mulig premiss: "+r.hypothesis),node("p","Alternativ lesning: "+r.alternative),node("p","Kontrollspørsmål: "+r.question),node("p","Kontekstforbehold: "+(r.flags.join(" · ")||"Kontekst må kontrolleres.")),node("p","Skribentens faktiske motiv: ukjent."));out.append(d);
  }
 }
 $("mo-scan").addEventListener("click",()=>{
  clearCandidates();
  try{
   if(!source.value.trim())throw Error("Legg inn analysetekst først.");
   const hits=window.MedieKandidater.detect(source.value,groups);
   candidateStatus.textContent=hits.length+" kandidatsignaler. Ikke bekreftede funn; fravær av signal er ikke fravær av fenomen.";
   renderPremises(hits);
   renderDichotomies();
   renderArguments();
   for(const g of groups){
    const details=node("details"),found=hits.filter(h=>h.meter===g.id);
    details.append(node("summary",g.name+" – "+found.length+" kandidater"));
    const list=node("ol");
    for(const h of found){
     const li=node("li"),button=node("button","Bruk signal som foreløpig tekstbelegg");
     button.type="button";
     li.append(node("strong",g.criteria.find(c=>c[0]===h.id)[1]+": "+h.match),node("p",h.context),node("p",h.flags.length?h.flags.join(" · "):"Kontekst og kildebelegg må vurderes."),button);
     button.addEventListener("click",()=>{
      meter.value=g.id;render();
      const field=$("mo-evidence-"+h.id);
      if(field.value&&field.value!==h.context){
       candidateStatus.textContent="Eksisterende tekstbelegg beholdt. Tøm feltet manuelt før du velger et annet.";field.closest("details").open=true;field.focus();return;
      }
      // Context is a contiguous substring, but the human chooses the final evidence.
      field.value=h.context;field.dispatchEvent(new Event("input",{bubbles:true}));
      field.closest("details").open=true;field.focus();
     });
     list.append(li);
    }
    details.append(list);candidateResult.append(details);
   }
  }catch(e){candidateStatus.textContent=e.message;}
 });
 $("mo-run").addEventListener("click",()=>{
  clearProfile();
  try{
   if(!review.checked)throw Error("Bekreft gjennomgang og tekststemme først.");
   const ratings=group().criteria.map(([id])=>{const v=$("mo-level-"+id).value;return {id,level:v===""?null:Number(v),evidence:$("mo-evidence-"+id).value,note:$("mo-note-"+id).value};});
   const r=evaluate(group(),source.value,ratings);
   status.textContent=r.reviewed+" av "+r.total+" kriterier vurdert. "+r.positive+" positive utslag.";
   result.append(node("h3",group().name),node("p",r.score===null?"Ingen samlet indeks – ufullstendig vurdering.":"Foreløpig rubrikkindeks: "+r.score+"/100."));
   const list=node("ul");
   for(const a of r.rows.filter(a=>a.level>0)){const li=node("li");li.append(node("strong",group().criteria.find(c=>c[0]===a.id)[1]+" – "+a.level+"/3"),node("p",a.evidence),node("p",a.note));list.append(li);}
   result.append(list);
   lastMeasurement=r;$("mo-save").disabled=r.score===null;
  }catch(e){status.textContent=e.message;}
 });
 function meta(){return Object.fromEntries(["title","medium","author","url","date","genre","voice"].map(id=>[id,$("mo-"+id).value]));}
 function refreshArchive(){
  $("mo-archive-count").textContent=archive.length+" målinger";
  $("mo-export").disabled=!archive.length;
  $("mo-stats").replaceChildren();
  const list=$("mo-archive-list");list.replaceChildren();
  for(const r of archive){
   const p=node("p"),link=node("a",r.title);link.href=r.url;link.target="_blank";link.rel="noopener noreferrer";
   p.append(link,document.createTextNode(" · "+r.medium+" · "+r.author+" · "+r.date+" · "+r.voice+" · "+groups.find(g=>g.id===r.meter).name+" "+r.score+"/100"));list.append(p);
  }
 }
 $("mo-save").addEventListener("click",()=>{
  try{
   if(!lastMeasurement)throw Error("Beregn profil først.");
   const row=archiveApi.fromMeasurement(meta(),lastMeasurement);
   archive=archiveApi.merge(archive,[row]);refreshArchive();
   $("mo-archive-status").textContent="Profil registrert i økten.";
  }catch(e){$("mo-archive-status").textContent=e.message;}
 });
 $("mo-export").addEventListener("click",()=>{
  try{
   const href=URL.createObjectURL(new Blob([archiveApi.exportArchive(archive)],{type:"application/json"})),link=node("a");
   link.href=href;link.download="medieobservatorium.json";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),1000);
   $("mo-archive-status").textContent="Målefil klargjort.";
  }catch(e){$("mo-archive-status").textContent=e.message;}
 });
 $("mo-import").addEventListener("change",async()=>{
  const input=$("mo-import"),file=input.files[0];if(!file)return;
  try{
   if(file.size>10000000)throw Error("For stor målefil.");
   archive=archiveApi.importArchive(await file.text(),archive);refreshArchive();
   $("mo-archive-status").textContent="Målefil importert. Målingene er ikke uavhengig etterkontrollert.";
  }catch(e){$("mo-archive-status").textContent=e.message;}finally{input.value="";}
 });
 $("mo-compare").addEventListener("click",()=>{
  const out=$("mo-stats");out.replaceChildren();
  const month=$("mo-month").value;if(!month){out.textContent="Velg måned først.";return;}
  const filter={meter:meter.value,genre:$("mo-genre").value,voice:$("mo-voice").value,month};
  const rows=archiveApi.summarize(archive,filter);
  out.append(node("p",group().name+" · "+filter.genre+" · "+filter.voice+" · "+month));
  if(!rows.length){out.append(node("p","Ingen målinger i utvalget."));return;}
  const list=node("ul");for(const r of rows)list.append(node("li",r.medium+": "+r.mean+"/100 · "+r.n+" artikler"));out.append(list);
 });
 for(const id of ["mo-month","mo-meter","mo-genre","mo-voice"])$(id).addEventListener("change",()=>$("mo-stats").replaceChildren());
 async function loadPilot(id="mo-pilot",path="medieobservatorium/pilot-2026-12-14.json"){
  const out=$(id);
  try{
   const res=await fetch(path,{credentials:"same-origin"});
   if(!res.ok)throw Error("Kildeutvalget er utilgjengelig.");
   const d=await res.json();
   if(d.kind!=="medieobservatorium-pilot"||!Array.isArray(d.articles)||!Array.isArray(d.reviews))throw Error("Ugyldig kildeutvalg.");
   const counts={open_manual:0,paywall:0,permission_pending:0};
   for(const a of d.articles)if(Object.hasOwn(counts,a.access))counts[a.access]++;
   out.replaceChildren(node("p",d.articles.length+" registrerte artikler · "+counts.open_manual+" åpne for manuell pilot · "+counts.paywall+" betalingsmur · "+counts.permission_pending+" avventer avklaring · "+d.reviews.length+" kvalitative lesninger · 0 komplette profiler."));
   for(const r of d.reviews){
    const a=d.articles.find(a=>a.url===r.url);if(!a)continue;
    const card=node("details"),summary=node("summary",a.medium+" – "+a.title),link=node("a","Originalartikkel");
    const url=new URL(a.url);if(url.protocol!=="https:")continue;link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";
    card.append(summary,node("p",a.published+" · "+a.genre+" · "+a.role+" · "+r.scope),link);
    for(const f of r.findings)card.append(node("h4",f.type),node("p","Tekstbelegg: "+f.evidence),node("p",f.interpretation),node("p","Alternativ lesning: "+f.alternative),node("p","Kontrollspørsmål: "+f.question));
    out.append(card);
   }
  }catch(e){out.textContent="Pilotutvalget kunne ikke lastes.";}
 }
 async function loadCalibration(){
  const out=$("mo-calibration");
  try{
   const res=await fetch("medieobservatorium/calibration-2026-12-14.json",{credentials:"same-origin"});
   if(!res.ok)throw Error("Kalibreringen er utilgjengelig.");
   const d=await res.json();
   if(d.kind!=="medieobservatorium-calibration"||!Array.isArray(d.articles))throw Error("Ugyldig kalibrering.");
   const rows=d.articles.flatMap(a=>a.ratings);
   out.replaceChildren(node("p",d.articles.length+" artikler · "+rows.length+" kriterieposisjoner · "+rows.filter(r=>r.level!==null).length+" foreløpig gradert · "+rows.filter(r=>r.level===null).length+" uavklart."));
   for(const a of d.articles){
    const card=node("details"),link=node("a","Originalartikkel"),url=new URL(a.url);
    if(url.protocol!=="https:")continue;
    link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";
    card.append(node("summary",a.medium+" – "+a.title),node("p",a.genre+" · "+a.date+" · "+a.author),node("p",a.scope),node("p",a.genre_basis||"Sjanger fra pilotregisteret."),link,node("p","Uttrykte verdier: "+a.values.join(" · ")));
    for(const g of groups){
     const details=node("details"),list=node("ul"),ids=new Set(g.criteria.map(c=>c[0])),ratings=a.ratings.filter(r=>ids.has(r.id));
     details.append(node("summary",g.name+" · "+ratings.filter(r=>r.level!==null).length+"/"+g.criteria.length+" gradert"));
     for(const r of ratings){
      const li=node("li");li.append(node("strong",g.criteria.find(c=>c[0]===r.id)[1]+": "+(r.level===null?"Uavklart":r.level+"/3")),node("p",r.note));
      if(r.evidence)li.append(node("p","Tekstbelegg ("+(r.evidence_scope==="headline"?"overskrift":"brødtekst")+"): "+r.evidence));
      list.append(li);
     }
     details.append(list);card.append(details);
    }
    out.append(card);
   }
  }catch(e){out.textContent="Kalibreringsdata kunne ikke lastes.";}
 }
 loadCalibration();
 loadPilot();
 loadPilot("mo-supplement","medieobservatorium/pilot-supplement-2026-12-14.json");
 refreshArchive();
 render();
})();
