"use strict";
(function(){
 const {groups,evaluate}=window.Medieobservatorium,$=id=>document.getElementById(id);
 const node=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 const meter=$("mo-meter"),criteria=$("mo-criteria"),status=$("mo-status"),result=$("mo-result"),review=$("mo-reviewed"),source=$("mo-text");
 const drafts=new Map(), candidateResult=$("mo-candidates"), candidateStatus=$("mo-scan-status");
 function clearCandidates(){candidateResult.replaceChildren();candidateStatus.textContent="";}
 function group(){return groups.find(g=>g.id===meter.value);}
 function invalidate(){status.textContent="";result.replaceChildren();review.checked=false;}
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
 review.addEventListener("change",()=>{status.textContent="";result.replaceChildren();});
 $("mo-clear").addEventListener("click",()=>{for(const id of ["mo-title","mo-medium","mo-author","mo-url","mo-date","mo-text"])$(id).value="";$("mo-voice").selectedIndex=0;$("mo-genre").selectedIndex=0;drafts.clear();clearCandidates();render();});
 $("mo-scan").addEventListener("click",()=>{
  clearCandidates();
  try{
   if(!source.value.trim())throw Error("Legg inn analysetekst først.");
   const hits=window.MedieKandidater.detect(source.value,groups);
   candidateStatus.textContent=hits.length+" kandidatsignaler. Ikke bekreftede funn; fravær av signal er ikke fravær av fenomen.";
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
  result.replaceChildren();status.textContent="";
  try{
   if(!review.checked)throw Error("Bekreft gjennomgang og tekststemme først.");
   const ratings=group().criteria.map(([id])=>{const v=$("mo-level-"+id).value;return {id,level:v===""?null:Number(v),evidence:$("mo-evidence-"+id).value,note:$("mo-note-"+id).value};});
   const r=evaluate(group(),source.value,ratings);
   status.textContent=r.reviewed+" av "+r.total+" kriterier vurdert. "+r.positive+" positive utslag.";
   result.append(node("h3",group().name),node("p",r.score===null?"Ingen samlet indeks – ufullstendig vurdering.":"Foreløpig rubrikkindeks: "+r.score+"/100."));
   const list=node("ul");
   for(const a of r.rows.filter(a=>a.level>0)){const li=node("li");li.append(node("strong",group().criteria.find(c=>c[0]===a.id)[1]+" – "+a.level+"/3"),node("p",a.evidence),node("p",a.note));list.append(li);}
   result.append(list);
  }catch(e){status.textContent=e.message;}
 });
 render();
})();
