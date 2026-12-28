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
function selectedRevision(){return $("km-archive-revision").value||revision||"";}
function updateRevisions(){
 const select=$("km-archive-revision"),prior=select.value;
 const revisions=[...new Set([revision,...comparison.map(r=>r.revision)].filter(Boolean))];
 select.replaceChildren();
 for(const v of revisions){const option=node("option",(v===revision?"Gjeldende AHA: ":"Historisk AHA: ")+v.slice(0,12));option.value=v;select.append(option);}
 select.value=revisions.includes(prior)?prior:revision||"";
 $("km-archive-count").textContent=comparison.length+" målinger · "+new Set(comparison.map(r=>r.revision)).size+" registerrevisjoner";
 $("km-export-archive").disabled=!comparison.length;
}
function renderStats(){
 const root=$("km-stats");root.replaceChildren();
 const genre=$("km-filter").value;
 if(!genre){root.append(node("p","Velg én sjanger for å se utvalgsstatistikk."));return;}
 const rows=window.Klisjemeter.comparisonStats(comparison,{genre,period:$("km-period").value,revision:selectedRevision()});
 if(!rows.length){root.append(node("p","Ingen sammenlignbare gjennomgåtte artikler i denne økten."));return;}
 const list=node("ul","");
 for(const r of rows){
  const item=node("li","");
  item.append(node("strong",r.period+" · "+r.medium),node("p",r.articles+" artikler · "+r.words+" ord · "+r.confirmed+" bekreftede av "+r.candidates+" kandidater · "+format(r.density)+" per 100 ord"));
  list.append(item);
 }
 root.append(list,node("p","AHA "+selectedRevision().slice(0,12)+" · ordvektet tetthet. Kun dette selvvalgte utvalget; ikke representativt for mediet."));
}
function renderComparison(){
 updateRevisions();renderStats();
 const root=$("km-comparison");root.replaceChildren();
 const rows=window.Klisjemeter.rankArticles(comparison.filter(r=>r.revision===selectedRevision()),$("km-filter").value);
 if(!rows.length){root.append(node("p","Ingen artikler i dette utvalget."));return;}
 const list=node("ol","");
 for(const r of rows){
   const item=node("li",""),a=node("a",r.title);a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";
   const bar=node("progress","");bar.max=Math.max(1,rows[0].confirmedDensity);bar.value=r.confirmedDensity;bar.setAttribute("aria-label",format(r.confirmedDensity)+" bekreftede treff per 100 ord");
   item.append(a,node("p",r.medium+" · "+r.genre+" · "+r.date),node("p","Gjennomgang registrert "+r.reviewedAt.slice(0,10)+" · AHA "+r.revision.slice(0,12)),node("p",format(r.confirmedDensity)+" bekreftede treff per 100 ord · "+r.confirmedCount+" av "+r.candidates+" kandidater · "+r.words+" ord"),bar);
   if(r.sections){for(const [key,label] of [["quotes","Sitater"],["headline","Overskrift"]]){const z=r.sections[key];item.append(node("p",label+": "+z.words+" ord · "+z.count+" bekreftet · "+format(z.density)+" per 100 ord"));}}
   list.append(item);
 }
 root.append(list);
}
$("km-reviewed").addEventListener("change",toggleAdd);
$("km-filter").addEventListener("change",renderComparison);
$("km-period").addEventListener("change",renderStats);
$("km-archive-revision").addEventListener("change",renderComparison);
$("km-reset-comparison").addEventListener("click",()=>{if(comparison.length&&!window.confirm("Tømme hele måleutvalget? Eksporter først hvis du vil beholde det."))return;comparison=[];renderComparison();});
$("km-export-archive").addEventListener("click",()=>{
 const status=$("km-archive-status");
 try{
  const text=window.Klisjemeter.exportMeasurementArchive(comparison);
  const href=URL.createObjectURL(new Blob([text],{type:"application/json"})),a=node("a","");
  a.href=href;a.download="klisjemeter-maalinger.json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),30000);
  status.textContent="Målefil klargjort. Ingen artikkeltekst lagret.";
 }catch(err){status.textContent=err.message;}
});
$("km-import-archive").addEventListener("change",async()=>{
 const input=$("km-import-archive"),file=input.files?.[0],status=$("km-archive-status");if(!file)return;
 input.disabled=true;
 try{
  if(file.size>2000000)throw Error("Målefilen er for stor.");
  const text=await file.text(),next=window.Klisjemeter.importMeasurementArchive(text,comparison);
  const added=next.length-comparison.length;comparison=next;renderComparison();
  status.textContent=added+" målinger lagt til. Importerte tall er ikke kontrollert mot originalteksten på nytt.";
 }catch(err){status.textContent="Import avvist: "+err.message;}
 finally{input.value="";input.disabled=false;}
});
$("km-add").addEventListener("click",()=>{
 if(!result||!result.words||!$("km-reviewed").checked)return;
 const title=$("km-title").value.trim(),medium=$("km-medium").value.trim(),url=window.Klisjemeter.safeHttps($("km-url").value.trim()),genre=$("km-genre").value,date=$("km-date").value;
 if(!title||!medium||!url||!genre||!date){$("km-add-status").textContent="Fyll inn tittel, medium, gyldig HTTPS-adresse, sjanger og publiseringsdato.";return;}
 try{
  const row=window.Klisjemeter.normalizeMeasurement({title,medium,url,genre,date,revision,sections:currentSummary(),method:window.Klisjemeter.archiveMethod,reviewedAt:new Date().toISOString()});
  const key=window.Klisjemeter.measurementKey(row);
  if(comparison.some(r=>window.Klisjemeter.measurementKey(r)===key)&&!window.confirm("Erstatte tidligere måling av samme artikkel og AHA-revisjon?"))return;
  comparison=window.Klisjemeter.mergeMeasurementArchives(comparison.filter(r=>window.Klisjemeter.measurementKey(r)!==key),[row]);
  updateRevisions();$("km-archive-revision").value=revision;
 }catch(err){$("km-add-status").textContent=err.message;return;}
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
 const filter=$("km-era"),family=$("km-family"),root=$("km-timeline"),search=$("km-timeline-search"),provenance=$("km-provenance"),reviewStatus=$("km-review-status");
 const reviewSummary=window.Klisjemeter.timelineReviewSummary(data);
 $("km-review-summary").textContent=(reviewSummary.reviewed+reviewSummary.dispositions)+" av "+reviewSummary.total+" punkter har registrert kontrollutfall · "+reviewSummary.reviewed+" tekstetterkontroller · "+reviewSummary.dispositions+" med særskilt kontrollmerknad"+(reviewSummary.alternatives?" · "+reviewSummary.alternatives+" av merknadene har uavhengig alternativt belegg fra samme år":"")+(reviewSummary.contextual?" · "+reviewSummary.contextual+" av merknadene har kun støttebelegg fra annet år":"")+(reviewSummary.unreviewed?" · "+reviewSummary.unreviewed+" uten kontrollutfall":"")+".";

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
  if(!point.text_review&&point.review_disposition){
   const review=point.review_disposition,details=node("details","");details.className="km-source-evidence km-review-disposition";
   details.append(node("summary","Kontrollmerknad: "+review.status+" · "+review.checked_at),node("p","Opprinnelig kilde ikke godkjent som tekstbelegg."),node("p",review.evidence));
   for(const [raw,label] of [[review.url,"Opprinnelig kildehenvisning"],[review.support_url,"Støttebelegg / alternativ kilde"]]){const safe=window.Klisjemeter.safeHttps(raw);if(safe){const link=node("a",label);link.href=safe;link.target="_blank";link.rel="noopener noreferrer";const line=node("p","");line.append(link);details.append(line);}}
   const alt=review.alternative_review;
   if(alt){details.append(node("h4","Uavhengig alternativt belegg fra samme år"),node("p",alt.location+" · "+alt.date+" · "+alt.type),node("p","Tekstanker: "+alt.anchor),node("p",alt.evidence),node("p","Kontrollert "+alt.checked_at+"; dette bekrefter ikke den opprinnelige kilden."));const safe=window.Klisjemeter.safeHttps(alt.url);if(safe){const link=node("a","Kontrollert alternativt belegg");link.href=safe;link.target="_blank";link.rel="noopener noreferrer";const line=node("p","");line.append(link);details.append(line);}}
   const context=review.context_review;
   if(context){details.append(node("h4","Støttebelegg fra annet år: "+context.year),node("p",context.location+" · "+context.date+" · "+context.type),node("p","Tekstanker: "+context.anchor),node("p",context.evidence),node("p","Kontrollert "+context.checked_at+"; dette bekrefter verken registrert år eller opprinnelig kilde."));const safe=window.Klisjemeter.safeHttps(context.url);if(safe){const link=node("a","Kontrollert støttebelegg");link.href=safe;link.target="_blank";link.rel="noopener noreferrer";const line=node("p","");line.append(link);details.append(line);}}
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
  const result=window.Klisjemeter.paginateTimeline(data,filter.value,family.value,page,search.value,provenance.value,byId,reviewStatus.value),visible=result.items;page=result.index;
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
 filter.addEventListener("change",reset);family.addEventListener("change",reset);provenance.addEventListener("change",reset);reviewStatus.addEventListener("change",reset);search.addEventListener("input",reset);
 $("km-timeline-reset").addEventListener("click",()=>{filter.value="";family.value="";search.value="";provenance.value="";reviewStatus.value="";reset();});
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
function renderExternalSample(data){
 const root=$("km-external-sample");root.replaceChildren();
 if(data.schema_version!==1||!Array.isArray(data.articles)||!data.summary)throw Error("Ugyldig målesnapshot.");
 root.append(node("p",data.selection),node("p",data.method),node("p",data.summary.articles+" artikler · "+data.summary.editorial_words+" journalistord · "+data.summary.quote_words+" sitatord · "+data.summary.editorial_candidates+" kandidater i journalisttekst"));
 for(const a of data.articles){
  const url=window.Klisjemeter.safeHttps(a.url);if(!url)continue;
  const item=node("article",""),link=node("a",a.title);link.href=url;link.target="_blank";link.rel="noopener noreferrer";
  item.className="km-observation";item.append(link,node("p",a.medium+" · "+a.published),node("p","Journalisttekst: "+a.editorial.words+" ord · "+a.editorial.candidate_ids.length+" kandidater"),node("p","Direkte sitater: "+a.quotes.words+" ord · "+a.quotes.candidate_ids.length+" kandidater"),node("p","Overskrift: "+a.headline.words+" ord · "+a.headline.candidate_ids.length+" kandidater"));root.append(item);
 }
 root.append(node("p","AHA "+data.register_revision.slice(0,12)+" · "+data.checked_date+" · null treff betyr ikke klisjéfri tekst. Ingen representativ rangering."));
}
function renderOpinionCampaign(data,sample,review){
 const context=window.Klisjemeter.opinionContextReview(sample,review);
 const measured=new Map(sample.articles.map(a=>[a.url,a]));
 const progress=window.Klisjemeter.opinionCampaignProgress(data,sample),root=$("km-opinion-campaign");root.replaceChildren();
 const balanced=window.Klisjemeter.opinionBalancedProgress(data,sample);
 root.append(node("p","Balansert hovedutvalg: "+balanced.measured+" av "+balanced.target+" kandidatmålt · "+balanced.discovered+" registrert · "+balanced.undiscovered+" kilder gjenstår å registrere"),node("p","Supplerende målinger: "+balanced.supplement.measured+" av "+balanced.supplement.discovered+" registrerte · Totalt "+progress.measured+" målte åpne artikler · "+(progress.discovered-progress.measured)+" åpne artikler i målekø"));
 const meter=node("progress","");meter.max=balanced.target;meter.value=balanced.measured;meter.setAttribute("aria-label","Balansert hovedutvalg");root.append(meter,node("p",data.balanced_design.rule));
 const quota=node("details","");quota.append(node("summary","Dekning per avis og sjanger"));
 const quotaList=node("ul","");for(const g of balanced.groups){quotaList.append(node("li",g.medium+" – "+g.genre+": "+g.measured+"/"+g.target+" målt · "+g.discovered+" åpne kilder · "+g.ready+" tilgjengelige umålte"));}
 quota.append(quotaList);root.append(quota,node("p",data.selection),node("p",data.method));
 root.append(node("p","Kontekstkontroll: "+context.reviewed+" av "+context.total+" registrerte treff gjennomgått · "+context.confirmed+" bekreftet i egen tekst · "+context.excluded+" utelatt"),node("p",review.scope));
 const authors=window.Klisjemeter.opinionAuthorStats(data,sample,review);
 const authorPanel=node("details","");authorPanel.append(node("summary","Kommentatoroversikt ("+authors.length+" navngitte avsendere)"),node("p","Alfabetisk etter medium og navn. Bare signerte kommentarer; ledere holdes utenfor. Summerte ord og treff, ikke gjennomsnitt av artikkelskårer. Små og ujevne utvalg; ingen rangering. Null treff betyr ikke klisjéfri tekst."));
 const authorList=node("ul","");for(const a of authors){const row=node("li","");row.append(node("strong",a.author+" – "+a.medium),node("p",a.measured+" av "+a.registered+" registrerte kommentarer kandidatmålt"+(a.measured?" · "+a.words+" ord · "+a.candidates+" kandidater · "+a.confirmed+" bekreftet · "+a.excluded+" utelatt · "+a.unreviewed+" avventer kontekst":" · ingen måling")));authorList.append(row);}authorPanel.append(authorList);root.append(authorPanel);
 for(const g of progress.groups){
  root.append(node("h4",g.medium+" – "+g.genre),node("p",g.discovered+" åpne kilder · "+g.measured+" kandidatmålt"));
  const list=node("ul","");
  for(const a of data.articles.filter(a=>a.medium===g.medium&&a.genre===g.genre)){
   const item=node("li",""),link=node("a",a.title);link.href=window.Klisjemeter.safeHttps(a.url);link.target="_blank";link.rel="noopener noreferrer";item.append(link,node("p",a.published+" · "+(a.author||"Avisens stemme")+" · "+a.role+" · "+(measured.has(a.url)?"Kandidatmålt":"Ikke målt")));const m=measured.get(a.url);if(m)item.append(node("p",m.editorial.words+" ord i egen tekst · "+m.editorial.candidates.length+" kandidater · "+m.quotes.words+" sitatord"));for(const r of context.byUrl.get(a.url)||[])item.append(node("p",(r.decision==="confirmed_editorial"?"Bekreftet kandidat: ":"Utelatt kandidat: ")+r.reason));
   if(!m){const button=node("button","Klargjør måling");button.type="button";button.addEventListener("click",()=>{
    if(importPending){$("km-queue-status").textContent="Vent til pågående import er avsluttet.";return;}
    if(["km-title","km-text","km-quotes","km-url"].some(id=>$(id).value)&&!window.confirm("Erstatte gjeldende artikkelfelt?"))return;
    const prepared=window.Klisjemeter.opinionMeasurementPreparation(a);
    clear();$("km-title").value=prepared.title;$("km-url").value=prepared.url;$("km-medium").value=prepared.medium;$("km-date").value=prepared.date;$("km-genre").value=prepared.genre;$("km-text").value=prepared.editorial;$("km-quotes").value=prepared.quotes;$("km-import-permission").checked=false;
    $("km-queue-status").textContent=(prepared.requiresAuthorizedText?"Tilgang eller tillatelse må avklares. ":"")+"Metadata klargjort for "+(a.author||"avisens leder")+". Lim inn tekst du har lovlig tilgang til, skill direkte sitater, og gjennomgå før måling. Ingen automatisk innhenting.";
    $("km-text").focus();
   });item.append(button);}
   list.append(item);
  }root.append(list);
 }
 root.append(node("p",sample.method),node("p","Planlagte aviser: "+data.outlets.map(o=>o.name).join(", ")+". Ingen rangering før tilstrekkelige, sammenlignbare målinger."));
}
function renderArticleQueue(raw,continuation,sample){
 const first=window.Klisjemeter.validateArticleQueue(raw),next=window.Klisjemeter.validateQueueContinuation(continuation,first),progress=window.Klisjemeter.sampleProgress(first,next,sample);
 const measured=new Set(sample.articles.map(a=>a.url));
 const data={...first,articles:[...first.articles,...next.articles],selection:first.selection+" "+next.selection},root=$("km-source-queue");
 const progressRoot=$("km-corpus-progress");progressRoot.replaceChildren(node("p",progress.measured+" tidligere nyhetsmålinger (separat pilot)"),node("p",progress.discovered+" oppdaget · "+progress.eligible+" egenredaksjonelle · "+progress.pending+" i kø · "+progress.excluded+" ekskludert"));
 const bar=node("progress","");bar.max=progress.target;bar.value=Math.min(progress.target,progress.measured);bar.setAttribute("aria-label","Tidligere nyhetspilot");
 root.replaceChildren();
 const source=node("a","Original artikkeloversikt");source.href=data.source;source.target="_blank";source.rel="noopener noreferrer";
 const pending=data.articles.filter(r=>r.status==="pending"&&!measured.has(r.url));
 root.append(node("p",data.checked_date+" · "+data.medium+" · "+data.articles.length+" kandidater · "+pending.length+" i målekø · "+progress.excluded+" ekskludert"),node("p",data.selection),source);
 const list=node("ol","");
 for(const r of data.articles){
  const item=node("li",""),link=node("a",r.title);
  link.href=r.url;link.target="_blank";link.rel="noopener noreferrer";
  item.append(link,node("p",r.published+" "+r.published_time+" · "+(measured.has(r.url)?"Kandidatmålt":r.status==="pending"?"Ikke målt":"Utelatt")+" · "+r.reason));
  if(r.status==="pending"&&!measured.has(r.url)){
   const button=node("button","Klargjør måling");button.type="button";
   button.addEventListener("click",()=>{
    if(importPending){$("km-queue-status").textContent="Vent til pågående import er avsluttet.";return;}
    if(["km-title","km-text","km-quotes","km-url"].some(id=>$(id).value)&&!window.confirm("Erstatte gjeldende artikkelfelt?"))return;
    clear();$("km-title").value=r.title;$("km-url").value=r.url;$("km-medium").value=data.medium;$("km-date").value=r.published;$("km-genre").value="Nyhet";$("km-text").value="";$("km-quotes").value="";$("km-import-permission").checked=false;
    $("km-queue-status").textContent="Metadata klargjort. Åpne originalen og kontroller brødtekst og sitater før måling.";
    $("km-text").focus();
   });
   item.append(button);
  }
  list.append(item);
 }
 root.append(list);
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
 $("km-run").disabled=false;renderComparison();
 Promise.all(["klisjemeter/opinion-campaign.json","klisjemeter/opinion-sample-2026-12-13.json","klisjemeter/opinion-context-2026-12-13.json"].map(path=>fetch(path,{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}))).then(([data,sample,review])=>renderOpinionCampaign(data,sample,review)).catch(()=>{$("km-opinion-campaign").textContent="Meningsutvalget kunne ikke lastes.";});
 Promise.all(["klisjemeter/article-queue.json","klisjemeter/article-queue-2026-12-13-b.json","klisjemeter/external-sample-2026-12-13.json"].map(path=>fetch(path,{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}))).then(([first,next,sample])=>renderArticleQueue(first,next,sample)).catch(()=>{$("km-source-queue").textContent="Artikkelutvalget kunne ikke lastes.";$("km-corpus-progress").textContent="Fremdrift kunne ikke beregnes.";});
 fetch("klisjemeter/external-sample-2026-12-13.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderExternalSample).catch(()=>{$("km-external-sample").textContent="Målesnapshotet kunne ikke lastes.";});
 fetch("klisjemeter/timeline.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(initTimeline).catch(()=>{$("km-timeline").textContent="Tidslinjen kunne ikke lastes.";});
 fetch("klisjemeter/external-audit.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(d=>renderPilot(d,"km-external")).catch(()=>{$("km-external").textContent="Målingen kunne ikke lastes.";});
 fetch("klisjemeter/self-audit.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderSelf).catch(()=>{$("km-self").textContent="Egenkontrollen kunne ikke lastes.";});
 fetch("klisjemeter/pilot.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderPilot).catch(()=>{$("km-pilot").textContent="Pilotmålingene kunne ikke lastes.";});
 fetch("klisjemeter/observations.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(renderObservations).catch(()=>{$("km-observations").textContent="Eksemplene kunne ikke lastes.";});
}).catch(()=>{$("km-status").textContent="Registeret kunne ikke lastes. Last siden på nytt for å prøve igjen.";});
})();
