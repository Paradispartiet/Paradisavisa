(function(){
"use strict";
const $=id=>document.getElementById(id);
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
let matcher,byId,revision,result,articleResult,confirmed=new Set(),quoteConfirmed=new Set(),headlineConfirmed=new Set(),comparison=[];
const format=n=>n===null?"—":n.toLocaleString("nb-NO",{maximumFractionDigits:2});
function clear(){result=null;articleResult=null;confirmed.clear();quoteConfirmed.clear();headlineConfirmed.clear();$("km-reviewed").checked=false;$("km-add").disabled=true;$("km-add-status").textContent="";$("km-result").hidden=true;$("km-marked").replaceChildren();$("km-review").replaceChildren();for(const key of ["quotes","headline"]){$("km-"+key+"-marked").replaceChildren();$("km-"+key+"-review").replaceChildren();$("km-"+key+"-count").textContent="";}}
function currentSummary(){return window.Klisjemeter.summarizeArticle(articleResult,{editorial:confirmed,quotes:quoteConfirmed,headline:headlineConfirmed});}
function update(){
 const all=currentSummary(),s=all.editorial;
 $("km-confirmed").textContent=s.count+" bekreftet · "+s.unique+" unike · "+format(s.density)+" per 100 ord";
 for(const key of ["quotes","headline"]){const z=all[key];$("km-"+key+"-count").textContent=z.words+" ord · "+z.candidates+" kandidattreff · "+z.count+" bekreftet · "+format(z.density)+" per 100 ord";}
}
function renderField(input,measured,selected,target,list,prefix){
 let end=0;
 measured.hits.forEach((h,i)=>{
  target.append(document.createTextNode(input.slice(end,h.start)));
  const mark=node("mark",h.text);mark.id=prefix+i;target.append(mark);end=h.end;
  const e=byId.get(h.entry_id), item=node("li",""),label=node("label",""),check=document.createElement("input");
  check.type="checkbox";check.addEventListener("change",()=>{if(check.checked)selected.add(i);else selected.delete(i);mark.classList.toggle("km-confirmed",check.checked);$("km-reviewed").checked=false;toggleAdd();update();});
  label.append(check,document.createTextNode(" Bekreft klisjé i denne konteksten"));
  const link=node("a",h.text);link.href="#"+mark.id;
  item.append(link,node("p",e.expression+" · "+e.id+" · "+e.category+" · "+e.source_count+" registrerte kilder"),node("p",e.critical_analysis||""),label);
  if(h.alternatives.length)item.append(node("p","Overlappende kandidater: "+h.alternatives.map(id=>byId.get(id)?.expression||id).join("; ")));
  const details=node("details","");details.append(node("summary","Kildegrunnlag ("+e.source_count+")"));
  if(!e.sources?.length)details.append(node("p","Ingen registrerte kilder."));
  for(const source of e.sources||[]){
    const p=node("p",""),url=window.Klisjemeter.safeHttps(source.url),link=node(url?"a":"span",source.title||"Kilde");
    if(url){link.href=url;link.target="_blank";link.rel="noopener noreferrer";}
    p.append(link,document.createTextNode(" · "+(source.verification==="verified"?"Kontrollert i AHA":"Må etterkontrolleres")));
    if(source.evidence_note)p.append(node("span"," — "+source.evidence_note));
    details.append(p);
  }
  item.append(details);list.append(item);
 });
 target.append(document.createTextNode(input.slice(end)));
}
function run(){
 if(!matcher)return;
 clear();
 const fields={editorial:$("km-text").value,quotes:$("km-quotes").value,headline:$("km-title").value};
 articleResult=window.Klisjemeter.measureArticle(fields,matcher);result=articleResult.editorial;
 renderField(fields.editorial,result,confirmed,$("km-marked"),$("km-review"),"km-hit-");
 renderField(fields.quotes,articleResult.quotes,quoteConfirmed,$("km-quotes-marked"),$("km-quotes-review"),"km-quote-hit-");
 renderField(fields.headline,articleResult.headline,headlineConfirmed,$("km-headline-marked"),$("km-headline-review"),"km-headline-hit-");
 $("km-count").textContent=result.hits.length+" kandidattreff · "+new Set(result.hits.map(h=>h.entry_id)).size+" unike · "+result.words+" ord · "+format(result.density)+" treff per 100 ord";
 $("km-review-note").textContent=result.hits.length?"Vurder hvert treff i kontekst. Bekreft bare reelle klisjeer.":"Ingen registrerte uttrykk funnet.";
 update();$("km-result").hidden=false;
}
function toggleAdd(){$("km-add").disabled=!(result&&result.words&&$("km-reviewed").checked);}
function renderStats(){
 const root=$("km-stats");root.replaceChildren();
 const genre=$("km-filter").value;
 if(!genre){root.append(node("p","Velg én sjanger for å se utvalgsstatistikk."));return;}
 const rows=window.Klisjemeter.comparisonStats(comparison,{genre,period:$("km-period").value,revision});
 if(!rows.length){root.append(node("p","Ingen sammenlignbare gjennomgåtte artikler i denne økten."));return;}
 const list=node("ul","");
 for(const r of rows){
  const item=node("li","");
  item.append(node("strong",r.period+" · "+r.medium),node("p",r.articles+" artikler · "+r.words+" ord · "+r.confirmed+" bekreftede av "+r.candidates+" kandidater · "+format(r.density)+" per 100 ord"));
  list.append(item);
 }
 root.append(list,node("p","AHA "+revision.slice(0,12)+" · ordvektet tetthet. Kun dette selvvalgte utvalget; ikke representativt for mediet."));
}
function renderComparison(){
 renderStats();
 const root=$("km-comparison");root.replaceChildren();
 const rows=window.Klisjemeter.rankArticles(comparison,$("km-filter").value);
 if(!rows.length){root.append(node("p","Ingen artikler i dette utvalget."));return;}
 const list=node("ol","");
 for(const r of rows){
   const item=node("li",""),a=node("a",r.title);a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";
   const bar=node("progress","");bar.max=Math.max(1,rows[0].confirmedDensity);bar.value=r.confirmedDensity;bar.setAttribute("aria-label",format(r.confirmedDensity)+" bekreftede treff per 100 ord");
   item.append(a,node("p",r.medium+" · "+r.genre+" · "+r.date),node("p",format(r.confirmedDensity)+" bekreftede treff per 100 ord · "+r.confirmedCount+" av "+r.candidates+" kandidater · "+r.words+" ord"),bar);
   if(r.sections){for(const [key,label] of [["quotes","Sitater"],["headline","Overskrift"]]){const z=r.sections[key];item.append(node("p",label+": "+z.words+" ord · "+z.count+" bekreftet · "+format(z.density)+" per 100 ord"));}}
   list.append(item);
 }
 root.append(list);
}
$("km-reviewed").addEventListener("change",toggleAdd);
$("km-filter").addEventListener("change",renderComparison);
$("km-period").addEventListener("change",renderStats);
$("km-reset-comparison").addEventListener("click",()=>{comparison=[];renderComparison();});
$("km-add").addEventListener("click",()=>{
 if(!result||!result.words||!$("km-reviewed").checked)return;
 const title=$("km-title").value.trim(),medium=$("km-medium").value.trim(),url=window.Klisjemeter.safeHttps($("km-url").value.trim()),genre=$("km-genre").value,date=$("km-date").value;
 if(!title||!medium||!url||!genre||!date){$("km-add-status").textContent="Fyll inn tittel, medium, gyldig HTTPS-adresse, sjanger og publiseringsdato.";return;}
 const sections=currentSummary(),s=sections.editorial;
 const canonical=new URL(url);canonical.hash="";
 comparison=comparison.filter(r=>r.url!==canonical.href);
 comparison.push({title,medium,url:canonical.href,genre,date,words:s.words,candidates:s.candidates,confirmedCount:s.count,confirmedDensity:s.density,revision,sections});
 $("km-add-status").textContent="Artikkelen er lagt til i øktens sammenligning.";renderComparison();
});
renderComparison();
function renderPilot(data,target="km-pilot"){
 const root=$(target);root.replaceChildren();root.append(node("p",data.method));
 if(data.revision!==revision)root.append(node("p","Historisk måling med eldre AHA-register. Nåværende register gjenkjenner de seks tidligere oversette formene; artikkelresultatene er ikke målt på nytt."));
 for(const o of data.articles){
  const article=node("article",""),url=window.Klisjemeter.safeHttps(o.url),link=node(url?"a":"span",o.title);
  if(url){link.href=url;link.target="_blank";link.rel="noopener noreferrer";}
  const h=node("h4","");h.append(link);
  article.className="km-observation";
  article.append(h,node("p",o.medium+" · "+(o.published||"Dato ikke bekreftet")),node("p","Journalistens tekst: "+o.editorial_words+" ord · "+o.editorial_candidates.length+" kandidater ("+format(100*o.editorial_candidates.length/o.editorial_words)+" per 100 ord)"),node("p","Direkte sitater: "+o.quote_words+" ord · "+o.quote_candidates.length+" kandidater"));
  for(const hit of [...o.editorial_candidates,...o.quote_candidates]){const p=node("p","");p.append(node("mark",hit.quote),document.createTextNode(" · "+hit.entry_id));article.append(p);}
  if(o.missing_candidates.length)article.append(node("p","Mulige uttrykk som det daværende registeret ikke fanget: "+o.missing_candidates.join("; ")));
  article.append(node("p",o.note));root.append(article);
 }
 root.append(node("p","Kontrollert "+data.checked_at+" · AHA "+data.revision.slice(0,12)));
}
function renderSelf(data){
 const root=$("km-self");root.replaceChildren();
 const total=data.articles.reduce((a,x)=>a+x.words,0),hits=data.articles.reduce((a,x)=>a+x.candidates.length,0),heads=data.articles.reduce((a,x)=>a+x.headline_candidates.length,0);
 root.append(node("p",data.articles.length+" artikler · "+total+" ord i brødtekst · "+hits+" automatiske kandidattreff · "+heads+" i overskrifter"),node("p",data.method),node("p","Null registrerte treff betyr ikke at teksten er klisjéfri."));
 for(const o of data.articles){
  const article=node("article",""),url=window.Klisjemeter.safeHttps(o.url),a=node(url?"a":"span",o.title);
  if(url){a.href=url;a.target="_blank";a.rel="noopener noreferrer";}
  article.className="km-observation";article.append(a,node("p",o.words+" ord · "+o.candidates.length+" treff i brødtekst"));
  for(const hit of o.headline_candidates){const p=node("p","Overskrift: ");p.append(node("mark",hit.quote));article.append(p);}
  root.append(article);
 }
 root.append(node("p","AHA "+data.revision.slice(0,12)+" · kildeversjon "+data.source_revision.slice(0,12)));
}
function initTimeline(data){
 const filter=$("km-era"),family=$("km-family"),root=$("km-timeline"),search=$("km-timeline-search"),provenance=$("km-provenance");
 const families=data.families||[];
 for(const f of families){const opt=node("option",f.label);opt.value=f.id;family.append(opt);}
 let page=0;
 for(const p of data.periods){const opt=node("option",p.label);opt.value=p.id;filter.append(opt);}
 function appendSources(item,point){
  if(point.text_review){
   const review=point.text_review,details=node("details","");details.className="km-source-evidence";
   details.append(node("summary","Tekststed etterkontrollert · "+review.checked_at),node("p",review.location+" · "+review.type),node("p",review.evidence));
   for(const [url,label] of [[review.url,"Kontrollert tekststed"],[review.edition_url,"Digital utgave"]]){const safe=window.Klisjemeter.safeHttps(url);if(safe){const link=node("a",label);link.href=safe;link.target="_blank";link.rel="noopener noreferrer";const line=node("p","");line.append(link);details.append(line);}}
   item.append(details);
  }
  if(point.date_review){
   const review=point.date_review,details=node("details","");details.className="km-source-evidence";
   details.append(node("summary","Dokumentdato etterkontrollert · "+review.checked_at),node("p",review.type+": "+point.date),node("p","Tidligere datering: "+review.previous_date),node("p",review.evidence));
   const url=window.Klisjemeter.safeHttps(review.url);if(url){const link=node("a","Kilde til dokumentdato");link.href=url;link.target="_blank";link.rel="noopener noreferrer";details.append(link);}item.append(details);
  }
  for(const s of point.sources){
   const url=window.Klisjemeter.safeHttps(s.url);if(!url)continue;
   const a=node("a",s.title+(s.provenance==="timeline_research"?" · tidslinjens kildekontroll":s.provenance==="aha_verified"?" · nyere AHA-kilde":" · AHA-kilde"));a.href=url;a.target="_blank";a.rel="noopener noreferrer";
   const line=node("p","");line.append(a);item.append(line);
   if(s.evidence||s.checked_at){const details=node("details","");details.className="km-source-evidence";details.append(node("summary","Kildegrunnlag"+(s.checked_at?" · "+s.checked_at:"")));if(s.evidence)details.append(node("p",s.evidence));if(s.source_revision)details.append(node("p","AHA-kilderevisjon: "+s.source_revision.slice(0,12)));item.append(details);}
  }
 }
 function draw(){
  root.replaceChildren(node("p",data.method));
  const selected=families.find(f=>f.id===family.value);
  $("km-family-description").textContent=selected?selected.description:family.value==="untagged"?"Uttrykk som ennå ikke er tematisk sortert.": "Familiene viser billedområder, ikke sikkert felles opphav.";
  const result=window.Klisjemeter.paginateTimeline(data,filter.value,family.value,page,search.value,provenance.value,byId),visible=result.items;page=result.index;
  $("km-time-prev").disabled=page===0;$("km-time-next").disabled=page>=result.pageCount-1;
  $("km-time-page").textContent="Side "+(page+1)+" av "+result.pageCount;
  root.append(node("p",result.total+" historiske punkter · "+result.unique+" unike uttrykk"+(result.total?" · Viser "+(page*20+1)+"–"+(page*20+visible.length):"")));
  for(const p of data.periods){
   if(filter.value&&filter.value!==p.id)continue;
   const list=node("ol","");list.className="km-timeline-list";
   for(const o of visible.filter(e=>e.period===p.id).sort((a,b)=>a.year-b.year)){
    const item=node("li",""),heading=node("h4",""),entry=byId.get(o.entry_id);
    heading.append(node("mark",o.display));
    item.append(node("p",o.date+" · "+o.kind),heading,node("p",o.note));
    if(entry)item.append(node("p","AHA: "+entry.expression+" ("+entry.id+")"));
    const tags=families.filter(f=>f.entry_ids.includes(o.entry_id)).map(f=>f.label);if(tags.length)item.append(node("p","Temafamilier: "+tags.join(" · ")));
    appendSources(item,o);
    list.append(item);
   }
   if(list.children.length)root.append(node("h3",p.label+" ("+list.children.length+")"),list);
  }
  if(!visible.length)root.append(node("p","Ingen historiske punkter i denne kombinasjonen."));
  root.append(node("p","AHA-register: "+data.revision.slice(0,12)));
 }
 const reset=()=>{page=0;draw();};
 filter.addEventListener("change",reset);family.addEventListener("change",reset);provenance.addEventListener("change",reset);search.addEventListener("input",reset);
 $("km-timeline-reset").addEventListener("click",()=>{filter.value="";family.value="";search.value="";provenance.value="";reset();});
 $("km-time-prev").addEventListener("click",()=>{page--;draw();});
 $("km-time-next").addEventListener("click",()=>{page++;draw();});draw();
 const journeySelect=$("km-journey-select"),journeyRoot=$("km-journeys"),journeySearch=$("km-journey-search");
 const points=new Map(data.entries.map(e=>[e.id,e]));
 let journeys=[];
 function populateJourneys(){
  const previous=journeySelect.value;
  journeys=window.Klisjemeter.filterJourneys(data,journeySearch.value,byId);
  journeySelect.replaceChildren();
  const all=node("option","Alle treff");all.value="";journeySelect.append(all);
  for(const journey of journeys){const opt=node("option",journey.title);opt.value=journey.id;journeySelect.append(opt);}
  journeySelect.value=journeys.some(j=>j.id===previous)?previous:(journeys[0]?.id||"");
  journeySelect.disabled=!journeys.length;
  $("km-journey-count").textContent=journeys.length+" av "+(data.journeys||[]).length+" vandringer";
  drawJourneys();
 }
 function drawJourneys(){
  journeyRoot.replaceChildren();
  if(!journeys.length){journeyRoot.append(node("p","Ingen betydningsvandringer matcher søket."));return;}
  for(const journey of journeys.filter(j=>!journeySelect.value||j.id===journeySelect.value)){
   const article=node("article","");article.className="km-observation";
   article.append(node("h4",journey.title),node("p",journey.description));
   const list=node("ol","");list.className="km-timeline-list";
   for(const step of journey.steps){
    const point=points.get(step.point_id);if(!point)continue;
    const li=node("li",""),heading=node("h5","");
    heading.append(node("mark",point.display));
    li.append(node("p",point.date+" · "+step.role),heading,node("p",point.note));
    appendSources(li,point);
    list.append(li);
   }
   article.append(list);journeyRoot.append(article);
  }
 }
 journeySelect.addEventListener("change",drawJourneys);journeySearch.addEventListener("input",populateJourneys);populateJourneys();
}
function renderObservations(data){
 const root=$("km-observations");root.replaceChildren();
 root.append(node("p",data.selection));
 for(const o of data.observations){
  const e=byId.get(o.entry_id),url=window.Klisjemeter.safeHttps(o.url);
  if(!e||!url)continue;
  const article=node("article",""),heading=node("h4",""),mark=node("mark",o.quote),link=node("a","Les originalkilden");
  heading.append(mark);link.href=url;link.target="_blank";link.rel="noopener noreferrer";
  article.className="km-observation";
  article.append(heading,node("p",o.medium+" · "+(o.published||"Dato ikke bekreftet")+" · "+o.placement),node("p",o.voice),node("p",o.context),node("p",o.analysis),node("p","AHA: "+e.expression+" ("+o.entry_id+")"),link);
  root.append(article);
 }
 root.append(node("p","Kilder kontrollert: "+data.checked_at));
}
let importPending=false;
async function importArticle(){
 if(importPending)return;
 const status=$("km-import-status"),button=$("km-import");
 if(!$("km-import-permission").checked){status.textContent="Bekreft at du har tilgang og rett til å analysere teksten.";return;}
 const ids=["km-url","km-title","km-text","km-quotes","km-medium","km-date","km-genre"];
 const before=ids.map(id=>$(id).value);
 if(before.slice(1,4).some(Boolean)&&!window.confirm("Erstatte eksisterende tittel og tekst med nytt uttrekk?"))return;
 importPending=true;button.disabled=true;status.textContent="Henter åpen HTML-side …";
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const html=await window.Klisjemeter.fetchArticleHtml(before[0].trim(),{signal:controller.signal});
  const data=window.Klisjemeter.extractArticleHtml(html,document);
  if(ids.some((id,i)=>$(id).value!==before[i])||!$("km-import-permission").checked){status.textContent="Feltene eller tillatelsen ble endret. Ingen tekst erstattet.";return;}
  clear();$("km-title").value=data.title;$("km-text").value=data.editorial;$("km-quotes").value=data.quotes;
  $("km-medium").value="";$("km-date").value="";$("km-genre").value="";
  status.textContent="Foreløpig uttrekk: kontroller mot originalen. Fjern ingress, reklame og andre uvedkommende avsnitt; flytt alle direkte sitater til sitatfeltet. Fyll inn medium, dato og sjanger. Ingen måling er startet.";
 }catch(err){status.textContent="Import mislyktes. "+(err.name==="AbortError"?"Tidsgrensen ble nådd.":err.message||"Nettleseren fikk ikke tilgang.")+" Lim inn tilgjengelig tekst manuelt; ingen omgåelse av tilgangskontroll.";}
 finally{clearTimeout(timer);importPending=false;button.disabled=false;}
}
$("km-import").addEventListener("click",importArticle);
$("km-run").addEventListener("click",run);
for(const id of ["km-text","km-quotes","km-title"])$(id).addEventListener("input",clear);
$("km-clear").addEventListener("click",()=>{$("km-text").value="";$("km-quotes").value="";clear();$("km-text").focus();});
fetch("klisjemeter/register.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
 if(!Array.isArray(data.entries)||!data.entries.length||!data.revision)throw Error();
 byId=new Map(data.entries.map(e=>[e.id,e]));matcher=window.AHAKlisjebibliotek.createMatcher(data.entries);revision=data.revision;
 $("km-status").textContent=data.entries.length+" uttrykk · "+data.entries.reduce((n,e)=>n+e.variants.length,0)+" varianter · AHA "+revision.slice(0,12)+" · faglige utkast";
 $("km-run").disabled=false;
 fetch("klisjemeter/timeline.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(initTimeline).catch(()=>{$("km-timeline").textContent="Tidslinjen kunne ikke lastes.";});
 fetch("klisjemeter/external-audit.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>renderPilot(d,"km-external")).catch(()=>{$("km-external").textContent="Målingen kunne ikke lastes.";});
 fetch("klisjemeter/self-audit.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderSelf).catch(()=>{$("km-self").textContent="Egenkontrollen kunne ikke lastes.";});
 fetch("klisjemeter/pilot.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderPilot).catch(()=>{$("km-pilot").textContent="Pilotmålingene kunne ikke lastes.";});
 fetch("klisjemeter/observations.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderObservations).catch(()=>{$("km-observations").textContent="Eksemplene kunne ikke lastes.";});
}).catch(()=>{$("km-status").textContent="Registeret kunne ikke lastes. Last siden på nytt for å prøve igjen.";});
})();
