const assert=require("node:assert/strict");
const {createMatcher}=require("../klisjemeter/ahaKlisjebibliotek.js");
const {measure,summarize,rankArticles,safeHttps}=require("../klisjemeter/measure.js");
const data=require("../klisjemeter/register.json");
assert.equal(data.entries.length,1005);
assert.equal(data.entries.reduce((n,e)=>n+e.variants.length,0),836);
assert.equal(new Set(data.entries.map(e=>e.id)).size,1005);
const matcher=createMatcher([{id:"a",expression:"i samme båt",variants:["i samme båt"]},{id:"b",expression:"samme båt",variants:[]}]);
const r=measure("Vi er i samme båt. I samme båt!",matcher);
assert.equal(r.words,8);assert.equal(r.hits.length,2);assert.equal(r.density,25);
assert.equal(r.hits[0].text,"i samme båt");assert.deepEqual(r.hits[0].alternatives,["b"]);
assert.deepEqual(summarize(r,new Set([0])),{count:1,unique:1,density:12.5});
assert.equal(measure("",matcher).density,null);
assert.equal(measure("i samme. båt",matcher).hits.length,0);
assert.equal(measure("Tiden leger alle sår",createMatcher(data.entries)).hits.some(h=>h.entry_id==="kl-00001"),true);
assert.equal(data.entries.reduce((n,e)=>n+e.sources.length,0),856);
assert.equal(data.entries.filter(e=>e.sources.length).length,706);
assert.ok(data.entries.every(e=>e.source_count===e.sources.length));
const rows=[{title:"A",genre:"Nyhet",words:100,confirmedCount:3,confirmedDensity:3},{title:"B",genre:"Nyhet",words:200,confirmedCount:8,confirmedDensity:4},{title:"C",genre:"Kommentar",words:100,confirmedCount:10,confirmedDensity:10}];
assert.deepEqual(rankArticles(rows,"Nyhet").map(r=>r.title),["B","A"]);
assert.deepEqual(rankArticles(rows).map(r=>r.title),["C","B","A"]);
assert.equal(safeHttps("javascript:alert(1)"),null);
assert.equal(safeHttps("https://user:pass@example.org"),null);
assert.equal(safeHttps("https://example.org/sak"),"https://example.org/sak");
const observations=require("../klisjemeter/observations.json");
assert.equal(observations.observations.length,4);
assert.equal(new Set(observations.observations.map(o=>o.id)).size,4);
for(const o of observations.observations){
 assert.ok(safeHttps(o.url));
 assert.ok(data.entries.some(e=>e.id===o.entry_id));
 assert.ok(createMatcher(data.entries)(o.quote).some(h=>h.entry_id===o.entry_id));
 assert.ok(o.voice&&o.placement&&o.analysis);
}
const pilot=require("../klisjemeter/pilot.json");
assert.notEqual(pilot.revision,data.revision);
assert.equal(pilot.articles.length,3);
for(const p of pilot.articles){
 assert.ok(safeHttps(p.url));assert.ok(p.editorial_words>0);assert.ok(p.quote_words>=0);
 for(const hit of [...p.editorial_candidates,...p.quote_candidates])assert.ok(createMatcher(data.entries)(hit.quote).some(h=>h.entry_id===hit.entry_id));
 for(const phrase of p.missing_candidates)assert.ok(createMatcher(data.entries)(phrase).length>0);
}
const audit=require("../klisjemeter/pilot-audit.json");
assert.equal(audit.baseline_revision,pilot.revision);
assert.notEqual(audit.baseline_revision,data.revision);
assert.equal(audit.cases.length,6);
for(const c of audit.cases){
 assert.deepEqual(createMatcher(data.entries)(c.phrase).map(h=>h.entry_id),c.candidate);
 assert.equal(c.old.length,0);assert.ok(c.candidate.length>0);
}
assert.equal(audit.source_checks.length,4);
for(const s of audit.source_checks)assert.ok(safeHttps(s.url));
const self=require("../klisjemeter/self-audit.json"),ext=require("../klisjemeter/external-audit.json");
assert.equal(self.revision,data.revision);assert.equal(ext.revision,data.revision);
assert.equal(self.articles.length,12);
assert.equal(self.articles.reduce((n,x)=>n+x.words,0),916);
assert.equal(self.articles.reduce((n,x)=>n+x.headline_candidates.length,0),1);
for(const p of self.articles){assert.ok(safeHttps(p.url));assert.ok(p.words>0);for(const hit of p.headline_candidates)assert.ok(createMatcher(data.entries)(p.title).some(h=>h.entry_id===hit.entry_id));}
assert.equal(ext.articles.length,1);
for(const p of ext.articles){assert.ok(safeHttps(p.url));for(const hit of p.editorial_candidates)assert.ok(createMatcher(data.entries)(hit.quote).some(h=>h.entry_id===hit.entry_id));}
const timeline=require("../klisjemeter/timeline.json");
const supplemental=require("../klisjemeter/timeline-aha-sources-v27.json");
const supplementalV28=require("../klisjemeter/timeline-aha-sources-v28.json");
assert.equal(timeline.revision,data.revision);
assert.equal(timeline.entries.length,1000);
assert.equal(new Set(timeline.entries.map(e=>e.id)).size,1000);
assert.equal(new Set(timeline.entries.map(e=>e.entry_id+':'+e.year)).size,1000);
assert.equal(new Set(timeline.entries.map(e=>e.entry_id)).size,666);
assert.ok(timeline.entries.every((e,i)=>i===0||timeline.entries[i-1].year<=e.year));
assert.equal(timeline.periods.length,8);
for(const e of timeline.entries){
 assert.ok(timeline.periods.some(p=>p.id===e.period));
 const row=data.entries.find(x=>x.id===e.entry_id);assert.ok(row);
 assert.ok(e.date&&e.kind&&e.note&&e.sources.length);
 for(const s of e.sources){
  assert.ok(safeHttps(s.url));
  if(s.provenance==="timeline_research"){
   assert.ok(s.title&&s.evidence&&/^\d{4}-\d{2}-\d{2}$/.test(s.checked_at));
   assert.ok(["utenlandsk original","utenlandsk historisk parallell","norrøn tematisk parallell","bruksbelegg","variant","tradisjon","historisk kontekst","norsk tematisk parallell"].includes(e.kind));
   }else if(s.provenance==="aha_verified"){
   const sourceSet=[supplemental,supplementalV28].find(x=>x.revision===s.source_revision);assert.ok(sourceSet);
   const match=sourceSet.entries.find(x=>x.entry_id===e.entry_id&&x.source.url===s.url&&x.selected_years.includes(e.year));
   assert.ok(match&&match.expression===row.expression&&match.source.verification==="verified");
   assert.equal(s.source_revision,sourceSet.revision);assert.equal(s.evidence,match.source.evidence_note);assert.equal(s.checked_at,match.source.checked_at);assert.equal(s.title,match.source.title);
  }else{assert.ok(row.sources.some(x=>x.url===s.url&&x.verification==="verified"));}
 }
}
assert.ok(timeline.entries.some(e=>e.kind==="omstridt datering"));
assert.equal(timeline.families.length,20);
assert.equal(new Set(timeline.families.map(f=>f.id)).size,20);
const historicalIds=new Set(timeline.entries.map(e=>e.entry_id));
for(const f of timeline.families){assert.ok(f.label&&f.description);assert.equal(new Set(f.entry_ids).size,f.entry_ids.length);for(const id of f.entry_ids)assert.ok(historicalIds.has(id));}
assert.equal(new Set(timeline.families.flatMap(f=>f.entry_ids)).size,363);
assert.equal(timeline.journeys.length,187);
assert.equal(new Set(timeline.journeys.map(j=>j.id)).size,187);
assert.equal(timeline.journeys.reduce((n,j)=>n+j.steps.length,0),426);
const points=new Map(timeline.entries.map(e=>[e.id,e]));
for(const j of timeline.journeys){assert.ok(j.title&&j.description&&j.steps.length>=2);assert.equal(new Set(j.steps.map(s=>s.point_id)).size,j.steps.length);let year=-Infinity;for(const s of j.steps){const p=points.get(s.point_id);assert.ok(p&&s.role);assert.ok(p.year>=year);year=p.year;}}
assert.equal(timeline.families.find(f=>f.id==="power").entry_ids.length,38);
assert.ok(timeline.journeys.some(j=>j.id==="national-slogan"));
const {paginateTimeline}=require("../klisjemeter/measure.js");
assert.equal(timeline.families.find(f=>f.id==="management").entry_ids.length,30);
const pages=Array.from({length:50},(_,i)=>paginateTimeline(timeline,"","",i));
assert.equal(pages[0].total,1000);assert.equal(pages[0].pageCount,50);
assert.ok(pages.slice(0,-1).every(p=>p.items.length===20)&&pages.at(-1).items.length===20);
assert.deepEqual(pages.flatMap(p=>p.items.map(e=>e.id)),timeline.entries.map(e=>e.id));
assert.equal(paginateTimeline(timeline,"","",99).index,49);
assert.equal(paginateTimeline(timeline,"","",-1).index,0);
const filtered=paginateTimeline(timeline,"present","management",0);
assert.ok(filtered.total>0);assert.ok(filtered.items.every(e=>e.period==="present"&&timeline.families.find(f=>f.id==="management").entry_ids.includes(e.entry_id)));
assert.equal(paginateTimeline(timeline,"ancient","management",0).total,0);
assert.equal(paginateTimeline(timeline,"ancient","management",0).pageCount,1);
assert.equal(paginateTimeline(timeline,"","untagged",0).unique,303);
assert.equal(timeline.entries.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,122);
assert.equal(timeline.entries.filter(e=>e.period==="medieval").length,21);
assert.equal(timeline.entries.filter(e=>e.year===1506&&e.sources.some(s=>s.provenance==="timeline_research")).length,6);
assert.ok(timeline.journeys.some(j=>j.id==="bird-in-hand"));
const norse=timeline.entries.filter(e=>e.kind==="norrøn tematisk parallell");
assert.equal(norse.length,12);
assert.ok(norse.every(e=>e.year===1275&&e.period==="medieval"&&e.note.includes("strofe")&&e.note.includes("sorteringsår")&&e.sources.every(s=>s.provenance==="timeline_research")));
assert.equal(timeline.journeys.filter(j=>j.id.startsWith("havamal-")).length,8);
for(const [id,stanza] of [["time-283",49],["time-284",22],["time-285",41],["time-286",10]]){const p=points.get(id);assert.ok(p&&p.note.includes("strofe "+stanza+".")&&p.note.includes("Ingen direkte lånevei")&&p.sources.some(s=>s.title.includes("strofe "+stanza)));}
assert.ok(points.get("time-285").sources.some(s=>s.url.includes("norgeshistorie.no")));
assert.ok(points.get("time-288").note.includes("hode av glass"));
assert.equal(points.get("time-289").entry_id,points.get("time-290").entry_id);
assert.ok(timeline.journeys.some(j=>j.id==="spade-translation"));
const newNorwegian=timeline.entries.filter(e=>Number(e.id.slice(5))>=301&&Number(e.id.slice(5))<=310);
assert.equal(newNorwegian.length,10);
assert.ok(newNorwegian.every(e=>e.note.includes("originalutgaven er ikke kontrollert separat")&&e.sources.every(s=>s.provenance==="timeline_research"&&s.url.startsWith("https://naob.no/ordbok/"))));
assert.deepEqual(timeline.journeys.find(j=>j.id==="wolves-and-owls").steps.map(s=>s.point_id),["time-301","time-302","time-303"]);
assert.equal(timeline.journeys.find(j=>j.id==="spade-translation").steps.length,4);
const biblicalV15=timeline.entries.filter(e=>Number(e.id.slice(5))>=311&&Number(e.id.slice(5))<=319);
assert.equal(biblicalV15.length,9);
assert.ok(biblicalV15.every(e=>e.period==="ancient"&&e.year===1&&e.date.includes("sorteringsplassering")));
assert.equal(timeline.journeys.find(j=>j.id==="giving-translation").steps.length,3);
assert.ok(points.get("time-323").note.includes("Protokollen er ikke kontrollert separat"));
const earlyV16=timeline.entries.filter(e=>Number(e.id.slice(5))>=327&&Number(e.id.slice(5))<=331);
assert.equal(earlyV16.length,5);
assert.ok(earlyV16.every(e=>e.period==="early"&&e.sources.every(s=>s.provenance==="timeline_research")));
assert.equal(earlyV16.filter(e=>e.year===1668).length,2);
assert.ok(timeline.journeys.some(j=>j.id==="blind-love-literature"));
assert.equal(timeline.entries.filter(e=>Number(e.id.slice(5))>=339&&Number(e.id.slice(5))<=346&&e.sources.every(s=>s.provenance==="timeline_research")).length,8);
assert.equal(timeline.journeys.find(j=>j.id==="golden-eggs-fable").steps.length,3);
assert.ok(points.get("time-341").note.includes("ikke et ordrett sitat"));
assert.ok(points.get("time-343").date.includes("B-versjonen"));
const aasenV18=timeline.entries.filter(e=>Number(e.id.slice(5))>=351&&Number(e.id.slice(5))<=362);
assert.equal(aasenV18.length,12);
assert.ok(aasenV18.every(e=>[1868,1881].includes(e.year)&&e.note.includes("ikke separat kollasjon")&&e.sources.every(s=>s.provenance==="timeline_research"&&s.url.startsWith("https://no.wikisource.org/"))));
assert.equal(aasenV18.filter(e=>e.kind==="norsk tematisk parallell").length,5);
assert.ok(points.get("time-363").note.includes("Originalutgaven er ikke kontrollert separat"));
assert.ok(points.get("time-364").note.includes("ikke kollasjonert"));
assert.equal(points.get("time-365").kind,"norsk tematisk parallell");
assert.equal(timeline.journeys.find(j=>j.id==="blind-love-literature").steps.length,3);
assert.ok(timeline.journeys.some(j=>j.id==="all-well-ending"));
const v20=timeline.entries.filter(e=>Number(e.id.slice(5))>=376&&Number(e.id.slice(5))<=410);
assert.equal(v20.length,35);
assert.equal(v20.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,7);
assert.equal(new Set(v20.map(e=>e.entry_id)).size,29);
assert.ok(v20.every(e=>e.display===data.entries.find(x=>x.id===e.entry_id).expression));
for(const j of ["nietzsche-resilience","change-delight","haste-waste","many-names","with-or-against"])assert.ok(timeline.journeys.some(x=>x.id===j));
const v21=timeline.entries.filter(e=>Number(e.id.slice(5))>=411&&Number(e.id.slice(5))<=500);
assert.equal(v21.length,90);
assert.equal(v21.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,3);
assert.ok(v21.every(e=>e.display===data.entries.find(x=>x.id===e.entry_id).expression));
for(const j of timeline.journeys){const ids=new Set(j.steps.map(s=>points.get(s.point_id).entry_id));if(j.id==="blood-genes")assert.deepEqual([...ids],["kl-00414","kl-00415"]);else assert.equal(ids.size,1,j.id);}
assert.equal(timeline.journeys.filter(j=>["pandora-jar","greener-fields","knowledge-power","friendship-tested","well-begun","love-conquers","prophet-home","other-cheek","faith-mountains","washing-hands","talents-giving","rome-building","experience-learning","out-of-sight","pointed-argument","full-throttle","weakest-link","waiting-good","burning-bridges","war-metaphor","sunset-day","penny-saved","short-legs","possible-politics","climate-footprint"].includes(j.id)).length,25);
const {filterJourneys}=require("../klisjemeter/measure.js");
const registerMap=new Map(data.entries.map(e=>[e.id,e]));
assert.equal(points.get("time-008").display,registerMap.get("kl-00012").expression);
assert.ok(points.get("time-411").sources.some(s=>s.url.includes("chs.harvard.edu")));
assert.equal(paginateTimeline(timeline,"","",0,"","research",registerMap).total,122);
assert.equal(paginateTimeline(timeline,"","",0,"","aha",registerMap).total,878);
assert.equal(paginateTimeline(timeline,"","",0,"ZZZZ_INGEN_TREFF","",registerMap).total,0);
assert.equal(paginateTimeline(timeline,"","",99,"ZZZZ_INGEN_TREFF","",registerMap).index,0);
assert.ok(paginateTimeline(timeline,"ancient","",0,"Pandora","research",registerMap).items.some(e=>e.id==="time-411"));
assert.ok(paginateTimeline(timeline,"early-modern","",0,"pose sekk 1930","aha",registerMap).items.some(e=>e.id==="time-008"));
assert.equal(filterJourneys(timeline,"",registerMap).length,187);
assert.equal(filterJourneys(timeline,"ZZZZ_INGEN_TREFF",registerMap).length,0);
assert.ok(filterJourneys(timeline,"Pandora",registerMap).some(j=>j.id==="pandora-jar"));
assert.ok(filterJourneys(timeline,"Håvamål",registerMap).some(j=>j.id==="havamal-tale"));
assert.ok(filterJourneys(timeline,"HÅVAMÅL",registerMap).some(j=>j.id==="havamal-tale"));
assert.ok(filterJourneys(timeline,"Ha\u030Avama\u030Al",registerMap).some(j=>j.id==="havamal-tale"));
assert.ok(filterJourneys(timeline,"1597",registerMap).some(j=>j.id==="knowledge-power"));
assert.ok(filterJourneys(timeline,"",registerMap).every((j,i,arr)=>!i||arr[i-1].title.localeCompare(j.title,"nb")<=0));
assert.deepEqual(paginateTimeline(timeline,"","",0,"","",registerMap).items,paginateTimeline(timeline,"","",0).items);
const expectedPeriod=y=>y<500?"ancient":y<1500?"medieval":y<1800?"early":y<1900?"literature":y<1946?"early-modern":y<2000?"postwar":y<2020?"digital":"present";
assert.ok(timeline.entries.every(e=>e.period===expectedPeriod(e.year)));
const v23=timeline.entries.filter(e=>Number(e.id.slice(5))>=501&&Number(e.id.slice(5))<=550);
assert.equal(v23.length,50);
assert.equal(v23.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,12);
assert.ok(v23.every(e=>e.display===data.entries.find(x=>x.id===e.entry_id).expression));
assert.ok(filterJourneys(timeline,"første steinen",registerMap).some(j=>j.id==="first-stone"));
assert.equal(timeline.journeys.filter(j=>["first-stone","oldest","giving-taking","business-brotherhood","sharing-cake","wise-from-harm","person-behind-action","free-word","principle-compromise","time-flies","clenched-teeth"].includes(j.id)).length,11);
const v24=timeline.entries.filter(e=>Number(e.id.slice(5))>=551&&Number(e.id.slice(5))<=650);
assert.equal(v24.length,100);
assert.equal(v24.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,10);
assert.ok(v24.every(e=>e.display===data.entries.find(x=>x.id===e.entry_id).expression));
assert.equal(timeline.journeys.filter(j=>["habit-resists","love-rust","swallow-season","risk-and-reward","tongue-balance","sour-apple","fence-sitting","goat-oats","own-law","red-thread","back-protected","attractive-workplace","speaking-out","own-experience"].includes(j.id)).length,14);
assert.ok(filterJourneys(timeline,"Moltke Moe",registerMap).some(j=>j.id==="habit-resists"));
const v25=timeline.entries.filter(e=>Number(e.id.slice(5))>=651&&Number(e.id.slice(5))<=700);
assert.equal(v25.length,50);
assert.equal(v25.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,7);
assert.ok(v25.every(e=>e.display===data.entries.find(x=>x.id===e.entry_id).expression));
assert.equal(timeline.journeys.filter(j=>["like-to-like","fortune-smith","shoemaker-last","truth-daylight","gold-mine","find-yourself","manners","nearest-self","on-tongue","book-learning","one-card","pulling-strings","cash-cow","wasp-nest","clean-flour","at-odds","on-brain","turn-clock","double-edged","ends-meet","off-field","more-wants-more","cold-feet","expired","build-bridges"].includes(j.id)).length,25);
assert.ok(filterJourneys(timeline,"Odysseen",registerMap).some(j=>j.id==="like-to-like"));
assert.ok(filterJourneys(timeline,"Kjeldstadli",registerMap).some(j=>j.id==="fortune-smith"));
console.log("Klisjemeter: regression checks passed");

// V26: nye belegg, vandringer og tematiske filtre.
const v26=timeline.entries.filter(e=>Number(e.id.slice(5))>=701&&Number(e.id.slice(5))<=750);
assert.equal(v26.length,50);
assert.ok(v26.every(e=>e.note.includes("originalkilden er ikke kontrollert på nytt")&&e.sources.every(s=>!s.provenance)));
assert.equal(timeline.journeys.filter(j=>["empty-vessels","money-circulation","not-end-of-world","hair-in-soup","inclusion-slogan","apology-flat","viral-media","cogito-languages","fuel-fire","old-maid-game","playing-together","breach-lead","taking-impact","mouth-overstatement","coin-advantage","gold-green-forests","green-envy","ingratitude-reward","living-lie","bearing-grudge","put-in-place","high-horse","lesson-cost","nose-tip","iron-hand"].includes(j.id)).length,25);
for(const id of ["time-memory","learning-thought"]){const f=timeline.families.find(x=>x.id===id);assert.ok(f);const p=paginateTimeline(timeline,"",id,0);assert.ok(p.total>0&&p.items.every(e=>f.entry_ids.includes(e.entry_id)));}

// V27: separat AHA-kildeuttrekk uten endring i måleregisteret.
const v27=timeline.entries.filter(e=>Number(e.id.slice(5))>=751&&Number(e.id.slice(5))<=800);
assert.equal(v27.length,50);
assert.equal(supplemental.revision,"a86cc0923c4119f22f4a263690bbdcf493ea233c");assert.equal(supplemental.source_blob,"886fdc0238348d2bb2b508cb3bca8551ba28f96e");
assert.equal(supplemental.entries.reduce((n,e)=>n+e.selected_years.length,0),50);
assert.ok(v27.every(e=>e.sources.length===1&&e.sources[0].provenance==="aha_verified"&&e.note.includes("originalkilden er ikke kontrollert på nytt")));
assert.equal(timeline.journeys.filter(j=>["play-each-other-good","up-to-you","power-of-thought","nothing-random","best-country-debate","other-times","children-heard","no-coincidence","apples-pears","same-yardstick"].includes(j.id)).length,10);
for(const id of ["argument-reasoning","culture-community"]){const f=timeline.families.find(x=>x.id===id);assert.ok(f);const p=paginateTimeline(timeline,"",id,0);assert.ok(p.total>0&&p.items.every(e=>f.entry_ids.includes(e.entry_id)));}

// V28: 1000-milepælen, separat kildeuttrekk og nye NAOB-kontroller.
const v28=timeline.entries.filter(e=>Number(e.id.slice(5))>=801&&Number(e.id.slice(5))<=1000);
assert.equal(v28.length,200);
assert.equal(supplementalV28.revision,"a87c94a704667f8611784c207a22f7929bf1c767");assert.equal(supplementalV28.source_blob,"76d12e5a9d0ce1cdc310e490b0da9e503810d43a");
assert.equal(supplementalV28.entries.reduce((n,e)=>n+e.selected_years.length,0),192);
assert.equal(v28.filter(e=>e.sources.some(s=>s.provenance==="aha_verified")).length,192);
assert.equal(v28.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).length,8);
assert.ok(v28.filter(e=>e.sources.some(s=>s.provenance==="timeline_research")).every(e=>e.note.includes("Originalutgaven er ikke kontrollert separat")));
assert.equal(timeline.journeys.filter(j=>["misunderstood-point","send-return","born-or-made","age-wisdom","weather-through","equal-worth","fair-chance","repeated-practice","learning-hard","seeing-light","doing-homework","bright-head","career-ladder","in-step","who-is-boss","king-of-hill","freedom-security","freedom-responsibility","voice-of-people","silent-majority","trenches-debate","green-conscience","at-last-minute","hanging-thread","just-in-time","attracting-attention","turn-upside-down"].includes(j.id)).length,27);
for(const id of ["emotion-self-help","education-work","public-debate","environment-future","media-language"]){const f=timeline.families.find(x=>x.id===id);assert.ok(f);const p=paginateTimeline(timeline,"",id,0);assert.ok(p.total>0&&p.items.every(e=>f.entry_ids.includes(e.entry_id)));}

// V30: eksakte dokumentdatoer og kildeetterkontroll, uten endring i AHA-proveniens.
const dateReviews=[
  {
    "id": "time-924",
    "iso": "2001-11-30",
    "date": "30. november 2001",
    "type": "Innstilling avgitt",
    "url": "https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=22986"
  },
  {
    "id": "time-926",
    "iso": "2004-12-07",
    "date": "7. desember 2004",
    "type": "Innstilling avgitt",
    "url": "https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=30557"
  },
  {
    "id": "time-944",
    "iso": "2001-08-31",
    "date": "31. august 2001",
    "type": "Tilråding og godkjenning i statsråd",
    "url": "https://www.regjeringen.no/no/dokumenter/otprp-nr-108-2000-2001-/id166165/"
  },
  {
    "id": "time-831",
    "iso": "2009-01-23",
    "date": "23. januar 2009",
    "type": "Tilråding og godkjenning i statsråd",
    "url": "https://www.regjeringen.no/no/dokumenter/stmeld-nr-10-2008-2009-/id542966/"
  },
  {
    "id": "time-814",
    "iso": "2013-03-14",
    "date": "14. mars 2013",
    "type": "Innstilling avgitt",
    "url": "https://www.stortinget.no/no/Saker-og-publikasjoner/Saker/Sak/?p=55363"
  },
  {
    "id": "time-829",
    "iso": "2013-04-26",
    "date": "26. april 2013",
    "type": "Tilråding og godkjenning i statsråd",
    "url": "https://www.regjeringen.no/no/dokumenter/meld-st-34-20122013/id723818/"
  },
  {
    "id": "time-925",
    "iso": "2012-02-13",
    "date": "13. februar 2012",
    "type": "Publiseringsdato",
    "url": "https://www.venstre.no/artikkel/2012/02/13/sosialliberalisme-frihet-og-ansvar/"
  }
];
assert.equal(timeline.entries.filter(e=>e.date_review).length,dateReviews.length);
for(const {id,iso,date,type,url} of dateReviews){const p=points.get(id);assert.ok(p);assert.equal(p.date,date);assert.equal(p.year,Number(iso.slice(0,4)));assert.equal(p.date_review.document_date,iso);assert.equal(p.date_review.type,type);assert.equal(p.date_review.url,url);assert.equal(p.date_review.checked_at,"2026-12-12");assert.equal(p.date_review.content_url,p.sources[0].url);assert.ok(p.date_review.previous_date&&p.date_review.evidence);assert.equal(p.sources[0].provenance,"aha_verified");assert.ok(p.note.includes("Senere etterkontroll"));}
const freedom=timeline.journeys.find(j=>j.id==="freedom-responsibility");assert.deepEqual(freedom.steps.map(s=>s.point_id),["time-924","time-926","time-925"]);assert.ok(freedom.steps.every(s=>!s.role.includes("sorteringsår")));

// V31: tekstetterkontroll uten å omklassifisere AHA-kilder eller sorteringsår.
const reviewedTextIds=["time-101","time-201","time-202","time-083","time-203","time-251","time-252","time-253","time-254","time-255","time-256"];
assert.equal(timeline.entries.filter(e=>e.text_review).length,364);
for(const id of reviewedTextIds){const p=points.get(id);assert.ok(p);const r=p.text_review;assert.ok(r.type&&r.location&&r.evidence&&r.url.startsWith("https://"));assert.equal(r.checked_at,id==="time-101"?"2026-12-13":"2026-12-12");}
assert.equal(points.get("time-253").text_review.type,"originalspråk i digital utgave");
assert.ok(points.get("time-253").text_review.evidence.includes("Jnghen winner vdhen han wowær"));
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="modernisert gjengivelse").length,2);
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="originalspråk i digital utgave").length,165);
assert.equal(points.get("time-083").text_review.type,"sitat i sekundærkilde");
assert.equal(points.get("time-101").text_review.type,"originalspråk i digital utgave");
assert.equal(points.get("time-101").text_review.previous_review.type,"oversettelse");
assert.equal(timeline.journeys.filter(j=>["iron","bird-in-hand","streams-aasen","friendship-tested","well-begun","love-conquers","risk-and-reward"].includes(j.id)).length,7);

// V32: to nye originalsteder, med bevart tidligere kontroll.
for(const [id,section,page,quote,latin] of [["time-251","D","006","Man scal slaa iærneth naar thet ær heedh","Dum candet ferrum velocius est feriendum"],["time-254","A","003","Monghe becke oc smaa gøre een stoor aa","Ampnem paruorum facit vnda frequens fluuiorum"]]){const p=points.get(id),r=p.text_review;assert.equal(p.year,1506);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.url,"https://tekstnet.dk/books/laale-p_ordsprog-1506/"+page+"/");assert.ok(r.location.endsWith("avsnitt "+section)&&r.evidence.includes(quote)&&r.evidence.includes(latin));assert.equal(r.previous_review.type,"modernisert gjengivelse");assert.ok(r.previous_review.evidence.includes("ikke lokalisert"));}


// V33: dørordtaket og en annen formulering av risikouttrykket i samme utgave.
{
 const p=points.get("time-252"),r=p.text_review;
 assert.equal(p.year,1506);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.url,"https://tekstnet.dk/books/laale-p_ordsprog-1506/007/");assert.ok(r.evidence.includes("Naar een dør lyckes thaa øpnæss een andhen")&&r.evidence.includes("exsiliet reliqua fore clausa questibus vna"));assert.equal(r.previous_review.type,"modernisert gjengivelse");
 const risk=points.get("time-253").text_review;assert.ok(risk.evidence.includes("Hoo inthet wawær han inthet windher")&&risk.evidence.includes("Jn vim prorumpat nisi nisu nemo triumphat")&&risk.evidence.includes("/011/"));assert.equal(points.get("time-253").year,1506);
 const danish=["time-251","time-252","time-253","time-254","time-255","time-256"].map(id=>points.get(id));assert.equal(danish.filter(p=>p.text_review.type==="originalspråk i digital utgave").length,6);
}

// V34: begge resterende danske originalsteder og komplett kildepakke.
for(const [id,sec,page,quote,latin] of [["time-255","E","007","Bædher ær at haffwe een fwgll i hendher æn fijræ i skowen","Est auis in dextra melior quam quatuor extra"],["time-256","G","009","Barn scal krybæ tijl thet nymer at gaa","girat rependo prius infans quam gradiendo"]]){const p=points.get(id),r=p.text_review;assert.equal(p.year,1506);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.url,"https://tekstnet.dk/books/laale-p_ordsprog-1506/"+page+"/");assert.ok(r.location.endsWith("avsnitt "+sec)&&r.evidence.includes(quote)&&r.evidence.includes(latin));assert.equal(r.previous_review.type,"modernisert gjengivelse");assert.ok(r.previous_review.evidence.includes("ikke lokalisert"));assert.ok(r.evidence.includes("Fysisk originaltrykk ikke kontrollert"));}
assert.ok(timeline.journeys.find(j=>j.id==="bird-in-hand").description.includes("fire utenfor"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V35: originalspråklige digitale tekststeder, uten endret datering eller type historisk parallell.
for(const [n,stanza,quote] of [[276,7,"ęyrum hlýðir, / ęn augum skoðar"],[277,19,"drekki þó at hófi mjǫð, / mæli þarft eða þęgi"],[278,29,"hraðmælt tunga"],[279,36,"Bú es bętra, / an biðja sé"],[280,59,"Ár skal rísa"],[281,133,"opt es gótt þats gamlir kveða"],[282,18,"es víða ratar / ok hęfr fjǫlð of farit"],[283,49,"tvęim trémǫnnum"],[284,22,"at hann esa vamma vanr"],[285,41,"erusk vinir lęngst"],[286,10,"an sé manvit mikit"],[287,42,"ok gjalda gjǫf við gjǫf"]]){const p=points.get("time-"+n),r=p.text_review;assert.equal(p.year,1275);assert.equal(r.type,"originalspråk i digital utgave");assert.ok(r.location.endsWith("strofe "+stanza)&&r.evidence.includes(quote)&&r.evidence.includes("Håndskriftet ikke kollasjonert"));assert.equal(r.url,"https://fornmed.se/kallor/verk/edda-havamal/");}
assert.ok(points.get("time-281").text_review.evidence.includes("strofe 134"));
for(const [n,year,location,quote] of [[351,1881,"Barn","Kjært Barn fær mange Namn."],[352,1881,"Bekk","D’er ikkje verdt aa ganga yver Bekken etter Vatn."],[353,1881,"Bekk","Mange Bekkjer smaa gjera ei stor Aa."],[354,1881,"Bjørrn (slik oppslagsordet er transkribert)","Ein skal ikkje selja Hudi av Bjørnen, fyrr han er fangad."],[355,1881,"Blod","Blodet er aldri so tunnt, det ei er tjukkare en Vatn."],[356,1881,"Barn","Smaae Born og galne Folk segja Sanning."],[357,1868,"mot slutten","Er burte freistat, er heima best."],[358,1868,"etter ordtaket om øret","Det som Augat inkje ser, det gjer’ inkje Hjartat saart."],[359,1868,"etter ordtaket om å lete etter lyter","Kjærleiken løyner Lyte."],[360,1868,"etter ordtaket om skygge","Naar ein Lekk er broten, er Lekkja broti."],[361,1868,"etter ordtaket om sår","D’er betr aa tegja en tarvelaust tala."],[362,1868,"etter ordtaket om ild","Han kjenner Vatnet, som vadet heve."]]){const p=points.get("time-"+n),r=p.text_review;assert.equal(p.year,year);assert.equal(r.type,"originalspråk i digital utgave");assert.ok(r.location.includes(location)&&r.evidence.includes(quote)&&r.evidence.includes("Faksimile ikke kollasjonert"));}
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V36: fire antikke og tretten nytestamentlige originaltekststeder.
for(const [n,location,url,quote] of [[411,"Hesiod, Verk og dager, vers 94–99","https://adfonteslibrary.org/work-hesiod-works-days","πίθου μέγα πῶμʼ ἀφελοῦσα"],[651,"Odysseen 17.218","https://dcc.dickinson.edu/homer-odyssey/xvii-204%E2%80%93246","ὡς αἰεὶ τὸν ὁμοῖον ἄγει θεὸς ὡς τὸν ὁμοῖον"],[377,"Evripides, Orestes, vers 234","https://adfonteslibrary.org/work-euripides-orestes","μεταβολὴ πάντων γλυκύ"],[501,"Aristoteles, Den nikomakiske etikk I.7, 1098a18–20","https://adfonteslibrary.org/work-aristotle-nicomachean-ethics","μία γὰρ χελιδὼν ἔαρ οὐ ποιεῖ"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,location);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke kollasjon mot håndskrift"));}
for(const [n,location,path,quote] of [[1,"Matteus 13,57","matthew/13-57","Οὐκ ἔστιν προφήτης ἄτιμος"],[102,"Matteus 5,39","matthew/5-39","στρέψον αὐτῷ καὶ τὴν ἄλλην"],[103,"Matteus 17,20","matthew/17-20","πίστιν ὡς κόκκον σινάπεως"],[204,"Galaterbrevet 6,7","galatians/6-7","τοῦτο καὶ θερίσει"],[205,"Matteus 27,24","matthew/27-24","ἀπενίψατο τὰς χεῖρας"],[206,"Matteus 20,6","matthew/20-6","περὶ δὲ τὴν ἑνδεκάτην"],[313,"Matteus 13,30","matthew/13-30","Συλλέξατε πρῶτον τὰ ζιζάνια"],[314,"Matteus 25,29","matthew/25-29","τῷ γὰρ ἔχοντι παντὶ δοθήσεται"],[315,"Matteus 7,12","matthew/7-12","οὕτως καὶ ὑμεῖς ποιεῖτε αὐτοῖς"],[316,"Matteus 22,39","matthew/22-39","Ἀγαπήσεις τὸν πλησίον σου ὡς σεαυτόν"],[317,"Johannes 8,32","john/8-32","ἡ ἀλήθεια ἐλευθερώσει ὑμᾶς"],[318,"Matteus 23,24","matthew/23-24","τὴν δὲ κάμηλον καταπίνοντες"],[319,"Apostlenes gjerninger 20,35","acts/20-35","μακάριόν ἐστιν μᾶλλον διδόναι ἢ λαμβάνειν"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,1);assert.equal(r.type,"originalspråk i digital utgave");assert.ok(r.location.startsWith(location));assert.equal(r.url,"https://biblehub.com/text/"+path+".htm");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("teknisk sorteringsår"));}
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V37: originale tekststeder og avgrensning mot ukorrekturlest transkripsjon.
for(const [n,loc,url,quote] of [[230,"Shakespeare, The Merchant of Venice, 2.7, Folger linje 1044–1045","https://www.folger.edu/explore/shakespeares-works/the-merchant-of-venice/read/2/7/","All that glisters is not gold"],[327,"Shakespeare, The Merchant of Venice, 2.6, Folger linje 938–939","https://www.folger.edu/explore/shakespeares-works/the-merchant-of-venice/read/2/6/","But love is blind"],[328,"Shakespeare, The Merchant of Venice, 2.2, Folger linje 646–648","https://www.folger.edu/explore/shakespeares-works/the-merchant-of-venice/read/2/2/","Truth will come to light"],[329,"Shakespeare, Othello, 3.3, Folger linje 1798–1800","https://www.folger.edu/explore/shakespeares-works/othello/read/3/3/","green-eyed monster"],[367,"Shakespeare, All’s Well That Ends Well, 4.4, Folger linje 2485–2486","https://www.folger.edu/explore/shakespeares-works/alls-well-that-ends-well/read/4/4/","All’s well that ends well"],[368,"Ivar Aasen, Norske Ordsprog (1881), Ende, digital side 40","https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/40","Naar Enden er god, so er alt godt"],[504,"Ivar Aasen, Norske Ordsprog (1881), By","https://no.wikisource.org/wiki/Norske_Ordsprog/B","Rom var ikkje bygt paa ein Dag"],[505,"Ivar Aasen, Norske Ordsprog (1881), bida","https://no.wikisource.org/wiki/Norske_Ordsprog/B","nokot godt sidar"],[506,"Ivar Aasen, Norske Ordsprog (1881), Broder","https://no.wikisource.org/wiki/Norske_Ordsprog/B","Broderskap i Handel"],[507,"Ivar Aasen, Norske Ordsprog (1881), Bok","https://no.wikisource.org/wiki/Norske_Ordsprog/B","Berre Bok gjerer ingen Mann klok"],[508,"Ivar Aasen, Norske Ordsprog (1881), byggja","https://no.wikisource.org/wiki/Norske_Ordsprog/B","riva ned med den andre"],[311,"Ordspråkene 13,24, hebraisk tekst","https://biblehub.com/text/proverbs/13-24.htm","וְ֝אֹהֲב֗וֹ שִֽׁחֲר֥וֹ מוּסָֽר"],[312,"Ordspråkene 16,18, hebraisk tekst","https://biblehub.com/text/proverbs/16-18.htm","לִפְנֵי־ שֶׁ֥בֶר גָּא֑וֹן"],[378,"Ordspråkene 21,5, hebraisk tekst","https://biblehub.com/text/proverbs/21-5.htm","אָ֝֗ץ אַךְ־ לְמַחְסֽוֹר"],[412,"Ovid, Ars amatoria I, vers 349–350, Ad Fontes Library","https://adfonteslibrary.org/work-ovid-ars-amatoria","Fertilior seges est alienis semper in agris"],[341,"Aristoteles, Metafysikken VIII.6, 1045a, Ross’ greske tekst","https://aristotle.johnhboyer.com/Meta/book/8/","ἔστι τι τὸ ὅλον παρὰ τὰ μόρια"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke kollasjon"));}
// V43: fem tidligere usikre Aasen-tekster kontrollert mot skannede boksider; se V43-assertioner.
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V38: digital originaltekst og eksplisitt avgrensning mot ikke åpnet original.
for(const [n,loc,url,quote] of [[228,"Chaucer, The Tale of Melibee, linje 1036","https://chaucer.fas.harvard.edu/pages/tale-melibee-0","whil that iren is hoot men sholden smyte"],[229,"Chaucer, The Canon’s Yeoman’s Tale, linje 962–963","https://chaucer.fas.harvard.edu/pages/canons-yeomans-prologue-and-tale","But al thyng which that shineth as the gold / Nis nat gold"],[257,"Chaucer, The Canon’s Yeoman’s Tale, linje 1410","https://chaucer.fas.harvard.edu/pages/canons-yeomans-prologue-and-tale","for bet than nevere is late"],[227,"Chaucer, A Treatise on the Astrolabe, prolog, Skeat-utgaven, digital side 276","https://en.wikisource.org/wiki/Page:Chaucer_-_Complete_works_%28Skeat_Volume_3%29.djvu/276","diverse pathes leden diverse folk the righte wey to Rome"],[330,"La Fontaine, Fables V.20, avsluttende moral","https://www.institutdefrance.fr/publications/lours-et-les-deux-compagnons/","Vendre la peau de l’Ours qu’on ne l’ait mis par terre"],[331,"La Fontaine, Fables V.13, innledende moral","https://www.institutdefrance.fr/publications/la-poule-aux-oeufs-dor/","L’avarice perd tout en voulant tout gagner"],[18,"Descartes, Discours de la méthode, fjerde del, Cousin-utgaven 1824","https://fr.wikisource.org/wiki/Discours_de_la_m%C3%A9thode_%28%C3%A9d._Cousin%29/Quatri%C3%A8me_partie","je pense, donc je suis"],[715,"Descartes, Principia philosophiae, I.7, digital latinsk tekst","https://weftlibrary.org/descartes-principia.html","Ego cogito, ergo sum"],[207,"Benjamin Franklin, Advice to a Young Tradesman (1748), Memoirs II, digital tekst","https://www.gutenberg.org/files/40236/40236-h/40236-h.htm","Remember that time is money."],[208,"Benjamin Franklin, Advice to a Young Tradesman (1748), Memoirs II, digital tekst","https://www.gutenberg.org/files/40236/40236-h/40236-h.htm","Money can beget money"],[153,"Lord Acton, brev til Mandell Creighton, 1887","https://dev.oll.libertyfund.org/titles/acton-acton-creighton-correspondence/read","Power tends to corrupt"],[154,"Lord Acton, brev til Mandell Creighton, 1887","https://dev.oll.libertyfund.org/titles/acton-acton-creighton-correspondence/read","absolute power corrupts absolutely"],[210,"Charles Darwin, On the Origin of Species, femte utgave (1869), kapittel IV","https://darwin-online.org.uk/content/contentblock?basepage=1&hitpage=520&itemID=F387&viewtype=text","Natural Selection, or the Survival of the Fittest"],[376,"Friedrich Nietzsche, Götzen-Dämmerung, Sprüche und Pfeile §8","https://www.gutenberg.org/cache/epub/7203/pg7203-images.html","Was mich nicht umbringt, macht mich stärker."],[7,"Henrik Ibsen, Et dukkehjem (1879), første akt, førsteutgavens tekst, HIS","https://ibsen.uio.no/DRVIT_Du%7CDu79.html?facs=Ja","Det ligger i blodet."],[89,"Henrik Ibsen, Fruen fra havet (1888), femte akt, førsteutgaven s. 216–220, HIS","https://ibsen.uio.no/DRVIT_FH%7CFHht.html","i frihed, – frivillig – og under ansvar"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke fysisk kollasjon"));}
// V42: Newton and Langland have been reviewed; source limitations asserted below.
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V39: 18 Ibsen-steder og 100-milepælen. Dateringer beholdt; 1874-utgavene er eksplisitt identifisert.
for(const [n,y,page,loc,quote] of [[5,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, fjerde handling","profet i sit eget land"],[380,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, s. 231","Kært barn har mange navne"],[105,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, s. 75","skik og brug"],[215,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, s. 253","nærmest sig selv"],[234,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, s. 254","hvor skoen trykker"],[128,1874,"PG%7CPG74","Peer Gynt, 3. utg. 1874, fjerde handling, Anitra-scenen før s. 159","på spidsen sat"],[104,1874,"UF%7CUF74","De unges Forbund, 3. utg. 1874, s. 134","fra æblet til stammen"],[130,1874,"UF%7CUF74","De unges Forbund, 3. utg. 1874, s. 115","Den ene hånd vasker den anden"],[214,1874,"UF%7CUF74","De unges Forbund, 3. utg. 1874, s. 59","lærepengene"],[20,1877,"SS%7CSSht","Samfundets støtter, hovedtekst etter 1. utg. 1877, s. 175","stå på egne ben"],[555,1877,"SS%7CSSht","Samfundets støtter, hovedtekst etter 1. utg. 1877, s. 207","Gammelt venskab ruster ikke"],[47,1882,"Fo%7CFoht","En folkefiende, hovedtekst etter 1. utg. 1882, s. 124","Alting med måde"],[655,1882,"Fo%7CFoht","En folkefiende, hovedtekst etter 1. utg. 1882, s. 37","sandhed kommer for dagen"],[48,1890,"HG%7CHGht","Hedda Gabler, hovedtekst etter 1. utg. 1890, s. 75","det siger sig da af sig selv"],[993,1890,"HG%7CHGht","Hedda Gabler, hovedtekst etter 1. utg. 1890, s. 33","gjorde opsigt med"],[23,1886,"Ro%7CRoht","Rosmersholm, hovedtekst etter 1. utg. 1886, første akt, før s. 37","vendepunkt i sit liv"],[569,1886,"Ro%7CRoht","Rosmersholm, hovedtekst etter 1. utg. 1886, s. 63","skik og brug"],[235,1884,"Vi%7CViht","Vildanden, hovedtekst etter 1. utg. 1884, s. 233","stå på en god fod med"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,"Henrik Ibsen, "+loc);assert.equal(r.url,"https://ibsen.uio.no/DRVIT_"+page+".html");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen kollasjon"));if(y===1874)assert.ok(r.evidence.includes("diplomatarisk tekstarkiv"));}
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="originalspråk i digital utgave").length,165);
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V40: Ibsen og Kielland, dokumenterte digitale tekststeder.
for(const [n,y,url,loc,quote] of [[88,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, 1885-utgaven, s. 208","kæm alle med den samme kam"],[152,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, 1885-utgaven, tredje handling, før s. 127","du har her det sidste ord"],[218,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, 1885-utgaven, før s. 198","lediggang er fandens pude"],[800,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, 1885-utgaven, s. 88","målt med slig en målestok"],[927,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, 1885-utgaven, femte handling, prosten etter folkets dom","Vox populi vox dei"],[45,1874,"https://ibsen.uio.no/DRVIT_UF%7CUF74.html","Henrik Ibsen, De unges Forbund, tredje utgave 1874, tredje akt, ved s. 117","Deres læst"],[799,1874,"https://ibsen.uio.no/DRVIT_PG%7CPG74.html","Henrik Ibsen, Peer Gynt, tredje utgave 1874, s. 122","Med samme norm De alting måler"],[106,1879,"https://ibsen.uio.no/DRVIT_Du%7CDuht.html","Henrik Ibsen, Et dukkehjem, HIS-hovedtekst etter førsteutgaven 1879, s. 170","hvad folk vil sige"],[217,1884,"https://ibsen.uio.no/DRVIT_Vi%7CViht.html","Henrik Ibsen, Vildanden, HIS-hovedtekst etter førsteutgaven 1884, s. 42","bygget på en løgn"],[954,1877,"https://ibsen.uio.no/DRVIT_SS%7CSSht.html","Henrik Ibsen, Samfundets støtter, HIS-hovedtekst etter førsteutgaven 1877, s. 12","på et hængende hår"],[232,1874,"https://ibsen.uio.no/DRVIT_F2%7CF2ht.html","Henrik Ibsen, Fru Inger til Østråt, HIS-hovedtekst etter 1874-trykket, s. 94","En god samvittighed er den bedste hovedpude"],[213,1874,"https://ibsen.uio.no/DRVIT_F2%7CF2ht.html","Henrik Ibsen, Fru Inger til Østråt, HIS-hovedtekst etter 1874-trykket, s. 149","Jeg vasker mine hænder"],[559,1884,"https://www.bokselskap.no/boker/fortuna/i","Alexander L. Kielland, Fortuna, førsteutgaven 1884, kapittel I, s. 13","den Tid, den Sorg"],[658,1884,"https://www.bokselskap.no/boker/fortuna/vi","Alexander L. Kielland, Fortuna, førsteutgaven 1884, kapittel VI, s. 97","det ligger dig i Blodet"],[87,1884,"https://www.bokselskap.no/boker/fortuna/iv","Alexander L. Kielland, Fortuna, førsteutgaven 1884, kapittel IV, s. 48","alt til sin Tid"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen kollasjon"));if(url.includes("bokselskap"))assert.ok(/OCR/.test(r.evidence));}
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V41: ordtak i argumentasjon, med avgrenset utgave- og OCR-status.
for(const [n,y,url,loc,quote] of [[4,1777,"https://no.wikisource.org/wiki/Smeden_og_Bageren","Johan Herman Wessel, Smeden og Bageren, verset før domsavsigelsen","Hvorved forbuden er, for Smed at rette Bager"],[22,1883,"https://www.bokselskap.no/boker/hanske/annen-handling","Bjørnstjerne Bjørnson, En hanske, annen handling, Fru Christensens replikk","Overmod står for fall."],[586,1884,"https://www.bokselskap.no/boker/fortuna/ii","Alexander L. Kielland, Fortuna, førsteutgave 1884, kapittel II, s. 18","om end ikke en Guldgrube, saa dog en god Forretning"],[131,1885,"https://www.ibsen.uio.no/DRVIT_Br%7CBr85.html","Henrik Ibsen, Brand, tiende utgave 1885, s. 112","sæt alt ej på det ene kort"],[426,1886,"https://runeberg.org/alksne/0029.html","Alexander L. Kielland, Sne, 1886-utgaven, s. 19","der maatte være Maade med alt!"],[558,1886,"https://no.wikisource.org/wiki/Side:Kielland_-_Samlede_V%C3%A6rker_2.djvu/471","Alexander L. Kielland, Sne, Samlede Værker bind 2, digital side 471; 1886-utgaven s. 120","at kaste Barnet ud med Vaskevandet"],[551,1895,"https://no.wikisource.org/wiki/%C3%86ventyri_paa_vandring","Moltke Moe, Æventyri paa vandring, særtrykk 1895, fortellingen om Kjeringi mot straumen","Gamall vane er vond aa venda"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen kollasjon"));}
assert.ok(points.get("time-004").text_review.evidence.includes("1777/1784"));
assert.ok(points.get("time-022").text_review.evidence.includes("1919–20"));
for(const n of [426,558])assert.ok(points.get("time-"+n).text_review.evidence.includes("krysskontrollert"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V42: original-language digital texts and a separately classified secondary quotation.
for(const [n,url,loc,quote] of [[652,"https://penelope.uchicago.edu/thayer/l/roman/texts/Sallust/pseudo/Oratio_ad_Caesarem%2A.html","Pseudo-Sallust, Ad Caesarem senem de re publica oratio 1.2, Loeb-utgaven, s. 444","fabrum esse suae quemque fortunae"],[339,"https://www.tha.de/~harsch/avi_fa33.html","Avianus, Fabulae XXXIII, vers 1–2, Bibliotheca Augustana","ovaque quae nidis aurea saepe daret"],[343,"https://jacklynch.net/Texts/piers.html","William Langland, Piers Plowman, B-prologen, omkring vers 178, Jack Lynchs undervisningstranskripsjon","have bounden the belle aboute the cattes nekke"],[288,"https://www.agnesscott.edu/english/troilusandcriseyde/book-two.html","Geoffrey Chaucer, Troilus and Criseyde, bok II, vers 867–868, Agnes Scott College","who that hath an hed of verre"],[577,"https://www.gutenberg.org/cache/epub/2403/pg2403-images.html","Johann Wolfgang von Goethe, Die Wahlverwandtschaften, del II, kapittel 2, digital tysk tekst","ein roter Faden durch das Ganze durchgeht"],[211,"https://ibsen.uio.no/DRVIT_KK%7CKK73.html","Henrik Ibsen, Kjærlighedens Komedie, tredje utgave 1873, s. 95","Snart «himlens rige» er en saga blot"],[21,"https://ibsen.uio.no/DRVIT_Du%7CDuht.html","Henrik Ibsen, Et dukkehjem, HIS-hovedtekst etter førsteutgaven 1879, tredje akt, s. 167","fra hånden og i munden"],[413,"https://proyectoscio.ucv.es/wp-content/uploads/2015/06/Bacon-Works7.pdf#page=245","Francis Bacon, Meditationes Sacrae, De Haeresibus (1597), The Works of Francis Bacon, bind VII, s. 241","nam et ipsa scientia potestas est"],[212,"https://ibsen.uio.no/DRVIT_H1%7CH173.html","Henrik Ibsen, Hærmændene på Helgeland, første versjon, andre utgave 1873, s. 97","Der var engang to unge hærmænd"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen fysisk kollasjon"));}
assert.equal(points.get("time-084").text_review.type,"sitat i sekundærkilde");
assert.ok(points.get("time-652").text_review.evidence.includes("indirekte antikk overlevering"));
assert.ok(points.get("time-343").text_review.evidence.includes("undervisningstranskripsjonen"));
assert.ok(points.get("time-413").text_review.evidence.includes("sidebildet lot seg ikke hente"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V43: faksimile og antikke originaltekster.
for(const [n,y,url,loc,quote] of [[369,1881,"https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/40","Ivar Aasen, Norske Ordsprog (1881), trykt s. 24, elska","Elsken ser inkje Lyte. — Elskug er blind."],[509,1881,"https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/56","Ivar Aasen, Norske Ordsprog (1881), trykt s. 40, gamall","Ein verd aldri for gamall til aa læra."],[510,1881,"https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/56","Ivar Aasen, Norske Ordsprog (1881), trykt s. 40, gamall","Den gamle er eldst."],[511,1881,"https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/56","Ivar Aasen, Norske Ordsprog (1881), trykt s. 40, galen","D’er inkje so galet, det ei er godt til eitkvart."],[512,1881,"https://no.wikisource.org/wiki/Side:Ivar_Aasen_-_Norske_Ordsprog.djvu/56","Ivar Aasen, Norske Ordsprog (1881), trykt s. 40, Gagn","Den som gjerer seg Gagn af sin Skade, er klok."],[703,1700,"https://ordnet.dk/mo/ordbog/Buldre","Matthias Moth, Moths Ordbog, oppslagsord Buldre (verb)","tomme tønder og tomme vogne buldrer mest"],[363,1845,"https://www.xn--grundtvigsvrker-7lb.dk/pdf/1845_808A_txt.pdf#page=38","N. F. S. Grundtvig, Danske Ordsprog og Mundheld (1845), nr. 1064, digital utgave s. 38","Hastværk er Lastværk"],[289,100,"https://plato-scroll.netlify.app/s/plut-moralia-2-e/","Plutark, Moralia, Regum et imperatorum apophthegmata 26.15 (Filip)","τὴν σκάφην σκάφην λέγοντας"],[340,100,"https://www.greekmythology.com/sources/plutarch/table-talk/2-questions-2-3","Plutark, Quaestiones convivales II.3.2 (636a)","περὶ τοῦ ᾠοῦ καὶ τῆς ὄρνιθος, ὁπότερον γένοιτο πρότερον αὐτῶν"],[342,100,"https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0614.tlg001.1st1K-grc2:1/","Babrius, Fabulae Aesopeae 47, Otto Crusius (utg. 1897), Perseus","ῥάβδους κατᾶξαι δεδεμένας σὺν ἀλλήλαις"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen kontroll av fysisk original"));}
for(const n of [369,509,510,511,512])assert.ok(points.get("time-"+n).text_review.evidence.includes("skannet bokside"));
assert.ok(points.get("time-289").text_review.evidence.includes("Reg. apophth. 26.15"));
assert.ok(points.get("time-342").text_review.evidence.includes("Oxford Classical Dictionary"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V44: direkte digitale historiske belegg med presis utgaveavgrensning.
for(const [n,y,url,loc,quote] of [[290,1542,"https://upload.wikimedia.org/wikipedia/commons/5/58/The_Apophthegmes_of_Erasmus_%28IA_cu31924027287014%29.pdf#page=199","Nicolas Udall, The Apophthegmes of Erasmus (1542), senere digitalisert utgave, Philippus nr. 14, trykt s. 189","to cal a spade by any other name then a spade"],[85,1873,"https://ibsen.uio.no/DRVIT_KG%7CKGht.html","Henrik Ibsen, Kejser og Galilæer, HIS-hovedtekst etter 1873-utgaven, s. 269","Platon selv har taget statens ror!"],[127,1873,"https://ibsen.uio.no/DRVIT_KK%7CKK73.html","Henrik Ibsen, Kjærlighedens Komedie, tredje utgave 1873, s. 128","slå i bordet til den hele verden"],[129,1874,"https://ibsen.uio.no/DRVIT_PG%7CPG74.html","Henrik Ibsen, Peer Gynt, tredje utgave 1874, s. 13","Men i nød skal kendes næsten."],[233,1874,"https://ibsen.uio.no/DRVIT_UF%7CUF74.html","Henrik Ibsen, De unges Forbund, tredje utgave 1874, s. 110","det, som ligger mig på tungen"],[219,1891,"https://www.kb.dk/e-mat/dod/130021687813-bw.pdf","Arne Garborg, Trætte Mænd, Aschehoug 1891, s. 90","slaa en Aften ihjel"],[220,1905,"https://www.gutenberg.org/cache/epub/15000/pg15000-images.html","George Santayana, The Life of Reason, bind I, kapittel XII, avsnitt Continuity necessary to progress","Those who cannot remember the past are condemned to repeat it."],[552,1906,"https://no.wikisource.org/wiki/Berre_ein_hund","Per Sivle, Berre ein hund, Sogor: ein bundel (1906), del IV","vanen er vond aa venda for baade folk og fe"],[160,1992,"https://www.virksommeord.no/talar/det-er-typisk-norsk-a-vaere-god","Gro Harlem Brundtland, nyttårstale 1. januar 1992, Virksomme ord, avsnitt om norsk næringsliv","Trenger vi et nytt slagord? Det er typisk norsk å være god."],[294,1992,"https://www.virksommeord.no/talar/det-er-typisk-norsk-a-vaere-god","Gro Harlem Brundtland, nyttårstale 1. januar 1992, Virksomme ord, avsnitt om velferdsnivå","Mange påstår at alt var så mye bedre før. Men, er det sant?"],[161,1994,"https://www.virksommeord.no/talar/det-ble-typisk-norsk-a-vaere-best","Gro Harlem Brundtland, regjeringens OL-mottakelse 27. april 1994, Virksomme ord, avsnitt om slagordet","Det ble typisk norsk å være best."]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,loc);assert.equal(r.url,url);assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke egen fysisk originalkollasjon"));}
for(const n of [219,290])assert.ok(points.get("time-"+n).text_review.evidence.toLowerCase().includes("sidebildet kunne ikke åpnes"));
for(const n of [160,294,161])assert.ok(points.get("time-"+n).text_review.evidence.includes("ikke kontrollert mot opptak"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);

// V45: Norwegian translations must not inflate the original-language count.
for(const [n,y,loc,quote] of [[222,1930,"Galaterne 6,7","det som et menneske sår, det skal han og høste"],[320,1930,"Apostlenes gjerninger 20,35","Det er saligere å gi enn å ta"],[502,1930,"Johannes 8,7","han kaste den første sten på henne"],[291,1978,"Matteus 25,29","For den som har, han skal få"],[851,1978,"Johannes 8,7","kan kaste den første steinen på henne"],[322,2011,"Ordspråkene 16,18","hovmod før fall"],[321,2024,"Apostlenes gjerninger 20,35","Det er saligere å gi enn å få"],[503,2024,"Johannes 8,7","kan kaste den første steinen på henne"]]){const p=points.get("time-"+n),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"oversettelse");assert.ok(r.location.includes(loc)&&r.evidence.includes(quote));assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes("fysisk utgave ikke kollasjonert"));if(y===1978)assert.ok(r.evidence.includes("1978/85")&&r.evidence.includes("ikke sikkert tilskrives"));}
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="oversettelse").length,8);

// V46: review types distinguish direct, mediated and modernised evidence.
for(const [n,type,location,url] of [[44,"originalspråk i digital utgave","Henrik Ibsen, Kongs-Emnerne, tredje utgave 1872, s. 111 og 151","https://ibsen.uio.no/DRVIT_KE%7CKE72.html"],[126,"sitat i sekundærkilde","Camilla Collett, Fortællinger (1861), s. 68, sitert i NAOB","https://naob.no/ordbok/syndebukk"],[19,"sitat i sekundærkilde","P. Chr. Asbjørnsen, Norske Folke-Eventyr (1866), s. 95, sitert i NAOB","https://naob.no/ordbok/f%C3%B8re_2"],[43,"sitat i sekundærkilde","P. Chr. Asbjørnsen, Norske Folke-Eventyr (1871), s. 4, sitert i NAOB","https://naob.no/ordbok/hjemme_1"],[6,"sitat i sekundærkilde","P. Chr. Asbjørnsen, Norske Folke- og Huldre-Eventyr (1879), s. 147, sitert i NAOB","https://naob.no/ordbok/jern"],[216,"sitat i sekundærkilde","Jonas Lie, Rutland (1880), s. 241, sitert i NAOB","https://naob.no/ordbok/orden"],[86,"sitat i sekundærkilde","Jonas Lie, Gaa paa! (1882), s. 173, sitert i NAOB","https://naob.no/ordbok/danse%2Better%2Bnoens%2Bpipe"],[25,"sitat i sekundærkilde","Jonas Lie, Faste Forland (1899), s. 12, sitert i NAOB","https://naob.no/ordbok/aldri"],[364,"modernisert gjengivelse","Asbjørnsen og Moe, Verden lønner ikke annerledes, Projekt Runeberg, Nedrelids tekst fra 1994","https://runeberg.org/folkeven/068.html"],[365,"modernisert gjengivelse","Asbjørnsen og Moe, Verden lønner ikke annerledes, Projekt Runeberg, Nedrelids tekst fra 1994","https://runeberg.org/folkeven/068.html"],[704,"sitat i sekundærkilde","Ivar Aasen, Norske Ordsprog (1881), sitert hos Hans A. Tvedt","https://klisjeer.no/2015/10/02/tomme-tonner-ramler-mest/"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,type);assert.equal(r.location,location);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence);}
assert.ok(points.get("time-044").text_review.evidence.includes("bryde alle broer af"));
assert.ok(points.get("time-043").text_review.url.endsWith("hjemme_1"));
assert.ok(points.get("time-365").text_review.evidence.includes("Tematisk parallell"));

// V47: new original-language checks and preservation of the earlier translation review.
for(const [id,location,url,quote] of [["time-101","Thukydid, Historia 1.22.4, H. S. Jones (utg. 1910, 1942-trykk), Perseus Digital Library","https://beta.perseus.tufts.edu/urn:cts:greekLit:tlg0003.tlg001.perseus-grc2:1.22.4/","τοιούτων καὶ παραπλησίων ἔσεσθαι"],["time-226","Alain de Lille, Liber Parabolarum, vers 488–489, Patrologia Latina 210 (1855), Corpus Corporum via Ancient Library","https://ancientlibrary.net/alan-of-lille-liber-parabolarum/2/","Mille uiae ducunt homines per saecula Romam"],["time-049","Jonas Lie, Trold. Ny Samling (1892), Lindelin, Bokselskap 2019","https://www.bokselskap.no/boker/trold2/lindelin","holde Tungen ret i Munden"]]){const p=points.get(id),r=p.text_review;assert.equal(r.type,"originalspråk i digital utgave");assert.equal(r.location,location);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote));}
assert.equal(points.get("time-101").text_review.previous_review.checked_at,"2026-12-12");
assert.ok(points.get("time-049").text_review.evidence.includes("1920–21"));

// V48: public primary texts form a distinct review class.
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="offentlig primærtekst").length,87);
for(const [n,loc,quote] of [[163,"NOU 1999:19, kap. 5, rettssikkerhet","folk flest"],[164,"NOU 2001:22, kap. 3, historisk drøfting av menneskeverdet","sette mennesket i sentrum"],[176,"St.meld. nr. 26 (2000–2001), Postens administrative prosesser (EAP)","optimalisere ressursbruken"],[458,"St.meld. nr. 39 (2000–2001), kap. 3, friluftsliv og kulturminner","leve i pakt med naturen"],[587,"St.meld. nr. 48 (2000–2001), kap. 1.1, eierstyring av NSB","være en attraktiv arbeidsplass"],[944,"Ot.prp. nr. 108 (2000–2001), kap. 9, elektronisk oppsigelse","med et tastetrykk"],[513,"NOU 2002:2, kap. 3, effektivitet og fordeling","stor kake"],[742,"NOU 2002:19, kap. 3.1.1 og figur 3.1","fra vugge til grav"],[177,"Forsvarsdepartementets mål og tiltak 2006, I2","skape synergier"],[456,"St.meld. nr. 23 (2005–2006), avsnitt om gjennomføring av europapolitikken","Å gå fra ord til handling"],[457,"NOU 2008:4, kap. 2.1","gå fra ord til handling"],[532,"NOU 2009:19, drøfting av figur 1.7","fattigdom avler fattigdom"],[535,"St.meld. nr. 10 (2008–2009), innledning","the business of business is business"],[831,"St.meld. nr. 10 (2008–2009), avsnitt om ansvarlige investeringer","best i klassen"],[178,"Meld. St. 18 (2011–2012), omtale av Posten Norge AS","Kontinuerlig forbedring"],[829,"Meld. St. 34 (2012–2013), kap. 4, innledning","ha et helhetlig perspektiv"],[168,"Prop. 1 S (2016–2017), avsnitt Det skal lønne seg å arbeide","det skal lønne seg å arbeide"],[183,"Prop. 40 L (2018–2019), kap. 7.4","digitalt førstevalg"],[184,"Meld. St. 22 (2018–2019), Dialog med markedet","gå i dialog"],[16,"NOU 2020:2, kap. 4.2, boks 4.4","Det grønne skiftet"],[814,"Innst. 248 S (2012–2013), kap. 7.1.1.3","Enige om å være uenige"],[169,"Stortinget 30. januar 2018, Steinar Reitens innlegg om hjelpemidler","sette mennesket i sentrum"],[616,"Stortinget 30. januar 2018, Steinar Reitens innlegg om hjelpemidler","Vi har alle et ansvar"],[370,"Stortinget 8. juni 2017, sak 10, Sveinung Stensland","Ting tar tid"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"offentlig primærtekst");assert.equal(r.location,loc);assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke første norske bruk"));}

// V49: each new public primary-text review has its own precise location and evidence.
for(const [n,loc,quote] of [[499,"NOU 2021:9, pkt. 1.2.1 og 3.2","den norske modellen"],[640,"NOU 2021:4, avsnitt om leverandører til fremtidens offentlige sektor","data er den nye oljen"],[17,"Prop. 120 S (2021–2022), jordbruksavtalen 16. mai, prosjektomtale","Bærekraft som konkurransefortrinn for norsk grøntsektor"],[498,"Statsministerens hilsen til DNTs landsmøte 2023, avsnitt om turkultur","Ut på tur, aldri sur"],[542,"Meld. St. 14 (2023–2024), kap. 10.1","mer for pengene"],[968,"Meld. St. 14 (2023–2024), kap. 10, avsnitt om Avinor","effektivisere driften"],[194,"Arbeidsgiverstrategi 2024–2027, punkt om læringskultur","kontinuerlig forbedring"],[441,"Digitaliserings- og forvaltningsdepartementet, nyhet 3. september 2024, overskrift","kan få store konsekvenser"],[979,"Ny lov om bærekraftige produkter, avsnitt om lovens hjemler","mer bærekraftig i alle ledd"],[170,"Statsministerens tale til Norsk Arbeidsmandsforbunds landsmøte 2023, Lønne seg å jobbe","det skal lønne seg å jobbe"],[193,"Meld. St. 18 (2022–2023), kap. 5, overskrift","Grønn omstilling og bærekraftsrisiko"],[123,"Meld. St. 4 (2024–2025), vedtak nr. 459 av 16. januar 2024","høste erfaringer"],[588,"Prop. 87 S (2023–2024), pkt. 7.2","være en attraktiv arbeidsplass"],[971,"Meld. St. 33 (2023–2024), pkt. 1.3","det skal lønne seg å jobbe"],[42,"Prop. 56 S (2024–2025), innledende omtale av kaffeavtalen","bærekraft i alle ledd"],[195,"Meld. St. 23 (2024–2025), kap. 5, avsnitt om nye teknologier","ta ut gevinster"],[198,"NOU 2025:1, pkt. 13.2.1 og mindretallsmerknad om etter- og videreutdanning","innenfor eksisterende rammer"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"offentlig primærtekst");assert.equal(r.location,loc);assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke første norske bruk"));}

// V50: exact source anchors and context preserved in new public-text reviews.
for(const [n,loc,quote] of [[187,"Prop. 1 S (2021–2022), kap. 6 og 6.1","effektivisere driften"],[440,"Pressemelding 7. februar 2022, overskrift og Emilie Enger Mehls uttalelse","kan få store konsekvenser"],[392,"Finansdepartementets omtale av OECD-rapporten, Vedums uttalelse (2022)","våge å prioritere tøffere"],[972,"Statsministerens tale på Arbeiderpartiets landsmøte (2025), avsnitt om fordeling","Det må lønne seg å jobbe"],[978,"Regjeringens klimastrategi for utenrikstjenesten 2025–2030, pkt. 3.3","Grønn omstilling"],[776,"Digitaliserings- og forvaltningsdepartementets pressemelding 20. juni 2025, overskrift","komme i mål"],[395,"Statsministerens innledning på folkemøte i Rjukan (2025), før avsnittet Trygg økonomisk styring","må vi se fremover, ikke bakover"],[521,"St.meld. nr. 39 (2006–2007), omtale av Stiftelsen Fritt Ord","den uredde bruk av det frie ord"],[859,"Skriftlig spørsmål fra Odd Einar Dørum, brev 15. desember 2000, begrunnelse","sparke ballen videre"],[924,"Budsjettinnstilling 2001–2002, pkt. 3.2.1.2, komitémerknad","Min frihet slutter der din begynner"],[926,"Budsjettinnstilling 2004–2005, pkt. 4.2.1, komitémerknad","Min frihet slutter der din begynner"],[756,"Stortinget 23. november 2005, ordinær spørretime, spørsmål 22, Øystein Djupedals svar","Alle vet at"],[795,"Stortinget 10. mai 2006, ordinær spørretime, spørsmål 10, Liv Signe Navarsetes svar","Så enkelt er det"],[524,"Stortinget 5. mars 2008, ordinær spørretime, spørsmål 24","gå på akkord med sine egne etiske prinsipper"],[375,"Innst. 14 S (2012–2013), pkt. 2.1.1, familiepolitikk","Tallene taler for seg selv"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"offentlig primærtekst");assert.equal(r.location,loc);assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke første norske bruk"));}
assert.ok(!points.get("time-379").text_review);

// V51: 18 verified public text locations, including negative and contested forms.
for(const [n,loc,quote] of [[374,"Stortinget 21. februar 2017, Ivar Odnes, debatt om PISA","Alarmklokkene ringer ofte"],[788,"Stortinget 7. mai 2018, sak 3, Eirik Faret Sakariassen og etterfølgende innlegg","alle skal gjøre sin plikt og kreve sin rett"],[186,"Skriftlig spørsmål 16. juni 2020, Katrine Boel Gregussen, begrunnelse","algoritmer er ikke nøytrale og objektive"],[454,"Stortinget 18. juni 2020, E18-debatten, avsnitt om kompromisser","politikk er det muliges kunst"],[789,"Stortinget 15. desember 2021, sak 7, innlegg om kriminalpolitikk","Det er ingen tilfeldighet at"],[449,"Stortinget 6. desember 2022, sak 19, innlegg om forsvarsindustriens FoU","en krone spart er en krone tjent"],[757,"Stortinget 1. juni 2022, sak 2, gjengitt kommentar om monarki","Ingen med vettet i behold ville finne på"],[775,"Stortinget 14. juni 2022, jordverndebatten, Marie Sneve Martinussens innlegg","reise en viktig problemstilling"],[171,"Stortinget 4. oktober 2023, trontaledebatten, Åse Kristin Ask Bakke","Vi må ta ansvar"],[172,"Stortinget 1. februar 2023, ordinær spørretime, spørsmål 3, Helge Orten","vi må skape før vi kan dele"],[937,"Stortinget 5. januar 2023, sak 7, innlegg om egenandeler","kjemper for den lille mann"],[987,"Stortinget 5. juni 2024, sak 10, kjernekraftdebatt","stå på feil side av historia"],[174,"Stortinget 19. desember 2025, sak 6, Erlend Larsens innlegg","Vi må skape før vi kan dele"],[197,"Nord-Jæren interkommunale politiske råd, innspill til Kommunekommisjonen 24. september 2025","lavthengende frukter"],[400,"Stortinget 13. oktober 2025, trontaledebatten, innlegg om samarbeid","det er mer som samler oss enn som skiller oss"],[850,"Skriftlig spørsmål, qnid 100050, begrunnelse om vintervedlikehold 2025","Det er logisk og helt naturlig"],[940,"Stortinget 26. mai 2025, sak 13, eldreomsorgsdebatt","Dette handler ikke om ideologi, det handler om frihet og verdighet"],[175,"Utenriksdepartementet, Mona Juul går av som ambassadør, Eides uttalelse","Vi tar dette på største alvor"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(r.type,"offentlig primærtekst");assert.equal(r.location,loc);assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke første norske bruk"));}
assert.ok(points.get("time-186").text_review.evidence.includes("Negert flertallsform"));
assert.ok(points.get("time-174").text_review.evidence.includes("tre ganger"));
assert.ok(!points.get("time-536").text_review);

// V52: direct 2026 source checks with exact wording and explicit limits.
for(const [n,loc,quote] of [[399,"Stortinget 10. februar 2026, sak 1, boligpolitisk replikkveksling","Vi må kunne ha to tanker i hodet samtidig"],[455,"Stortinget 5. februar 2026, Marie Sneve Martinussens innlegg om Melkøya","politikk er det muliges kunst"],[466,"Stortinget 11. november 2026, avsnitt om større investeringer","må noen ta regningen"],[480,"Stortinget 28. mai 2026, helseministerens svar om helseforetakets eksterne gjennomgang","vi skal ha tillit til den prosessen"],[493,"Arbeidsprogrammet for EU- og EØS-saker 2026, kapittel 2","En ny æra for europeisk forsvar og sikkerhet"],[522,"Statsministerens åpningstale på Bokdagen, avsluttende resonnement","Boken og det frie ord er et bærende premiss for sivilisasjon."],[539,"Stortinget 2. desember 2026, sak 1, Erlend Larsens innlegg","næringsliv som vokser og skaper arbeidsplasser og skatteinntekter"],[547,"Stortinget 1. juni 2026, sak 6, Arbeiderpartiets innlegg","Tillit må fortjenes"],[632,"Stortinget undervisning, Hva er Grunnloven?, innledning og avslutning, oppdatert 30. september 2026","demokratiets spilleregler"],[835,"Regjeringen.no, Kampen for et fritt Ukraina, avsluttende avsnitt","Nordmenn er et fredselskende folk"],[923,"Regjeringen.no, Forventer tiltak etter Meta-forliket i USA, 12. september 2026","Barns trygghet må komme først."],[973,"Regjeringen.no, Endrer skolehverdagen for de yngste, avsnitt om skjermbruk","trekke i bremsen for de minste barna"],[991,"Regjeringen.no, Kontaktkonferansen 2026, avsluttende avsnitt","gå inn i historiebøkene"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,2026);assert.equal(r.type,"offentlig primærtekst");assert.equal(r.location,loc);assert.equal(r.url,p.sources[0].url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("ikke første norske bruk"));}
assert.ok(points.get("time-466").text_review.evidence.includes("ta i stedet for betale"));
assert.ok(points.get("time-632").text_review.evidence.includes("siste oppdatering"));
assert.ok(points.get("time-835").text_review.evidence.includes("ikke Gerhardsens originaltale"));

// V53: historical retellings are distinct from original-language checks.
for(const [n,y,type,loc,url,quote] of [[53,1917,"originalspråk i digital utgave","Knut Hamsun, Markens grøde, første del, 14. tusende (1917), s. 10","https://www.gutenberg.org/cache/epub/43724/pg43724-images.html","«Nød gjør opfindsom»"],[133,1917,"originalspråk i digital utgave","Knut Hamsun, Markens grøde, første del, 14. tusende (1917), s. 171","https://www.gutenberg.org/cache/epub/43724/pg43724-images.html","«ikke bære Nag til denne Smaaskryter og Lathans»"],[418,1911,"originalspråk i digital utgave","Sigrid Undset, Jenny, annet opplag (1911), samtalen mellom Helge Gram og Jenny om hennes avreise","https://www.gutenberg.org/cache/epub/32245/pg32245-images.html","«Saan kastet alle broer av»"],[344,1919,"historisk gjenfortelling","The Aesop for Children, Rand McNally 1919, The Goose and the Golden Egg, s. 66–67","https://www.gutenberg.org/cache/epub/19994/pg19994-images.html","The Goose and the Golden Egg"],[345,1919,"historisk gjenfortelling","The Aesop for Children, Rand McNally 1919, Belling the Cat, s. 15","https://www.gutenberg.org/cache/epub/19994/pg19994-images.html","Who will bell the Cat?"],[346,1919,"historisk gjenfortelling","The Aesop for Children, Rand McNally 1919, The Bundle of Sticks, s. 20–21","https://www.gutenberg.org/cache/epub/19994/pg19994-images.html","In unity is strength."]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,type);assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote));}
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="historisk gjenfortelling").length,3);
assert.ok(points.get("time-133").text_review.evidence.includes("storskryter"));
assert.ok(points.get("time-418").text_review.evidence.includes("kaste, ikke brenne"));

// V54: distinguish original text, mediated citation and source discrepancy.
for(const [n,y,type,loc,url,quote] of [[231,1865,"originalspråk i digital utgave","Hans H. Schulze, Fra Lofoten og Solør, Fra Lofoten, s. 45","https://www.bokselskap.no/boker/lofotensolor/lofoten","denne Guldgrube"],[151,1865,"originalspråk i digital utgave","Hans H. Schulze, Fra Lofoten og Solør, Forliset, s. 70","https://www.bokselskap.no/boker/lofotensolor/lofoten","Blankofuldmagt til at opnævne Andre"],[689,1926,"originalspråk i digital utgave","Regine Normann, Nye eventyr, Risen i Blåberget, s. 48","https://www.bokselskap.no/boker/nyeeventyr/risen-i-blaberget","Det var en gang en mann og en kone som hadde tre døtre"],[46,1877,"sitat i sekundærkilde","Arne Garborg, Den ny-norske Sprog- og Nationalitetsbevægelse, s. 9, sitert i NAOB","https://naob.no/ordbok/slakte","slagte og anrette"],[108,1905,"sitat i sekundærkilde","Christian Koren-Wiberg, Janicke Woltmann, s. 114, sitert i NAOB","https://naob.no/ordbok/gull_2","Det var i denne stund dog bedre end tausheds guld!"],[237,1908,"sitat i sekundærkilde","Knut Hamsun, Rosa, s. 176, sitert i NAOB","https://naob.no/ordbok/flyge","timen flyver saa fort"],[585,1879,"sitat i sekundærkilde","P. Chr. Asbjørnsen, Norske Folke- og Huldre-Eventyr, s. 264, sitert i NAOB","https://naob.no/ordbok/gullgruve","denne guldgrube for hans ideer"],[209,1831,"sitat i sekundærkilde","Halfdan Kjerulf, Av hans efterladte papirer 1831–1847, s. 131, sitert i NAOB","https://naob.no/ordbok/linje_1","læste vi mer mellem end i linierne"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,type);assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote));}
assert.equal(timeline.entries.filter(e=>e.text_review?.type==="sitat i sekundærkilde").length,99);
assert.ok(points.get("time-024").note.includes("ikke ordtaket om små gryter")&&!points.get("time-024").text_review);
assert.ok(points.get("time-672").note.includes("ikke et uavhengig datert tekstbelegg")&&!points.get("time-672").text_review);

// V55: direct original texts versus mediated dictionary citations.
for(const [n,y,type,loc,url,quote] of [[907,1917,"originalspråk i digital utgave","Knut Hamsun, Markens grøde, anden del, 14. tusende (1917), s. 222–223","https://www.gutenberg.org/cache/epub/43725/pg43725-images.html","gaa i Takt med Livet"],[579,1914,"originalspråk i digital utgave","Sigrid Undset, Vaaren, s. 230, Bokselskap, PDF-side 123","https://www.bokselskap.no/wp-content/themes/bokselskap2/tekster/pdf/vaaren.pdf#page=123","resikere alt paa ett kort"],[236,1902,"sitat i sekundærkilde","Hans E. Kinck, Doktor Gabriel Jahr, s. 18, sitert i NAOB","https://naob.no/ordbok/liv","gaat i livets skole"],[51,1903,"sitat i sekundærkilde","Otto Sverdrup, Nyt Land II, s. 285, sitert i NAOB","https://naob.no/ordbok/blod","faaet blod paa tand"],[107,1903,"sitat i sekundærkilde","Hans E. Kinck, Naar Kærlighed dør, s. 281, sitert i NAOB","https://naob.no/ordbok/storm","reise sensationens storm i pressen"],[580,1911,"sitat i sekundærkilde","Øvre Richter Frich, De knyttede næver, s. 43, sitert i NAOB","https://naob.no/ordbok/rygg","han hadde ryggen fri"],[52,1912,"sitat i sekundærkilde","Ove Arthur Ansteinsson, Det røde vælde, s. 229, sitert i NAOB","https://naob.no/ordbok/melkeku","deres melkeko en dag holder op å melke"],[109,1912,"sitat i sekundærkilde","Ove Arthur Ansteinsson, Det røde vælde, s. 228, sitert i NAOB","https://naob.no/ordbok/eple","bite ganske anderledes i det sure æble"],[566,1914,"sitat i sekundærkilde","Øvre Richter Frich, De sorte gribbe, s. 26, sitert i NAOB","https://naob.no/ordbok/lest_2","en skomaker skal bli ved sin læst"],[90,1916,"sitat i sekundærkilde","H. Wiers-Jenssen, Krøniker fra den gamle By, s. 8, sitert i NAOB","https://naob.no/ordbok/maskineri","nødvendige hjul i familjelivets maskineri"],[110,1916,"sitat i sekundærkilde","Hans E. Kinck, Renæssansemennesker, s. 168, sitert i NAOB","https://naob.no/ordbok/kinn","vender det andet kind til"],[565,1916,"sitat i sekundærkilde","H. Wiers-Jenssen, Krøniker fra den gamle By, s. 105, sitert i NAOB","https://naob.no/ordbok/mel_1","rent mel baade i sin mølle og i sin pose"],[240,1920,"sitat i sekundærkilde","Johan Falkberget, Bør Børson jr., s. 2, sitert i NAOB","https://naob.no/ordbok/grepa","et grepa godt hode"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,type);assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote));if(type==="sitat i sekundærkilde")assert.ok(r.evidence.includes("originalutgaven ikke kontrollert"));}
assert.ok(points.get("time-579").text_review.evidence.includes("sidebilde kontrollert"));
for(const n of [566,565])assert.ok(points.get("time-"+n).text_review.evidence.includes("ustabil"));

// V56: new checks and preservation of previous homonym reviews.
for(const [n,y,type,loc,url,quote] of [[135,1925,"originalspråk i digital utgave","Oskar Braaten, Den store barnedåpen, s. 99, Bokselskap 2015, PDF-side 64","https://www.bokselskap.no/wp-content/themes/bokselskap2/tekster/pdf/barnedaapen.pdf#page=64","stiller sig ved døren med luen i hånden"],[963,1916,"sitat i sekundærkilde","Sfinx, Sjales og andre, s. 44, sitert i NAOB","https://naob.no/ordbok/sin_2","menn i sin beste alder ser man sjelden"],[155,1925,"sitat i sekundærkilde","Vilhelm Krag, Baldevin, s. 37, sitert i NAOB","https://naob.no/ordbok/%C3%B8re_3","saamæn nok holde dig i ørene"],[56,1926,"sitat i sekundærkilde","Cora Sandel, Alberte og Jakob, s. 172, sitert i NAOB","https://naob.no/ordbok/blod","det er altid tykkere end vand"],[241,1928,"sitat i sekundærkilde","Erling Winsnes, Strandhugg, s. 102, sitert i NAOB","https://naob.no/ordbok/naturlov","det er ikke naturens lov"],[554,1928,"sitat i sekundærkilde","Helge Krog, Blåpapiret, s. 30, sitert i NAOB","https://naob.no/ordbok/ruste_1","gammel kjærlighet ruster som bekjendt ikke"],[560,1928,"sitat i sekundærkilde","Erling Winsnes, Strandhugg, s. 101, sitert i NAOB","https://naob.no/ordbok/sommer","han gjør ingen sommer"],[584,1928,"sitat i sekundærkilde","Erling Winsnes, Strandhugg, s. 120, sitert i NAOB","https://naob.no/ordbok/melkeku","pavekirkens fornemste melkeko"],[951,1928,"sitat i sekundærkilde","Vilhelm Krag, Heirefjæren, s. 214, sitert i NAOB","https://naob.no/ordbok/grever","jeg var kommet i grevens tid"],[57,1929,"sitat i sekundærkilde","Johan Bojer, Folk ved sjøen, s. 48, sitert i NAOB","https://naob.no/ordbok/st%C3%B8yd","vilde ikke ta støiten riktig enda"]]){const p=points.get("time-"+String(n).padStart(3,"0")),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,type);assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote));if(type==="sitat i sekundærkilde")assert.ok(r.evidence.includes("originalutgaven ikke kontrollert"));}
assert.ok(points.get("time-135").text_review.evidence.includes("konkrete gest"));
assert.equal(points.get("time-565").text_review.previous_review.url,"https://naob.no/ordbok/mel_2");
assert.equal(points.get("time-566").text_review.previous_review.url,"https://naob.no/ordbok/lest_3");

// V57: dated mediated citations, no change to historical dates or source classification.
for(const [id,y,loc,url,quote] of [["time-078",1929,"A-magasinet 23.02.1929, s. 13, Kristofer Visted, sitert i NAOB","https://naob.no/ordbok/mynt","slått mynt på den"],["time-137",1929,"A-magasinet 30.03.1929, s. 9, sitert i NAOB","https://naob.no/ordbok/hjerne","på hjernen"],["time-674",1929,"Ronald Fangen, Nogen unge mennesker, s. 89, sitert i NAOB","https://naob.no/ordbok/skoen","skoen trykker"],["time-686",1929,"Arbeiderbladet 1929/255/1/2–4, sitert i NAOB","https://naob.no/ordbok/blott","snart en saga blot"],["time-008",1930,"Morgenbladet 1930/10/1/6, sitert i NAOB","https://naob.no/ordbok/sekk","baade i pose og i sæk"],["time-079",1930,"A-magasinet 01.11.1930, s. 12, sitert i NAOB","https://naob.no/ordbok/skr%C3%A5plan","på skråplanet"],["time-661",1930,"Morgenbladet 1930/53/4/2, sitert i NAOB","https://naob.no/ordbok/melkeku","en melkeko for partiet"],["time-242",1931,"Nationen 1931/59/4/2, sitert i NAOB","https://naob.no/ordbok/skru_2","skrues årtier tilbake"],["time-928",1931,"Aksel Sandemose, En sjømann går i land, s. 254, sitert i NAOB","https://naob.no/ordbok/vox_populi","høre vox populi"],["time-138",1932,"Morgenbladet 1932/507/11/2, sitert i NAOB","https://naob.no/ordbok/syndebukk","blir gjort til syndebukk"],["time-959",1932,"Arbeiderbladet 1932/108/4/4, sitert i NAOB","https://naob.no/ordbok/lit_2","reddet sig ut i siste liten"],["time-994",1932,"Nationen 1932/44/3/3, sitert i NAOB","https://naob.no/ordbok/oppsikten","vakt en voldsom opsikt"],["time-139",1933,"Morgenbladet 1933/338/10/1, sitert i NAOB","https://naob.no/ordbok/r%C3%B8d","går som en rød tråd"],["time-156",1933,"Aftenposten 1933/252/4/2, sitert i NAOB","https://naob.no/ordbok/heve","hevet over kritikk"],["time-576",1933,"Dagbladet 1933/60/7/6, sitert i NAOB","https://naob.no/ordbok/vepsebol","hånden stukket i hvepsebolet"],["time-030",1934,"Dagbladet 1934/301/11/3, sitert i NAOB","https://naob.no/ordbok/kl%C3%A6r","klær skaper folk"],["time-077",1934,"Erling Winsnes, Sagadagen gryr, s. 173, sitert i NAOB","https://naob.no/ordbok/tveegget","et tveegget sverd"],["time-059",1935,"Bergens Tidende 16.03.1935, s. 16, sitert i NAOB","https://naob.no/ordbok/lass","drog lasset sammen"],["time-140",1935,"Aftenposten 1935/526/1/3, sitert i NAOB","https://naob.no/ordbok/skulder","møtt en kold skulder"],["time-092",1936,"Arbeiderbladet 30.04.1936, s. 2, sitert i NAOB","https://naob.no/ordbok/hest","ride på to hester samtidig"],["time-660",1937,"Ernst Orvil, Hvit uro, s. 111, sitert i NAOB","https://naob.no/ordbok/gass","for full gass"],["time-243",1932,"Dagbladet 1932/270/3/2, sitert i NAOB","https://naob.no/ordbok/kl%C3%B8dd","sig fortvilet i hodet"],["time-141",1938,"Sonja Henie, Mitt livs eventyr, s. 66, sitert i NAOB","https://naob.no/ordbok/takknemlighetsgjeld","står i takknemlighetsgjeld"],["time-667",1939,"Max Mauser, En hai følger båten, s. 115, sitert i NAOB","https://naob.no/ordbok/takknemlighetsgjeld","stod i takknemlighetsgjeld"],["time-244",1938,"Herman Wildenvey, Den nye rytmen, s. 264, sitert i NAOB","https://naob.no/ordbok/utakk","utakk er verdens lønn"],["time-582",1939,"Cora Sandel, Bare Alberte, s. 244, sitert i NAOB","https://naob.no/ordbok/hjerne","fått lesning på hjernen"],["time-060",1938,"Nationen 1938/67/2/4, sitert i NAOB","https://naob.no/ordbok/storm","tar publikum med storm"],["time-684",1937,"Eivind Berggrav, Spenningens land, s. 32, sitert i NAOB","https://naob.no/ordbok/tid","alt til sin tid og på sitt sted"]]){const p=points.get(id),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"sitat i sekundærkilde");assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("originalutgaven ikke kontrollert"));}
assert.ok(points.get("time-660").text_review.evidence.includes("dokumenterer ikke overført bruk"));
assert.ok(points.get("time-928").text_review.evidence.includes("ikke norsk oversettelsesbelegg"));
assert.ok(!points.get("time-111").text_review&&!points.get("time-058").text_review);

// V58: distinguish literal, figurative and mediated evidence; preserve historical records.
for(const [id,y,loc,url,quote] of [["time-031",1941,"Gabriel Scott, Sommeren, s. 190, sitert i NAOB","https://naob.no/ordbok/tr%C3%A5d","mistet tråden"],["time-578",1941,"Aftenposten 1941/271/3/3, sitert i NAOB","https://naob.no/ordbok/tr%C3%A5d","trakk i tråder"],["time-659",1947,"Aftenposten 1947/245/1/1, sitert i NAOB","https://naob.no/ordbok/tr%C3%A5d","trekker i trådene"],["time-112",1942,"Paul Lorck Eidem, En herre på nye veier, s. 88, sitert i NAOB","https://naob.no/ordbok/gammel","De gamle er eldst"],["time-061",1945,"Verdens Gang 12.07.1945, s. 2, sitert i NAOB","https://naob.no/ordbok/ende_2","få endene til å møtes"],["time-583",1946,"Verdens Gang 11.10.1946, s. 8, sitert i NAOB","https://naob.no/ordbok/ende_2","få endene til å møtes"],["time-245",1945,"Solvejg Eriksen, Hele Norges Lalla, s. 63, sitert i NAOB","https://naob.no/ordbok/halvdel","sin bedre halvdel"],["time-062",1946,"Nordlys 12.10.1946, s. 3, sitert i NAOB","https://naob.no/ordbok/lass","dra lasset sammen"],["time-142",1946,"Verdens Gang 07.03.1946, s. 2, sitert i NAOB","https://naob.no/ordbok/b%C3%B8lgelengde","bringe Stortinget på bølgelengde"],["time-143",1947,"Verdens Gang 19.05.1947, s. 7, sitert i NAOB","https://naob.no/ordbok/nede","nede for telling"],["time-957",1947,"Aftenposten 1947/58/1/1–2, sitert i NAOB","https://naob.no/ordbok/Tolv","fem på tolv"],["time-010",1948,"Verdens Gang 20.07.1948, s. 3, sitert i NAOB","https://naob.no/ordbok/likfett","de gode, gamle dager"],["time-246",1948,"Amalie Christie, Mennesket og musikken, s. 100, sitert i NAOB","https://naob.no/ordbok/hjerte_2","sine hjerter for Beethoven"],["time-247",1948,"Amalie Christie, Mennesket og musikken, s. 171, sitert i NAOB","https://naob.no/ordbok/liv","livets harde skole"],["time-032",1949,"Cora Sandel, Figurer på mørk bunn, s. 140, sitert i NAOB","https://naob.no/ordbok/rygg","får Tyskland ryggen fri"],["time-093",1949,"Aksel Sandemose, Alice Atkinson og hennes elskere, s. 149, sitert i NAOB","https://naob.no/ordbok/hest","sette seg på den høye hest"],["time-571",1949,"Johan Borgen, Jenny og påfuglen, s. 46, sitert i NAOB","https://naob.no/ordbok/skru_2","all tid var skrudd tilbake"],["time-113",1950,"Aksel Sandemose, Eventyret fra kong Rhascall den syttendes tid om en palmegrønn øy, s. 138, sitert i NAOB","https://naob.no/ordbok/mel_1","ikke hadde rent mel i posen"],["time-144",1950,"Verdens Gang 08.06.1950, s. 7, sitert i NAOB","https://naob.no/ordbok/l%C3%B8gn","en bevisst hvit løgn"],["time-259",1950,"Den Norske Turistforenings årbok 1950, s. 42, sitert i NAOB","https://naob.no/ordbok/hjerte_2","til sitt hjerte"],["time-260",1951,"Sigurd Hoel, Jeg er blitt glad i en annen, s. 314, sitert i NAOB","https://naob.no/ordbok/nese_1","se lenger enn nesen rekker"],["time-683",1951,"Harald Noreng, Christian Braunmann Tullin, s. 112, sitert i NAOB","https://naob.no/ordbok/kompass","naturens lov"],["time-094",1952,"Jens Bjørneboe, Før hanen galer, s. 195, sitert i NAOB","https://naob.no/ordbok/elfenbenst%C3%A5rn","sperre ham inne i et elfenbenstårn"],["time-675",1952,"Sigurd Hoel, Tanker mellom barken og veden, s. 266, sitert i NAOB","https://naob.no/ordbok/skoen","merker iallfall hvor skoen trykker"],["time-676",1952,"Aimée Sommerfelt, Bare en jentunge?, s. 73, sitert i NAOB","https://naob.no/ordbok/nese_1","ikke tenker lenger enn sin egen nese"],["time-680",1953,"Torborg Nedreaas, Stoppested, s. 11, sitert i NAOB","https://naob.no/ordbok/elfenbenst%C3%A5rn","leve i fred i mitt elfenbenstårn"],["time-261",1954,"Bergens Tidende 21.09.1954, s. 4, sitert i NAOB","https://naob.no/ordbok/airconditioning","forut for sin tid"],["time-933",1954,"Agnar Mykle, Lasso rundt fru Luna, s. 236, sitert i NAOB","https://naob.no/ordbok/sjel","solgt sin sjel"],["time-063",1955,"Morgenavisen 12.07.1955, s. 1, sitert i NAOB","https://naob.no/ordbok/gress","Gresset er alltid grønnere"],["time-692",1955,"Liv Balstad, Nord for det øde hav, s. 282, sitert i NAOB","https://naob.no/ordbok/tidsskille","sette tidsskille"],["time-572",1956,"Johan Borgen, De mørke kilder, s. 92–93, sitert i NAOB","https://naob.no/ordbok/n%C3%A6rmest","Var ikke enhver seg selv nærmest"],["time-033",1957,"VG 1957/23/43/1, sitert i NAOB","https://naob.no/ordbok/jorde_2","ute på jordet"],["time-262",1957,"Kristian Kristiansen, Jesper Nattmann, s. 236, sitert i NAOB","https://naob.no/ordbok/adel","adel forplikter"],["time-574",1957,"Knut Erik Tranøy, Thomas av Aquino som moralfilosof, s. 14, sitert i NAOB","https://naob.no/ordbok/tveegget","et tveegget sverd"],["time-263",1958,"Aftenposten 1958/149/3/3, sitert i NAOB","https://naob.no/ordbok/odds","store odds imot seg"],["time-034",1960,"Kristian Kristiansen, Jomfru Lide, s. 268, sitert i NAOB","https://naob.no/ordbok/mye","mye vil ha mer"]]){const p=points.get(id),r=p.text_review;assert.equal(p.year,y);assert.equal(r.type,"sitat i sekundærkilde");assert.equal(r.location,loc);assert.equal(r.url,url);assert.equal(r.checked_at,"2026-12-13");assert.ok(r.evidence.includes(quote)&&r.evidence.includes("originalutgaven ikke kontrollert"));}
assert.ok(points.get("time-032").text_review.evidence.includes("ikke betydning 2"));
assert.ok(points.get("time-143").text_review.evidence.includes("Konkret boksing"));
assert.ok(points.get("time-010").text_review.evidence.includes("Ironisk"));
assert.equal(timeline.entries.length,1000);assert.equal(timeline.journeys.length,187);assert.equal(timeline.families.length,20);
