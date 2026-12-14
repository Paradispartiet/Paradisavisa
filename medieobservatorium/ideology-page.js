"use strict";
(function(){
 const {axes,segment,profile}=window.Ideologimeter,$=id=>document.getElementById(id);
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 const source=$("im-text"),status=$("im-status"),out=$("im-result"),root=$("im-units"),run=$("im-run");
 let draft=[],importEpoch=0;
 const ahaFile=$("im-aha-file"),ahaStatus=$("im-aha-status"),ahaResults=$("im-aha-results");
 function resetImport(enabled=false){
  importEpoch++;ahaFile.value="";ahaFile.disabled=!enabled;
  ahaResults.replaceChildren();for(const r of draft)r.suggestions.replaceChildren();
  ahaStatus.textContent=enabled?"Importer eventuelt AHA-resultatet.":"Klargjør originalavsnittene først.";
 }
 ahaFile.addEventListener("change",async()=>{
  const file=ahaFile.files[0];resetImport(true);if(!file)return;
  const epoch=importEpoch,text=source.value;
  try{
   if(file.size>1000000)throw Error("Filen overstiger 1 MB.");
   const result=await window.IdeologiAHA.importSuggestions(JSON.parse(await file.text()),text,segment);
   if(epoch!==importEpoch||source.value!==text)return;
   function renderSuggestion(s,parent,target){
    const card=el("details");card.append(el("summary",({source_claim:"Kildepåstand",interpretation:"Tolkning",inference:"Mulig slutning",unresolved:"Uavklart slutning"})[s.kind]),el("p",s.text),el("p","Modellens tillitsangivelse: "+s.confidence+" · Ikke godkjent"));
    for(const quote of s.evidence){
     card.append(el("p","Tekstbelegg: "+quote));
     if(target&&quote.length>=8){const btn=el("button","Kopier belegg til egen vurdering");btn.type="button";btn.addEventListener("click",()=>{
      if(target.evidence.value&&target.evidence.value!==quote){ahaStatus.textContent="Et annet belegg er allerede registrert. Rediger feltet manuelt.";return;}
      if(target.choice.value!=="value"){ahaStatus.textContent="Velg først selv om avsnittet har et verdipremiss.";return;}
      target.evidence.value=quote;invalidate();ahaStatus.textContent="Belegg kopiert. Retning og begrunnelse må fortsatt vurderes manuelt.";
     });card.append(btn);}
    }
    if(s.reason)card.append(el("p",s.reason));
    parent.append(card);
   }
   ahaResults.append(el("p",result.source.title+" · "+result.mapped.length+" knyttet til avsnitt · "+result.unmapped.length+" uten entydig avsnitt."));
   for(const s of result.mapped){const target=draft.find(r=>r.id===s.paragraph);if(target)renderSuggestion(s,target.suggestions,target);}
   if(result.unmapped.length){const other=el("details");other.append(el("summary","Flertydige eller avsnittsovergripende forslag"));for(const s of result.unmapped)renderSuggestion(s,other,null);ahaResults.append(other);}
   ahaStatus.textContent="Teksthash og ordrette belegg kontrollert. Ingen vurderinger er automatisk endret.";
  }catch(e){if(epoch===importEpoch)ahaStatus.textContent="Import avvist: "+e.message;}
 });
 function invalidate(){out.replaceChildren();status.textContent="Vurdering endret. Beregn på nytt.";}
 source.addEventListener("input",()=>{resetImport();draft=[];root.replaceChildren();out.replaceChildren();run.disabled=true;status.textContent="Tekst endret. Klargjør avsnittene på nytt."});
 $("im-segment").addEventListener("click",()=>{
  try{
   resetImport();const units=segment(source.value);if(!units.length)throw Error("Legg inn tekst.");
   root.replaceChildren();out.replaceChildren();draft=[];run.disabled=true;
   if(units.length>300)throw Error("Avgrens teksten til maksimalt 300 avsnitt om gangen.");
   for(const u of units){
    const card=el("details"),choice=el("select"),evidence=el("textarea"),note=el("textarea"),directions=el("div");
    card.append(el("summary","Avsnitt "+u.id),el("p",u.text));
    const add=(parent,label,field)=>{const l=el("label",label);l.append(field);parent.append(l);};
    const opt=(v,t)=>{const o=el("option",t);o.value=v;return o;};
    for(const [v,t] of [["unknown","Uavklart"],["none","Ingen påvist verdipremiss"],["value","Påvist verdipremiss"]])choice.append(opt(v,t));
    add(card,"Vurdering ",choice);evidence.rows=2;evidence.maxLength=3000;note.rows=2;note.maxLength=3000;
    add(card,"Ordrett tekstbelegg ",evidence);add(card,"Begrunnelse og kontekst ",note);
    const fields=axes.map(([id,name])=>{
     const select=el("select");
     for(const [v,t] of [["","Ikke registrert"],["support","Støtter"],["critique","Kritiserer"],["mixed","Blandet / ambivalent"]])select.append(opt(v,t));
     add(directions,name+" ",select);return {axis:id,select};
    });
    const suggestions=el("div");card.append(directions, suggestions);root.append(card);
    const sync=()=>{const yes=choice.value==="value";directions.hidden=!yes;evidence.disabled=!yes;note.disabled=choice.value==="unknown";};
    choice.addEventListener("change",()=>{sync();invalidate();});card.addEventListener("input",invalidate);card.addEventListener("change",invalidate);sync();
    draft.push({id:u.id,choice,evidence,note,fields,suggestions});
   }
   run.disabled=false;resetImport(source.value.length<=8000);status.textContent=units.length+" avsnitt klargjort. Alle er uavklarte inntil vurdert.";
  }catch(e){root.replaceChildren();draft=[];run.disabled=true;status.textContent=e.message;}
 });
 run.addEventListener("click",()=>{
  out.replaceChildren();
  try{
   const ratings=draft.map(r=>({id:r.id,status:r.choice.value,note:r.note.value,evidence:r.evidence.value,labels:r.choice.value==="value"?r.fields.filter(f=>f.select.value).map(f=>({axis:f.axis,stance:f.select.value})):[]}));
   const p=profile(source.value,ratings),c=p.counts;
   out.append(el("p",c.reviewed+" av "+c.total+" avsnitt vurdert · "+c.value+" med verdipremiss · "+c.unknown+" uavklart."));
   out.append(el("p",p.density===null?"Mulig mettethet: "+p.range.join("–")+" % (ikke ferdig måling).":"Avsnittsbasert ideologisk mettethet: "+p.density+" %."));
   const table=el("table"),head=el("thead"),tr=el("tr"),body=el("tbody");
   for(const t of ["Akse","Støtter","Kritiserer","Blandet"]){const th=el("th",t);th.scope="col";tr.append(th);}head.append(tr);table.append(head,body);
   for(const d of p.directions){const row=el("tr");for(const v of [d.name,d.support,d.critique,d.mixed])row.append(el("td",v));body.append(row);}
   const wrap=el("div");wrap.style.overflowX="auto";wrap.append(table);out.append(wrap);status.textContent="Foreløpig profil beregnet.";
  }catch(e){status.textContent=e.message;}
 });
})();
