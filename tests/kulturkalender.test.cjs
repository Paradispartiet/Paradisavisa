"use strict";const {test}=require("node:test");const assert=require("node:assert/strict");const {filterEvents,osloDate,safeUrl,plusDays,districtOptions,UNKNOWN_DISTRICT,formatPrice}=require("../kulturkalender.js");const data=require("../data/kulturkalender.json");const fs=require("node:fs");test("unike ID-er og kilde",()=>{assert.equal(new Set(data.events.map(e=>e.id)).size,data.events.length);for(const e of data.events){assert.ok(safeUrl(e.url));assert.ok(e.source&&e.checked&&data.categories.includes(e.category));assert.match(e.date,/^\d{4}-\d{2}-\d{2}$/);assert.ok(e.time===null||/^\d{2}:\d{2}$/.test(e.time));assert.ok(e.price===null||(Number.isFinite(e.price)&&e.price>=0))}});test("Oslo dato ved midnatt",()=>assert.equal(osloDate(new Date("2026-12-13T23:30:00Z")),"2026-12-14"));test("periode og passerte datoer",()=>{assert.equal(plusDays("2026-12-31",1),"2027-01-01");const sample=[{date:"2026-12-14",time:"12:00"},{date:"2026-12-15",time:"14:00"},{date:"2026-12-15",time:"10:00"},{date:"2026-12-16",time:null}];assert.deepEqual(filterEvents(sample,{today:"2026-12-15",period:"1"}),[sample[2],sample[1]]);assert.deepEqual(filterEvents(sample,{today:"2026-12-15",period:"all"}),[sample[2],sample[1],sample[3]]);assert.equal(filterEvents(sample,{today:"2026-12-17",period:"all"}).length,0)});test("kategori, by og søk",()=>{const sample=[{id:"a",title:"Snøfall",date:"2026-12-14",time:"10:00",city:"Oslo",category:"Litteratur"},{id:"b",title:"Snøfall",date:"2026-12-14",time:"11:00",city:"Bergen",category:"Teater"},{id:"c",title:"Dikt",date:"2026-12-14",time:"12:00",city:"Oslo",category:"Litteratur"},{id:"d",title:"Snøfall",date:"2026-12-12",time:"12:00",city:"Oslo",category:"Litteratur"}];const opts={today:"2026-12-13",period:"all"};const ids=events=>events.map(e=>e.id);assert.deepEqual(ids(filterEvents(sample,{...opts,category:"Litteratur"})),["a","c"]);assert.deepEqual(ids(filterEvents(sample,{...opts,city:"Bergen"})),["b"]);assert.deepEqual(ids(filterEvents(sample,{...opts,query:"SNØFALL"})),["a","b"]);assert.deepEqual(ids(filterEvents(sample,{...opts,category:"Litteratur",city:"Oslo",query:"SNØFALL"})),["a"]);assert.deepEqual(ids(filterEvents(sample,{...opts,city:"Trondheim"})),[]);const expected=data.events.filter(e=>e.category==="Litteratur"&&e.date>=opts.today).map(e=>e.id).sort();assert.ok(expected.length>0);assert.deepEqual(ids(filterEvents(data.events,{...opts,category:"Litteratur"})).sort(),expected)});test("sikker lenke",()=>{assert.equal(safeUrl("javascript:alert(1)"),null);assert.equal(safeUrl("http://example.org"),null)});test("navigasjon og delte data",()=>{const i=fs.readFileSync("index.html","utf8");for(const f of ["paradisoslo.html","kulturkalender.html"]){assert.ok(i.includes('href="'+f+'"'));assert.ok(fs.readFileSync(f,"utf8").includes('src="kulturkalender.js"'))}});

test("gratis, utsolgt og flere forestillinger er eksplisitte",()=>{assert.ok(data.events.filter(e=>e.price===0).length>=9);assert.equal(data.events.filter(e=>e.title==="Nøtteknekkeren"&&e.status==="utsolgt").length,9)});

test("gratisfilter og skjul utsolgte",()=>{const opts={today:"2026-12-13",period:"all"};const sample=[{id:"free",date:opts.today,price:0,status:"planlagt",district:"Sentrum"},{id:"unknown",date:opts.today,price:null,status:"planlagt",district:"Bjerke"},{id:"paid",date:opts.today,price:100,status:"planlagt",district:"Sentrum"},{id:"sold",date:opts.today,price:0,status:"utsolgt",district:"Sentrum"},{id:"cancelled",date:opts.today,price:0,status:"avlyst",district:"Bjerke"}];const ids=a=>a.map(e=>e.id);assert.deepEqual(ids(filterEvents(sample,{...opts,priceFilter:"free"})),["free","sold","cancelled"]);assert.deepEqual(ids(filterEvents(sample,{...opts,availability:"planned"})),["free","unknown","paid"]);assert.deepEqual(ids(filterEvents(sample,{...opts,query:"Sentrum"})),["free","paid","sold"]);assert.deepEqual(ids(filterEvents(sample,{...opts,priceFilter:"free",availability:"planned",query:"Sentrum"})),["free"])});
test("åpningstidsøkter er daterte, unike og slutt etter start",()=>{const market=data.events.filter(e=>e.title==="Jul i Vinterland");assert.equal(market.length,7);for(const e of market){assert.ok(e.endTime>e.time);assert.equal(e.price,0);assert.ok(e.priceNote.includes("Fri entré"))}});

test("filmprogram bevarer separate visninger og usikker tid",()=>{const opts={today:"2026-12-13",period:"all"};assert.equal(filterEvents(data.events.filter(e=>e.source==="Cinemateket"),{...opts,category:"Film"}).length,18);assert.equal(filterEvents(data.events,{...opts,query:"Fullmånenetter"}).length,2);const sample=[{id:"known",date:"2026-12-20",time:"16:00"},{id:"unknown",date:"2026-12-20",time:null}];assert.deepEqual(filterEvents(sample,opts).map(e=>e.id),["known","unknown"]);assert.equal(sample[1].time,null);const julestue=data.events.find(e=>e.id==="ladegarden-julestue-20261220");assert.equal(julestue.time,"16:00");assert.equal(julestue.endTime,"17:30");assert.match(julestue.timeNote,/15:00/)});

 test("museumsimport: gratis verksted og billettpliktige omvisninger",()=>{const museum=data.events.filter(e=>e.source==="Nasjonalmuseet");assert.equal(museum.filter(e=>e.id.startsWith("nm-juleby-")).length,5);assert.ok(museum.filter(e=>e.id.startsWith("nm-juleby-")).every(e=>e.price===0));assert.ok(museum.filter(e=>!e.id.startsWith("nm-juleby-")).every(e=>e.price!==0));assert.equal(new Set(data.events.map(e=>[e.title,e.venue,e.date,e.time].join("|").normalize("NFKC").toLowerCase())).size,data.events.length)});

 test("bydelsvalg følger valgt by, sorteres og bevarer ukjent bydel",()=>{const sample=[{city:"Oslo",district:"Østensjø"},{city:"Oslo",district:"Alna"},{city:"Oslo",district:"Alna"},{city:"Oslo"},{city:"Bergen",district:"Årstad"}];assert.deepEqual(districtOptions(sample,"Oslo"),["Alna","Østensjø",UNKNOWN_DISTRICT]);assert.deepEqual(districtOptions(sample,"Bergen"),["Årstad"]);assert.deepEqual(districtOptions(sample,"Trondheim"),[])});
 test("eksakt bydelsfilter kombineres med dato, kategori, by og pris",()=>{const base={city:"Oslo",date:"2026-12-14",category:"Musikk",price:0,status:"planlagt",time:"10:00"};const sample=[{...base,id:"a",district:"Alna"},{...base,id:"b",district:"Alna",price:100},{...base,id:"c",district:"Østensjø"},{...base,id:"d"},{...base,id:"e",district:"Alna",city:"Bergen"},{...base,id:"f",district:"Alna",category:"Film"},{...base,id:"g",district:"Alna",date:"2026-12-13"}];const opts={today:"2026-12-14",period:"1",city:"Oslo",category:"Musikk",priceFilter:"free"};assert.deepEqual(filterEvents(sample,{...opts,district:"Alna"}).map(e=>e.id),["a"]);assert.deepEqual(filterEvents(sample,{...opts,district:UNKNOWN_DISTRICT}).map(e=>e.id),["d"]);assert.deepEqual(filterEvents(sample,opts).map(e=>e.id),["a","c","d"])});
 test("begge kalenderflater har bydelsvelger og alle Oslo-bydeler kan velges",()=>{for(const file of ["kulturkalender.html","paradisoslo.html"])assert.match(fs.readFileSync(file,"utf8"),/<select name="district">/);const options=districtOptions(data.events,"Oslo");for(const district of ["Alna","Bjerke","Frogner","Gamle Oslo","Grorud","Grünerløkka","Nordre Aker","Nordstrand","Sagene","St. Hanshaugen","Stovner","Søndre Nordstrand","Ullern","Vestre Aker","Østensjø","Sentrum"])assert.ok(options.includes(district),district);assert.equal(options.includes(UNKNOWN_DISTRICT),data.events.some(e=>e.city==="Oslo"&&!e.district))});

test("prisvisning skiller gratis, fastpris, rabattintervall, voksen fra og ukjent",()=>{const cases=[[{price:0},"Gratis"],[{price:275},"275 kr"],[{price:null,priceFrom:70,priceTo:100},"70–100 kr"],[{price:null,priceFrom:0,priceTo:130},"0–130 kr · avhenger av billettkategori"],[{price:null,priceFrom:220,priceBasis:"adult-from"},"Voksen fra 220 kr"],[{price:null,priceFrom:300},"Fra 300 kr"],[{price:null},"Pris ikke oppgitt"],[{price:null,priceFrom:0},"Pris ikke oppgitt"]];for(const [e,label] of cases)assert.equal(formatPrice(e),label);const paid=data.events.filter(e=>e.priceBasis==="adult-from");assert.equal(paid.length,9);assert.ok(paid.every(e=>e.price===null&&e.priceFrom===220&&e.priceTo==null&&formatPrice(e)==="Voksen fra 220 kr"));const free=filterEvents(data.events,{today:"2026-12-13",period:"all",priceFilter:"free"});assert.ok(free.every(e=>e.price===0));assert.deepEqual(free.map(e=>e.id).sort(),data.events.filter(e=>e.date>="2026-12-13"&&e.price===0).map(e=>e.id).sort());assert.ok(free.some(e=>e.id==="grorudstrykernes-julekonsert-20261216"));assert.ok(paid.every(e=>!free.includes(e)));assert.ok(data.events.filter(e=>e.price===null&&e.priceFrom==null).every(e=>formatPrice(e)==="Pris ikke oppgitt"))});

test("geografisk kontroll: Furuset i Ullensaker er ikke Furuset i Oslo",()=>{assert.ok(!data.events.some(e=>e.id==="furuset-knottekor-20261215"));const replacement=data.events.find(e=>e.id==="grorud-nittedal-bygdekor-20261217-1900");assert.ok(replacement);assert.equal(replacement.city,"Oslo");assert.equal(replacement.district,"Grorud");assert.equal(replacement.time,"19:00");assert.equal(replacement.price,null)});

test("publiseringskontroll: ukjente priser er forklart og prisintervaller er gyldige",()=>{for(const e of data.events){if(e.price==null&&e.priceFrom==null){assert.ok(typeof e.priceNote==="string"&&e.priceNote.trim(),e.id+" mangler prismerknad");assert.equal(formatPrice(e),"Pris ikke oppgitt")}for(const field of ["priceFrom","priceTo"])if(e[field]!=null)assert.ok(Number.isFinite(e[field])&&e[field]>=0,e.id+" ugyldig "+field);if(e.priceFrom!=null&&e.priceTo!=null)assert.ok(e.priceFrom<=e.priceTo,e.id+" omvendt prisintervall");if(e.time&&e.endTime)assert.ok(e.endTime>e.time,e.id+" ugyldig tidsintervall")}});


test("fase 80: gyldige kalenderdatoer, klokkeslett, kilder og unike nøkler",()=>{
 const seen=new Set();for(const e of data.events){
  const d=new Date(e.date+"T12:00:00Z");assert.ok(Number.isFinite(d.getTime()),e.id);assert.equal(d.toISOString().slice(0,10),e.date,e.id);
  for(const k of ["time","endTime"])if(e[k]!=null)assert.match(e[k],/^(?:[01]\d|2[0-3]):[0-5]\d$/,e.id);
  assert.ok(safeUrl(e.url),e.id);assert.ok(e.city==="Oslo",e.id);
  const key=[e.title,e.venue,e.date,e.time??""].map(v=>v.normalize("NFKC").toLowerCase().trim().replace(/\s+/g," ")).join("|");
  assert.ok(!seen.has(key),e.id);seen.add(key);
 }
});
test("fase 80: målgruppebegrenset gratis adgang er synlig uten å miste gratisfilteret",()=>{
 const limited=data.events.filter(e=>e.priceBasis==="restricted-free");assert.equal(limited.length,12);
 assert.ok(limited.every(e=>e.price===0&&e.priceNote&&formatPrice(e)==="Gratis for angitt målgruppe"));
 const free=filterEvents(data.events,{today:"2026-12-14",period:"all",priceFilter:"free"});assert.ok(limited.every(e=>free.includes(e)));
 assert.equal(formatPrice({price:0}),"Gratis");
});
test("fase 80: kildebelagte bydelstilknytninger er søkbare",()=>{
 const venues=["Grusomhetens Teater","Kafé Hærverk","Kulturkirken Jakob"];
 const mapped=data.events.filter(e=>venues.includes(e.venue));assert.equal(mapped.length,50);
 assert.ok(mapped.every(e=>e.district==="Grünerløkka"&&e.timeNote.includes("lokalhistoriewiki.no")));
 const filtered=filterEvents(data.events,{today:"2026-12-14",period:"all",district:"Grünerløkka"});assert.ok(mapped.every(e=>filtered.includes(e)));
});


test("fase 83: redaksjonelle kandidater beholdes uten offentlig visning",()=>{
 const {publicEvents}=require("../kulturkalender.js");
 const held=data.events.filter(e=>e.publicationStatus==="review-required");
 const visible=publicEvents(data.events);
 assert.ok(held.length>0);assert.equal(visible.length+held.length,data.events.length);
 assert.ok(held.every(e=>typeof e.publicationNote==="string"&&e.publicationNote.trim()));
 const ids=new Set(visible.map(e=>e.id));assert.ok(held.every(e=>!ids.has(e.id)));
 assert.ok(!ids.has("cinema-rose-20270120-2030"));assert.ok(!ids.has("cinema-rose-20270121-2000"));
 assert.ok(ids.has("deichman-bjørvika-gammal-maiden-20261217"));
 assert.deepEqual(publicEvents([{id:"a"},{id:"b",publicationStatus:"review-required"},{id:"c",publicationStatus:"approved"},{id:"d",publicationStatus:"unknown"}]).map(e=>e.id),["a","c"]);
});
test("fase 83: Frank Znort har separate arrangørsider og dokumentert første sett",()=>{
 const events=data.events.filter(e=>e.id.startsWith("bla-frank-znort-"));
 assert.equal(events.length,16);assert.equal(new Set(events.map(e=>e.url)).size,16);
 assert.ok(events.every(e=>e.time==="16:30"&&e.price===0&&e.timeNote.includes("15:00")&&e.timeNote.includes("20:30")));
});


test("fase 85: integrasjonseksport samsvarer med kalenderen og utelater redaksjonelle kandidater",()=>{
 const {exportPublicCalendar}=require("../scripts/eksporter-kulturkalender.cjs");
 const {publicEvents}=require("../kulturkalender.js");
 const snapshot=JSON.stringify(data);
 const exported=exportPublicCalendar(data);
 assert.deepEqual(exported.events.map(e=>e.id),publicEvents(data.events).map(e=>e.id));
 assert.ok(exported.events.every(e=>!Object.hasOwn(e,"publicationStatus")&&!Object.hasOwn(e,"publicationNote")));
 assert.equal(JSON.stringify(data),snapshot);
 assert.deepEqual(exported.categories,data.categories);
 const sample={...data,events:[{id:"legacy"},{id:"approved",publicationStatus:"approved",publicationNote:"internal"},{id:"held",publicationStatus:"review-required"},{id:"unknown",publicationStatus:"unrecognized"}]};
 assert.deepEqual(exportPublicCalendar(sample).events,[{id:"legacy"},{id:"approved"}]);
 assert.throws(()=>exportPublicCalendar({...sample,events:[{id:"x"},{id:"x"}]}),/duplicate/);
 assert.throws(()=>exportPublicCalendar({events:[]}),/Invalid/);
});


test("fase 88: publiseringsrevisjon skiller eksplisitt godkjenning, legacy og sperre",()=>{
 const {auditPublication}=require("../scripts/kulturkalender-publiseringskontroll.cjs");
 const before=JSON.stringify(data),a=auditPublication(data,{today:"2026-12-14"});
 assert.equal(a.total,data.events.length);
 assert.equal(a.visible+a.held,a.total);
 assert.equal(a.explicitlyApproved+a.legacyVisible,a.visible);
 assert.equal(a.queue.length,a.held);
 assert.equal(Object.values(a.urgency).reduce((x,y)=>x+y,0),a.held);
 assert.ok(a.queue.every(e=>e.reason&&e.url));
 assert.equal(JSON.stringify(data),before);
 const sample={...data,events:[
 {id:"old",date:"2026-12-13",publicationStatus:"review-required",publicationNote:"Kontroll",venue:"Scene"},
 {id:"today",date:"2026-12-14",publicationStatus:"review-required",publicationNote:"Kontroll",venue:"Scene"},
 {id:"soon",date:"2026-12-21",publicationStatus:"review-required",publicationNote:"Kontroll",venue:"Scene"},
 {id:"later",date:"2026-12-22",publicationStatus:"review-required",publicationNote:"Kontroll",venue:"Scene"},
 {id:"approved",date:"2026-12-15",publicationStatus:"approved",publicationNote:"Bekreftet",url:"https://example.org"},
 {id:"legacy",date:"2026-12-15"}
 ]};
 const q=auditPublication(sample,{today:"2026-12-14"});
 assert.deepEqual(q.urgency,{expired:1,today:1,"next-seven-days":1,later:1});
 assert.equal(q.visible,2);assert.equal(q.explicitlyApproved,1);assert.equal(q.legacyVisible,1);
 assert.throws(()=>auditPublication({...sample,events:[{id:"x",date:"2026-12-15",publicationStatus:"unknown"}]},{today:"2026-12-14"}),/Unknown publication status/);
 assert.throws(()=>auditPublication({...sample,events:[{id:"x",date:"2026-12-15",publicationStatus:"review-required"}]},{today:"2026-12-14"}),/Missing publication note/);
 assert.throws(()=>auditPublication(sample,{today:"2026-02-31"}),/Invalid audit date/);
});
test("fase 87: galleriets fem dager og nyttårsaften er frigitt med individuell kilde",()=>{
 const {publicEvents}=require("../kulturkalender.js");
 const selected=data.events.filter(e=>e.id.startsWith("riis-final-throes-")||e.id==="bla-gode-venner-20261231");
 assert.equal(selected.length,6);
 assert.ok(selected.every(e=>e.publicationStatus==="approved"&&e.publicationNote));
 assert.equal(publicEvents(selected).length,6);
 assert.ok(selected.filter(e=>e.id.startsWith("riis-final-throes-")).every(e=>e.url==="https://galleririis.com/exhibitions/499"&&e.date<="2026-12-19"));
 const party=selected.find(e=>e.id==="bla-gode-venner-20261231");
 assert.equal(party.time,"23:00");assert.equal(party.price,150);
});

test("fase 96: konserters generelle fra-pris er ikke fastpris eller voksenpris",()=>{
 const e=data.events.find(e=>e.id==="mir-superjupiter-20270130");
 assert.ok(e);
 assert.equal(e.price,null);
 assert.equal(e.priceFrom,295);
 assert.equal(e.priceTo??null,null);
 assert.notEqual(e.priceBasis,"adult-from");
 assert.equal(formatPrice(e),"Fra 295 kr");
 assert.equal(e.time,null);
 assert.ok(e.priceNote.includes("avgift"));
 assert.ok(!filterEvents(data.events,{today:"2026-12-15",period:"all",priceFilter:"free"}).some(x=>x.id===e.id));
});

test("fase 97: Revolver er knyttet til St. Hanshaugen via grunnkrets",()=>{
 const rows=data.events.filter(e=>e.venue==="Revolver");
 assert.equal(rows.length,14);
 assert.ok(rows.every(e=>e.district==="St. Hanshaugen"&&e.timeNote.includes("03010205")&&e.timeNote.includes("030104")));
 const filtered=filterEvents(data.events,{today:"2026-12-15",period:"all",district:"St. Hanshaugen"});
 assert.ok(rows.every(e=>filtered.includes(e)));
 const other=filterEvents(data.events,{today:"2026-12-15",period:"all",district:"Sentrum"});
 assert.ok(rows.every(e=>!other.includes(e)));
});

test("fase 100: Fotogalleriets bydelskoblinger og søndagsforbehold",()=>{
 const rows=data.events.filter(e=>e.venue==="Fotogalleriet");
 assert.equal(rows.length,10);
 assert.ok(rows.every(e=>e.district==="St. Hanshaugen"&&e.timeNote.includes("Møllergata 34")));
 const exhibit=rows.filter(e=>e.id.startsWith("foto-bordercrossers-"));
 assert.equal(exhibit.length,5);
 assert.ok(exhibit.every(e=>e.url==="https://fotogalleriet.no/exhibition/bordercrossers/"&&e.price===0));
 const sunday=exhibit.find(e=>e.date==="2026-12-20");
 assert.equal(sunday.publicationStatus,"review-required");
 const {publicEvents}=require("../kulturkalender.js");
 assert.ok(!publicEvents(rows).some(e=>e.id===sunday.id));
 assert.ok(rows.filter(e=>!e.id.startsWith("foto-bordercrossers-")).every(e=>e.price===null&&e.timeNote.includes("ikke individuell adresseverifikasjon")));
 assert.ok(filterEvents(rows,{today:"2026-12-15",period:"all",district:"St. Hanshaugen"}).length===10);
});

test("fase 104: offentlig integrasjonsfil er identisk med filtrert register",()=>{
 const {exportPublicCalendar}=require("../scripts/eksporter-kulturkalender.cjs");
 const expected=exportPublicCalendar(data);
 const raw=fs.readFileSync("data/kulturkalender-offentlig.json","utf8");
 assert.equal(raw,JSON.stringify(expected,null,2)+"\n","Regenerer med node scripts/eksporter-kulturkalender.cjs --sync");
 const snapshot=JSON.parse(raw);
 const held=new Set(data.events.filter(e=>e.publicationStatus==="review-required").map(e=>e.id));
 assert.ok(snapshot.events.every(e=>!held.has(e.id)&&!Object.hasOwn(e,"publicationStatus")&&!Object.hasOwn(e,"publicationNote")));
 assert.equal(new Set(snapshot.events.map(e=>e.id)).size,snapshot.events.length);
});
