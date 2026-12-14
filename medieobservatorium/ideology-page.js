"use strict";
(function(){
 const {axes,segment,profile}=window.Ideologimeter,$=id=>document.getElementById(id);
 const el=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n;};
 const source=$("im-text"),status=$("im-status"),out=$("im-result"),root=$("im-units"),run=$("im-run");
 let draft=[];
 function invalidate(){out.replaceChildren();status.textContent="Vurdering endret. Beregn på nytt.";}
 source.addEventListener("input",()=>{draft=[];root.replaceChildren();out.replaceChildren();run.disabled=true;status.textContent="Tekst endret. Klargjør avsnittene på nytt."});
 $("im-segment").addEventListener("click",()=>{
  try{
   const units=segment(source.value);if(!units.length)throw Error("Legg inn tekst.");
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
    card.append(directions);root.append(card);
    const sync=()=>{const yes=choice.value==="value";directions.hidden=!yes;evidence.disabled=!yes;note.disabled=choice.value==="unknown";};
    choice.addEventListener("change",()=>{sync();invalidate();});card.addEventListener("input",invalidate);card.addEventListener("change",invalidate);sync();
    draft.push({id:u.id,choice,evidence,note,fields});
   }
   run.disabled=false;status.textContent=units.length+" avsnitt klargjort. Alle er uavklarte inntil vurdert.";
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
