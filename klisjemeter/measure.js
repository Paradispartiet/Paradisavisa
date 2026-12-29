// Measurement adapter for the versioned AHA matcher. Candidates are not confirmed clichés.
(function(root){
"use strict";
function measure(text,matcher){
  text=String(text??"");
  const words=Array.from(text.matchAll(/[\p{L}\p{N}\p{M}]+/gu)).length;
  const hits=matcher(text).sort((a,b)=> (b.end-b.start)-(a.end-a.start)||a.start-b.start||a.entry_id.localeCompare(b.entry_id));
  const selected=[];
  for(const hit of hits){
    if(!selected.some(x=>hit.start<x.end&&hit.end>x.start)) selected.push({...hit,alternatives:hits.filter(x=>x.start<hit.end&&x.end>hit.start&&x.entry_id!==hit.entry_id).map(x=>x.entry_id).filter((v,i,a)=>a.indexOf(v)===i)});
  }
  selected.sort((a,b)=>a.start-b.start);
  return {words,hits:selected,density:words?100*selected.length/words:null};
}
function summarize(result,confirmed){
  const hits=result.hits.filter((_,i)=>confirmed.has(i));
  return {count:hits.length,unique:new Set(hits.map(h=>h.entry_id)).size,density:result.words?100*hits.length/result.words:null};
}
function rankArticles(rows,genre=""){
 return rows.filter(r=>(!genre||r.genre===genre)&&r.words>0&&Number.isFinite(r.confirmedDensity)).slice().sort((a,b)=>b.confirmedDensity-a.confirmedDensity||b.confirmedCount-a.confirmedCount||a.title.localeCompare(b.title,"nb"));
}
function safeHttps(value){
 try{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
function searchTerms(query=""){
 return String(query).normalize("NFC").toLocaleLowerCase("nb").trim().split(/\s+/u).filter(Boolean);
}
function matchesTerms(parts,terms){
 const haystack=parts.filter(v=>v!=null).join(" ").normalize("NFC").toLocaleLowerCase("nb");
 return terms.every(term=>haystack.includes(term));
}
function pointSearchParts(e,register){
 const entry=register?.get(e.entry_id);
 return [e.display,e.entry_id,e.date,e.year,e.kind,e.note,e.review_disposition?.status,e.review_disposition?.evidence,e.review_disposition?.alternative_review?.location,e.review_disposition?.alternative_review?.anchor,e.review_disposition?.alternative_review?.evidence,e.review_disposition?.context_review?.location,e.review_disposition?.context_review?.year,e.review_disposition?.context_review?.anchor,e.review_disposition?.context_review?.evidence,e.text_review?.location,entry?.expression,...(entry?.variants||[]),...e.sources.flatMap(s=>[s.title,s.evidence])];
}
function filterJourneys(data,query="",register){
 const terms=searchTerms(query),points=new Map(data.entries.map(e=>[e.id,e]));
 return (data.journeys||[]).filter(j=>matchesTerms([j.title,j.description,...j.steps.flatMap(s=>{const e=points.get(s.point_id);return [s.role,...(e?pointSearchParts(e,register):[])];})],terms)).slice().sort((a,b)=>a.title.localeCompare(b.title,"nb"));
}
function timelineReviewSummary(data){
 const entries=data.entries||[],reviewed=entries.filter(e=>e.text_review).length,dispositions=entries.filter(e=>!e.text_review&&e.review_disposition).length;
 const alternatives=entries.filter(e=>!e.text_review&&e.review_disposition?.alternative_review).length;
 const contextual=entries.filter(e=>!e.text_review&&!e.review_disposition?.alternative_review&&e.review_disposition?.context_review).length;
 return {total:entries.length,reviewed,dispositions,unreviewed:entries.length-reviewed-dispositions,alternatives,contextual};
}
function matchesTimelineReview(e,status){
 if(!status)return true;
 if(status==="reviewed")return Boolean(e.text_review);
 if(status==="disposition")return !e.text_review&&Boolean(e.review_disposition);
 if(status==="alternative-reviewed")return !e.text_review&&Boolean(e.review_disposition?.alternative_review);
 if(status==="context-reviewed")return !e.text_review&&!e.review_disposition?.alternative_review&&Boolean(e.review_disposition?.context_review);
 if(status==="unreviewed")return !e.text_review&&!e.review_disposition;
 return !e.text_review&&e.review_disposition?.status===status;
}
function paginateTimeline(data,era="",family="",page=0,query="",provenance="",register,reviewStatus=""){
 const families=data.families||[],selected=families.find(f=>f.id===family),tagged=new Set(families.flatMap(f=>f.entry_ids));
 const terms=searchTerms(query);
 const visible=data.entries.filter(e=>(!era||e.period===era)&&(!family||(family==="untagged"?!tagged.has(e.entry_id):selected?.entry_ids.includes(e.entry_id)))&&(!provenance||(provenance==="research"?e.sources.some(s=>s.provenance==="timeline_research"):provenance==="aha"?!e.sources.some(s=>s.provenance==="timeline_research"):false))&&matchesTimelineReview(e,reviewStatus)&&matchesTerms(pointSearchParts(e,register),terms));
 const pageSize=20,pageCount=Math.max(1,Math.ceil(visible.length/pageSize)),index=Math.min(pageCount-1,Math.max(0,Number.isInteger(page)?page:0));
 return {total:visible.length,unique:new Set(visible.map(e=>e.entry_id)).size,index,pageCount,items:visible.slice(index*pageSize,(index+1)*pageSize)};
}
// Descriptive sample statistics: never a population estimate or automatic media ranking.
function comparisonStats(rows,{genre="",period="month",revision=""}={}){
 if(!["day","week","month"].includes(period))throw new Error("Ugyldig tidsinndeling");
 if(!genre||!revision)return [];
 const groups=new Map(),seen=new Set();
 for(const r of rows){
  if(r.genre!==genre||r.revision!==revision)continue;
  const url=safeHttps(r.url),date=typeof r.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)?new Date(r.date+"T00:00:00Z"):null;
  if(!url||!date||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==r.date||typeof r.medium!=="string"||!r.medium.trim()||!Number.isSafeInteger(r.words)||r.words<=0||!Number.isSafeInteger(r.candidates)||!Number.isSafeInteger(r.confirmedCount)||r.confirmedCount<0||r.candidates<r.confirmedCount||r.candidates>r.words)continue;
  const canonical=new URL(url);canonical.hash="";
  if(seen.has(canonical.href))continue;seen.add(canonical.href);
  let start=r.date;
  if(period==="week"){date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);start=date.toISOString().slice(0,10);}
  if(period==="month")start=r.date.slice(0,7);
  const medium=r.medium.trim(),key=JSON.stringify([start,medium]);
  const g=groups.get(key)||{period:start,medium,genre,revision,articles:0,words:0,candidates:0,confirmed:0};
  g.articles++;g.words+=r.words;g.candidates+=r.candidates;g.confirmed+=r.confirmedCount;groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,density:100*g.confirmed/g.words})).sort((a,b)=>b.period.localeCompare(a.period)||a.medium.localeCompare(b.medium,"nb"));
}
// Separate explicitly attributed fields; blank lines separate noncontiguous excerpts.
function measureSegments(text,matcher){
 text=String(text??"");
 let words=0,hits=[],start=0;
 function append(end){const part=measure(text.slice(start,end),matcher);words+=part.words;hits.push(...part.hits.map(h=>({...h,start:h.start+start,end:h.end+start})));}
 for(const gap of text.matchAll(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g)){append(gap.index);start=gap.index+gap[0].length;}
 append(text.length);
 return {words,hits,density:words?100*hits.length/words:null};
}
function measureArticle(fields,matcher){
 return Object.fromEntries(["editorial","quotes","headline"].map(key=>[key,measureSegments(fields[key],matcher)]));
}
function summarizeArticle(article,confirmed={}){
 return Object.fromEntries(["editorial","quotes","headline"].map(key=>[key,{words:article[key].words,candidates:article[key].hits.length,...summarize(article[key],confirmed[key]||new Set())}]));
}
// Direct public HTML import only. No credentials, proxy, redirects or hidden JSON.
async function fetchArticleHtml(input,{fetcher=globalThis.fetch,signal,maxBytes=2000000}={}){
 const url=safeHttps(input);if(!url)throw Error("Bruk en gyldig HTTPS-adresse.");
 const parsed=new URL(url);parsed.hash="";
 const response=await fetcher(parsed.href,{method:"GET",mode:"cors",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",signal});
 if(!response.ok||response.redirected)throw Error("Artikkelen er ikke direkte tilgjengelig.");
 if(!/^text\/html(?:\s*;|$)/i.test(response.headers.get("content-type")||""))throw Error("Adressen returnerer ikke HTML.");
 if(Number(response.headers.get("content-length"))>maxBytes||!response.body)throw Error("HTML-siden kan ikke hentes innenfor størrelsesgrensen.");
 const reader=response.body.getReader(),decoder=new TextDecoder("utf-8",{fatal:true});
 let bytes=0,html="";
 try{
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>maxBytes)throw Error("HTML-siden er for stor.");html+=decoder.decode(value,{stream:true});}
  html+=decoder.decode();
 }finally{try{await reader.cancel();}catch{}reader.releaseLock();}
 return html;
}
function extractArticleHtml(html,doc=globalThis.document){
 // A detached template is inert: never attach imported elements or attributes to the page.
 const template=doc.createElement("template");template.innerHTML=html;
 const root=template.content;
 const blocked='[data-paywall="true"],[data-paywall="locked"],[data-access="restricted"],.paywall-locked,.article-paywall,.paywall-overlay,[itemprop="isAccessibleForFree"][content="false"],meta[name="robots"][content*="nosnippet" i]';
 if(root.querySelector(blocked))throw Error("Siden signaliserer tilgangs- eller utdragsbegrensning.");
 const articles=[...root.querySelectorAll("article")].filter(e=>!e.parentElement?.closest("article"));
 if(articles.length!==1)throw Error("Kunne ikke identifisere én entydig artikkel.");
 const article=articles[0];
 if(article.closest('[hidden],[aria-hidden="true"],[inert]'))throw Error("Artikkelen er skjult.");
 const title=(article.querySelector("h1")?.textContent||"").trim();
 if(!title||title.length>240)throw Error("Fant ingen entydig artikkeltittel.");
 const excluded='script,style,template,noscript,nav,aside,footer,figure,figcaption,form,button,svg,iframe,[hidden],[aria-hidden="true"],[inert],[style*="display:none" i],[style*="display: none" i],[style*="visibility:hidden" i],[style*="visibility: hidden" i],.advertisement,.related,.av-kilder-samlet';
 for(const el of article.querySelectorAll(excluded))el.remove();
 const editorial=[],quotes=[];
 for(const el of article.querySelectorAll("p,blockquote")){
  if(el.closest("header")||el.parentElement?.closest("blockquote"))continue;
  const text=el.textContent.replace(/\s+/gu," ").trim();
  if(!text)continue;
  (el.tagName==="BLOCKQUOTE"?quotes:editorial).push(text);
 }
 const result={title,editorial:editorial.join("\n\n"),quotes:quotes.join("\n\n")};
 if(result.editorial.length<100)throw Error("For lite identifiserbar brødtekst; bruk manuell innliming.");
 if(result.editorial.length>50000||result.quotes.length>50000)throw Error("Uttrekket er for stort til måleverktøyet.");
 return result;
}
// A portable archive contains only metadata and review counts, never article bodies.
const archiveMethod="stemmeskille-v9";
function normalizeMeasurement(r){
 const fail=()=>{throw Error("Ugyldig måleoppføring.");};
 if(!r||typeof r!=="object"||Array.isArray(r))fail();
 const clean=(v,max)=>typeof v==="string"&&v.trim()&&v.trim().length<=max?v.trim():fail();
 const title=clean(r.title,240),medium=clean(r.medium,120),url=safeHttps(clean(r.url,2000));
 if(!url)fail();const u=new URL(url);u.hash="";
 if(!["Nyhet","Kommentar","Leder","Kronikk","Intervju","Annet"].includes(r.genre))fail();
 if(typeof r.date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(r.date))fail();
 const date=new Date(r.date+"T00:00:00Z");
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==r.date)fail();
 if(typeof r.revision!=="string"||! /^[a-f0-9]{40}$/.test(r.revision)||r.method!==archiveMethod)fail();
 if(typeof r.reviewedAt!=="string"||!Number.isFinite(Date.parse(r.reviewedAt))||new Date(r.reviewedAt).toISOString()!==r.reviewedAt)fail();
 const sections={};
 for(const key of ["editorial","quotes","headline"]){
  const z=r.sections?.[key];
  if(!z||![z.words,z.candidates,z.count,z.unique].every(n=>Number.isSafeInteger(n)&&n>=0)||z.words>50000||z.candidates>z.words||z.count>z.candidates||z.unique>z.count||(z.count>0&&z.unique===0))fail();
  sections[key]={words:z.words,candidates:z.candidates,count:z.count,unique:z.unique,density:z.words?100*z.count/z.words:null};
 }
 const e=sections.editorial;if(!e.words)fail();
 return {title,medium,url:u.href,genre:r.genre,date:r.date,revision:r.revision,method:archiveMethod,reviewedAt:r.reviewedAt,words:e.words,candidates:e.candidates,confirmedCount:e.count,confirmedDensity:e.density,sections};
}
function measurementKey(r){return JSON.stringify([r.url,r.revision,r.method]);}
function mergeMeasurementArchives(existing,incoming){
 if(!Array.isArray(existing)||!Array.isArray(incoming)||existing.length>1000||incoming.length>1000)throw Error("Maksimalt 1000 målinger per arkiv.");
 const map=new Map();
 for(const row of [...existing,...incoming]){
  const r=normalizeMeasurement(row),key=measurementKey(r),previous=map.get(key);
  if(previous&&JSON.stringify(previous)!==JSON.stringify(r))throw Error("Motstridende målinger for samme kilde og revisjon. Ingen import utført.");
  map.set(key,r);
 }
 if(map.size>1000)throw Error("Maksimalt 1000 målinger per arkiv.");
 return [...map.values()];
}
function exportMeasurementArchive(rows){
 return JSON.stringify({schema_version:1,kind:"klisjemeter-measurements",rows:mergeMeasurementArchives([],rows)},null,2)+"\n";
}
function importMeasurementArchive(text,existing=[]){
 if(typeof text!=="string"||text.length>2000000)throw Error("Målefilen er for stor.");
 const data=JSON.parse(text);
 if(!data||data.schema_version!==1||data.kind!=="klisjemeter-measurements"||!Array.isArray(data.rows))throw Error("Ukjent målefilformat.");
 return mergeMeasurementArchives(existing,data.rows);
}
// Frozen source-list sample: discovery metadata is not a measured article.
function validateArticleQueue(data){
 const fail=()=>{throw Error("Ugyldig artikkelutvalg.");};
 if(!data||data.schema_version!==1||!safeHttps(data.source)||!safeHttps(data.source_documentation)||!safeHttps(data.feed_url)||typeof data.selection!=="string"||!data.selection||typeof data.feed_status!=="string"||typeof data.medium!=="string"||!data.medium.trim()||!Array.isArray(data.articles)||!data.articles.length||data.articles.length>500)fail();
 const date=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+"T00:00:00Z"))&&new Date(v+"T00:00:00Z").toISOString().slice(0,10)===v;
 if(!date(data.checked_date))fail();
 const urls=new Set(),host=new URL(data.source).hostname.replace(/^www\./,"");
 const rows=data.articles.map((r,i)=>{
  const url=safeHttps(r?.url);if(!url)fail();const u=new URL(url);u.hash="";
  if(u.hostname.replace(/^www\./,"")!==host||urls.has(u.href)||r.rank!==i+1||typeof r.title!=="string"||!r.title.trim()||r.title.length>240||!date(r.published)||r.published>data.checked_date||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.published_time)||!["editorial","NTB","partner","other"].includes(r.origin)||!["pending","excluded"].includes(r.status)||typeof r.reason!=="string"||!r.reason.trim()||(r.origin==="editorial")!==(r.status==="pending"))fail();
  urls.add(u.href);
  return {rank:r.rank,title:r.title.trim(),url:u.href,published:r.published,published_time:r.published_time,origin:r.origin,status:r.status,reason:r.reason};
 });
 return {...data,articles:rows};
}
function validateQueueContinuation(data,prior){
 const fail=()=>{throw Error("Ugyldig fortsettelse av artikkelutvalg.");};
 if(!data||data.schema_version!==1||typeof data.batch_id!=="string"||!data.batch_id||data.source!==prior.source||data.medium!==prior.medium||data.checked_date!==prior.checked_date||typeof data.selection!=="string"||!data.selection.trim()||!Array.isArray(data.articles)||data.articles.length!==10)fail();
 const offset=prior.articles.length,seen=new Set(prior.articles.map(r=>r.url));
 for(const [i,r] of data.articles.entries()){
  if(r.rank!==offset+i+1||!["editorial","partner","syndicated"].includes(r.origin)||typeof r.reason!=="string"||!r.reason.trim()||r.status!==(r.origin==="editorial"?"pending":"excluded")||seen.has(r.url))fail();
  seen.add(r.url);
 }
 // Reuse the original date, URL, origin and title checks with local ranks;
 // syndicated is "other" only for the validation adapter, not the stored origin.
 validateArticleQueue({...prior,articles:data.articles.map((r,i)=>({...r,rank:i+1,origin:r.origin==="syndicated"?"other":r.origin}))});
 return data;
}
function sampleProgress(queue,continuation,sample,target=100){
 validateArticleQueue(queue);validateQueueContinuation(continuation,queue);
 if(!Number.isSafeInteger(target)||target<1||!sample||!Array.isArray(sample.articles))throw Error("Ugyldig målefremdrift.");
 const rows=[...queue.articles,...continuation.articles],eligible=rows.filter(x=>x.status==="pending"),urls=new Set();
 for(const a of sample.articles){
  if(!eligible.some(r=>r.url===a.url)||urls.has(a.url)||a.status!=="candidate_measurement")throw Error("Ugyldig eller duplisert måling.");
  urls.add(a.url);
 }
 return {target,discovered:rows.length,eligible:eligible.length,excluded:rows.length-eligible.length,measured:urls.size,pending:eligible.length-urls.size,remaining:Math.max(0,target-urls.size)};
}
function opinionCampaignProgress(data,sample={articles:[]}){
 const fail=()=>{throw Error("Ugyldig meningsutvalg.");};
 if(!data||data.schema_version!==1||!Number.isSafeInteger(data.target)||data.target<1||!Array.isArray(data.outlets)||!Array.isArray(data.articles)||typeof data.selection!=="string"||typeof data.method!=="string")fail();
 const outlets=new Set(),urls=new Set(),ranks=new Map(),groups=new Map();
 for(const o of data.outlets){if(!o.name||outlets.has(o.name)||!["pilot","planned","discovery_blocked"].includes(o.status)||(o.status==="pilot"&&(!safeHttps(o.source)||!safeHttps(o.role_source))))fail();outlets.add(o.name);}
 for(const a of data.articles){
  const u=safeHttps(a.url);if(!u)fail();const canon=new URL(u);canon.hash="";
  if(urls.has(canon.href)||!outlets.has(a.medium)||!["Leder","Kommentar"].includes(a.genre)||!a.title||!a.role||!safeHttps(a.role_source)||!/^\d{4}-\d{2}-\d{2}$/.test(a.published)||!Number.isFinite(Date.parse(a.published+"T00:00:00Z"))||new Date(a.published+"T00:00:00Z").toISOString().slice(0,10)!==a.published||a.published>data.checked_date||!["paywall","permission_pending","available_authorized","open_manual"].includes(a.access)||a.status!=="unmeasured")fail();
  if(data.access_policy==="open_only"&&a.access!=="open_manual")fail();
  if(a.genre==="Leder"?a.author!==null:typeof a.author!=="string"||!a.author.trim())fail();
  urls.add(canon.href);
  const key=JSON.stringify([a.medium,a.genre]),n=(ranks.get(key)||0)+1;if(a.rank!==n)fail();ranks.set(key,n);
  const g=groups.get(key)||{medium:a.medium,genre:a.genre,discovered:0,paywall:0,permission_pending:0,available_authorized:0,open_manual:0,measured:0};
  g.discovered++;g[a.access]++;groups.set(key,g);
 }
 const measured=new Set();
 if(!sample||!Array.isArray(sample.articles))fail();
 for(const m of sample.articles){
  const a=data.articles.find(x=>x.url===m.url);
  if(!a||measured.has(m.url)||!["open_manual","available_authorized"].includes(a.access)||m.genre!==a.genre||m.medium!==a.medium||m.status!=="candidate_measurement"||m.confirmed_editorial!==null)fail();
  for(const field of ["editorial","quotes","headline"]){const v=m[field];if(!v||!Number.isSafeInteger(v.words)||v.words<0||!Array.isArray(v.candidates)||v.candidates.length>v.words||v.candidates.some(c=>!c.entry_id||!Number.isSafeInteger(c.segment)||c.segment<1||c.segment>v.segments))fail();}
  if(!m.editorial.words)fail();measured.add(m.url);groups.get(JSON.stringify([a.medium,a.genre])).measured++;
 }
 return {target:data.target,discovered:urls.size,measured:measured.size,paywall:data.articles.filter(a=>a.access==="paywall").length,permission_pending:data.articles.filter(a=>a.access==="permission_pending").length,groups:[...groups.values()]};
}
function opinionBalancedProgress(data,sample={articles:[]}){
 const overall=opinionCampaignProgress(data,sample);
 const fail=()=>{throw Error("Ugyldig balansert meningsutvalg.");};
 const design=data.balanced_design;
 if(!design||!Array.isArray(design.outlets)||!design.outlets.length||new Set(design.outlets).size!==design.outlets.length||design.outlets.some(n=>!data.outlets.some(o=>o.name===n))||!Array.isArray(design.genres)||design.genres.length!==2||!design.genres.includes("Leder")||!design.genres.includes("Kommentar")||!Number.isSafeInteger(design.per_group)||design.per_group<1||design.outlets.length*design.genres.length*design.per_group!==overall.target||typeof design.rule!=="string"||!design.rule.trim())fail();
 const measured=new Set(sample.articles.map(a=>a.url)),core=new Set(),groups=[];
 for(const medium of design.outlets)for(const genre of design.genres){
  const rows=data.articles.filter(a=>a.medium===medium&&a.genre===genre&&a.rank<=design.per_group);
  for(const a of rows)core.add(a.url);
  const discovered=rows.length,done=rows.filter(a=>measured.has(a.url)).length;
  groups.push({medium,genre,target:design.per_group,discovered,measured:done,undiscovered:design.per_group-discovered,paywall:rows.filter(a=>a.access==="paywall").length,permission_pending:rows.filter(a=>a.access==="permission_pending").length,ready:rows.filter(a=>!measured.has(a.url)&&["open_manual","available_authorized"].includes(a.access)).length,remaining:design.per_group-done});
 }
 const done=groups.reduce((n,g)=>n+g.measured,0);
 return {target:overall.target,discovered:core.size,measured:done,remaining:overall.target-done,undiscovered:overall.target-core.size,groups,supplement:{discovered:overall.discovered-core.size,measured:overall.measured-done}};
}
function opinionContextReview(sample,review){
 const fail=()=>{throw Error("Ugyldig kontekstkontroll.");};
 if(!sample||!Array.isArray(sample.articles)||!review||review.schema_version!==1||sample.register_revision!==review.register_revision||!Array.isArray(review.rows)||!review.scope)fail();
 const key=(url,field,entry,segment)=>JSON.stringify([url,field,entry,segment]);
 const counts=new Map();
 for(const a of sample.articles)for(const field of ["editorial","quotes","headline"])for(const c of a[field].candidates){const k=key(a.url,field,c.entry_id,c.segment);counts.set(k,(counts.get(k)||0)+1);}
 const seen=new Map(),byUrl=new Map();let confirmed=0,excluded=0;
 for(const r of review.rows){
  const k=key(r.url,r.field,r.entry_id,r.segment),n=(seen.get(k)||0)+1;
  if(n>(counts.get(k)||0)||!["confirmed_editorial","excluded_title_reference","excluded_ordinary_usage","excluded_precise_reference","excluded_attributed_speech","excluded_direct_quote"].includes(r.decision)||typeof r.reason!=="string"||!r.reason.trim()||(r.decision==="confirmed_editorial"&&r.field!=="editorial")||(r.decision==="excluded_direct_quote"&&r.field!=="quotes"))fail();
  seen.set(k,n);const rows=byUrl.get(r.url)||[];rows.push(r);byUrl.set(r.url,rows);
  if(r.decision==="confirmed_editorial")confirmed++;else excluded++;
 }
 return {reviewed:confirmed+excluded,confirmed,excluded,total:[...counts.values()].reduce((a,b)=>a+b,0),byUrl};
}
function opinionAuthorStats(data,sample,review){
 opinionCampaignProgress(data,sample);
 const context=opinionContextReview(sample,review);
 const measured=new Map(sample.articles.map(a=>[a.url,a])),groups=new Map();
 for(const a of data.articles){
  if(a.genre!=="Kommentar")continue;
  const key=JSON.stringify([a.medium,a.author]);
  const g=groups.get(key)||{medium:a.medium,author:a.author,registered:0,measured:0,words:0,candidates:0,reviewed:0,confirmed:0,excluded:0};
  g.registered++;
  const m=measured.get(a.url);
  if(m){
   g.measured++;g.words+=m.editorial.words;g.candidates+=m.editorial.candidates.length;
   for(const r of context.byUrl.get(a.url)||[]){
    if(r.field!=="editorial")continue;
    g.reviewed++;if(r.decision==="confirmed_editorial")g.confirmed++;else g.excluded++;
   }
  }
  groups.set(key,g);
 }
 return [...groups.values()].map(g=>({...g,unreviewed:g.candidates-g.reviewed,
  candidateDensity:g.words?100*g.candidates/g.words:null,
  confirmedDensity:g.words&&g.reviewed===g.candidates?100*g.confirmed/g.words:null
 })).sort((a,b)=>a.medium.localeCompare(b.medium,"nb-NO")||a.author.localeCompare(b.author,"nb-NO"));
}
function opinionMeasurementPreparation(article){
 const url=safeHttps(article?.url);
 if(!url||typeof article.title!=="string"||!article.title.trim()||typeof article.medium!=="string"||!article.medium.trim()||!["Leder","Kommentar"].includes(article.genre)||article.access!=="open_manual"||typeof article.published!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(article.published))throw Error("Ugyldig meningskilde.");
 return {url,title:article.title,medium:article.medium,date:article.published,genre:article.genre,editorial:"",quotes:"",requiresAuthorizedText:article.access!=="open_manual"};
}
const api={measure,summarize,rankArticles,safeHttps,paginateTimeline,timelineReviewSummary,filterJourneys,comparisonStats,measureSegments,measureArticle,summarizeArticle,fetchArticleHtml,extractArticleHtml,normalizeMeasurement,measurementKey,mergeMeasurementArchives,exportMeasurementArchive,importMeasurementArchive,archiveMethod,validateArticleQueue,validateQueueContinuation,sampleProgress,opinionCampaignProgress,opinionContextReview,opinionAuthorStats,opinionMeasurementPreparation,opinionBalancedProgress};
root.Klisjemeter=api;
if(typeof module!=="undefined"&&module.exports)module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
