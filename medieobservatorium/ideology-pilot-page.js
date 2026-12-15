"use strict";
async function renderIdeologyPilot(external=false){
 const prefix=external?"im-external":"im-pilot",unit=external?"tekstblokker":"avsnitt";
 const root=document.getElementById(prefix+"-results"),status=document.getElementById(prefix+"-status");if(!root||!status)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 try{
  const r=await fetch(external?"medieobservatorium/ideology-external-pilot-2026-12-14.json":"medieobservatorium/ideology-pilot-2026-12-14.json",{credentials:"same-origin"});if(!r.ok)throw Error("Register utilgjengelig.");
  const d=await r.json();if(d.kind!==(external?"ideologimeter-external-pilot":"ideologimeter-pilot")||d.method!==(external?"ideology-web-block-v1":"ideology-paragraph-v1")||d.status!=="single_review_provisional"||!Array.isArray(d.articles))throw Error("Ugyldig register.");
  const axes=new Map(window.Ideologimeter.axes);
  const prepared=d.articles.map(a=>{
   if(!Array.isArray(a.annotations)||!a.annotations.length||!a.annotations.every((x,i)=>x.id===i+1&&["value","none","unknown"].includes(x.status)&&Array.isArray(x.labels)&&x.labels.every(l=>axes.has(l.axis)&&["support","critique","mixed"].includes(l.stance))))throw Error("Ugyldig avsnittskoding.");
   const total=a.annotations.length,value=a.annotations.filter(x=>x.status==="value").length,unknown=a.annotations.filter(x=>x.status==="unknown").length;
   const url=new URL(a.url);if(url.protocol!=="https:"||url.username||url.password)throw Error("Ugyldig kildelenke.");
   return {a,total,value,unknown,url};
  });
  const frag=document.createDocumentFragment();
  for(const {a,total,value,unknown,url} of prepared){
   const article=el("details"),link=el("a","Originalartikkel");link.href=url.href;link.target="_blank";link.rel="noopener noreferrer";
   article.append(el("summary",a.title+" · "+(unknown?Math.floor(100*value/total)+"–"+Math.ceil(100*(value+unknown)/total)+" % (uavklart)":Math.round(100*value/total)+" %")),el("p",value+" av "+total+" "+unit+" med verdipremiss · "+unknown+" uavklart."),link,el("p",a.scope));
   const counts=new Map();
   for(const row of a.annotations)for(const l of row.labels){const k=l.axis+":"+l.stance;counts.set(k,(counts.get(k)||0)+1);}
   const ul=el("ul"),labels={support:"Støtter",critique:"Kritiserer",mixed:"Blandet"};
   for(const [id,name] of axes)for(const [stance,label] of Object.entries(labels)){const n=counts.get(id+":"+stance);if(n)ul.append(el("li",name+" – "+label+": "+n+" "+unit));}
   article.append(ul);
   const detail=el("details");detail.append(el("summary",external?"Alle tekstblokkvurderinger":"Alle avsnittsvurderinger"));
   for(const row of a.annotations){const item=el("section");item.append(el("h4",external?"Tekstblokk "+row.id+" (linje "+row.source_line+" i tidligere registrert nettuttrekk)":"Avsnitt "+row.id+" (kildeavsnitt "+row.source_paragraph+")"),el("p",row.status==="value"?"Påvist verdipremiss":row.status==="none"?"Ingen påvist verdipremiss":"Uavklart"),el("p",row.note));if(row.evidence)item.append(el("p","Belegg: "+row.evidence));if(row.labels.length)item.append(el("p",row.labels.map(l=>axes.get(l.axis)+" – "+labels[l.stance]).join(" · ")));detail.append(item);}
   article.append(detail);frag.append(article);
  }
  root.replaceChildren(frag);
  status.textContent=prepared.length+" artikler · "+prepared.reduce((s,r)=>s+r.total,0)+" "+unit+". Foreløpig manuell enkeltkoding; ikke AHA-målinger.";
 }catch(e){root.replaceChildren();status.textContent="Pilotregisteret kunne ikke lastes eller valideres. Ingen erstatningstall vises.";}
}
renderIdeologyPilot();
renderIdeologyPilot(true);
