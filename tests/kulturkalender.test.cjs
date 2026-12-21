"use strict";const {test}=require("node:test");const assert=require("node:assert/strict");const {filterEvents,osloDate,safeUrl,plusDays,districtOptions,UNKNOWN_DISTRICT,formatPrice,groupCounts,weekendRange,venueProfile,mapGroups,MAP_PLACES,arenaPhoto,ARENA_PHOTOS,eventPhoto,EVENT_PHOTOS,EVENT_PHOTO_BINDINGS,ADDITIONAL_ARENA_PHOTOS,photoChoices,displayPhoto}=require("../kulturkalender.js");const data=require("../data/kulturkalender.json");const fs=require("node:fs");test("unike ID-er og kilde",()=>{assert.equal(new Set(data.events.map(e=>e.id)).size,data.events.length);for(const e of data.events){assert.ok(safeUrl(e.url));assert.ok(e.source&&e.checked&&data.categories.includes(e.category));assert.match(e.date,/^\d{4}-\d{2}-\d{2}$/);assert.ok(e.time===null||/^\d{2}:\d{2}$/.test(e.time));assert.ok(e.price===null||(Number.isFinite(e.price)&&e.price>=0))}});test("Oslo dato ved midnatt",()=>assert.equal(osloDate(new Date("2026-12-13T23:30:00Z")),"2026-12-14"));test("periode og passerte datoer",()=>{assert.equal(plusDays("2026-12-31",1),"2027-01-01");const sample=[{date:"2026-12-14",time:"12:00"},{date:"2026-12-15",time:"14:00"},{date:"2026-12-15",time:"10:00"},{date:"2026-12-16",time:null}];assert.deepEqual(filterEvents(sample,{today:"2026-12-15",period:"1"}),[sample[2],sample[1]]);assert.deepEqual(filterEvents(sample,{today:"2026-12-15",period:"all"}),[sample[2],sample[1],sample[3]]);assert.equal(filterEvents(sample,{today:"2026-12-17",period:"all"}).length,0)});test("kategori, by og søk",()=>{const sample=[{id:"a",title:"Snøfall",date:"2026-12-14",time:"10:00",city:"Oslo",category:"Litteratur"},{id:"b",title:"Snøfall",date:"2026-12-14",time:"11:00",city:"Bergen",category:"Teater"},{id:"c",title:"Dikt",date:"2026-12-14",time:"12:00",city:"Oslo",category:"Litteratur"},{id:"d",title:"Snøfall",date:"2026-12-12",time:"12:00",city:"Oslo",category:"Litteratur"}];const opts={today:"2026-12-13",period:"all"};const ids=events=>events.map(e=>e.id);assert.deepEqual(ids(filterEvents(sample,{...opts,category:"Litteratur"})),["a","c"]);assert.deepEqual(ids(filterEvents(sample,{...opts,city:"Bergen"})),["b"]);assert.deepEqual(ids(filterEvents(sample,{...opts,query:"SNØFALL"})),["a","b"]);assert.deepEqual(ids(filterEvents(sample,{...opts,category:"Litteratur",city:"Oslo",query:"SNØFALL"})),["a"]);assert.deepEqual(ids(filterEvents(sample,{...opts,city:"Trondheim"})),[]);const expected=data.events.filter(e=>e.category==="Litteratur"&&e.date>=opts.today).map(e=>e.id).sort();assert.ok(expected.length>0);assert.deepEqual(ids(filterEvents(data.events,{...opts,category:"Litteratur"})).sort(),expected)});test("sikker lenke",()=>{assert.equal(safeUrl("javascript:alert(1)"),null);assert.equal(safeUrl("http://example.org"),null)});test("navigasjon og delte data",()=>{const i=fs.readFileSync("index.html","utf8");for(const f of ["paradisoslo.html","kulturkalender.html"]){assert.ok(i.includes('href="'+f+'"'));assert.match(fs.readFileSync(f,"utf8"),/src="kulturkalender\.js(?:\?[^"]+)?"/)}});

test("gratis, utsolgt og flere forestillinger er eksplisitte",()=>{assert.ok(data.events.filter(e=>e.price===0).length>=9);assert.equal(data.events.filter(e=>e.title==="Nøtteknekkeren"&&e.status==="utsolgt").length,9)});

test("gratisfilter og skjul utsolgte",()=>{const opts={today:"2026-12-13",period:"all"};const sample=[{id:"free",date:opts.today,price:0,status:"planlagt",district:"Sentrum"},{id:"unknown",date:opts.today,price:null,status:"planlagt",district:"Bjerke"},{id:"paid",date:opts.today,price:100,status:"planlagt",district:"Sentrum"},{id:"sold",date:opts.today,price:0,status:"utsolgt",district:"Sentrum"},{id:"cancelled",date:opts.today,price:0,status:"avlyst",district:"Bjerke"}];const ids=a=>a.map(e=>e.id);assert.deepEqual(ids(filterEvents(sample,{...opts,priceFilter:"free"})),["free","sold","cancelled"]);assert.deepEqual(ids(filterEvents(sample,{...opts,availability:"planned"})),["free","unknown","paid"]);assert.deepEqual(ids(filterEvents(sample,{...opts,query:"Sentrum"})),["free","paid","sold"]);assert.deepEqual(ids(filterEvents(sample,{...opts,priceFilter:"free",availability:"planned",query:"Sentrum"})),["free"])});
test("åpningstidsøkter er daterte, unike og slutt etter start",()=>{const market=data.events.filter(e=>e.title==="Jul i Vinterland");assert.ok(market.length>=20);assert.equal(market.filter(e=>e.date==="2026-12-24").length,0);for(const e of market){assert.ok(e.endTime>e.time);assert.equal(e.price,0);assert.ok(e.priceNote.includes("Fri entré"))}});

test("filmprogram bevarer separate visninger og usikker tid",()=>{const opts={today:"2026-12-13",period:"all"};assert.equal(filterEvents(data.events.filter(e=>e.source==="Cinemateket"),{...opts,category:"Film"}).length,18);assert.equal(filterEvents(data.events,{...opts,query:"Fullmånenetter"}).length,2);const sample=[{id:"known",date:"2026-12-20",time:"16:00"},{id:"unknown",date:"2026-12-20",time:null}];assert.deepEqual(filterEvents(sample,opts).map(e=>e.id),["known","unknown"]);assert.equal(sample[1].time,null);const julestue=data.events.find(e=>e.id==="ladegarden-julestue-20261220");assert.equal(julestue.time,"16:00");assert.equal(julestue.endTime,"17:30");assert.match(julestue.timeNote,/15:00/)});

 test("museumsimport: gratis verksted og billettpliktige omvisninger",()=>{const museum=data.events.filter(e=>e.source==="Nasjonalmuseet");assert.equal(museum.filter(e=>e.id.startsWith("nm-juleby-")).length,5);assert.ok(museum.filter(e=>e.id.startsWith("nm-juleby-")).every(e=>e.price===0));assert.ok(museum.filter(e=>!e.id.startsWith("nm-juleby-")).every(e=>e.price!==0));assert.equal(new Set(data.events.map(e=>[e.title,e.venue,e.date,e.time].join("|").normalize("NFKC").toLowerCase())).size,data.events.length)});

 test("bydelsvalg følger valgt by, sorteres og bevarer ukjent bydel",()=>{const sample=[{city:"Oslo",district:"Østensjø"},{city:"Oslo",district:"Alna"},{city:"Oslo",district:"Alna"},{city:"Oslo"},{city:"Bergen",district:"Årstad"}];assert.deepEqual(districtOptions(sample,"Oslo"),["Alna","Østensjø",UNKNOWN_DISTRICT]);assert.deepEqual(districtOptions(sample,"Bergen"),["Årstad"]);assert.deepEqual(districtOptions(sample,"Trondheim"),[])});
 test("eksakt bydelsfilter kombineres med dato, kategori, by og pris",()=>{const base={city:"Oslo",date:"2026-12-14",category:"Musikk",price:0,status:"planlagt",time:"10:00"};const sample=[{...base,id:"a",district:"Alna"},{...base,id:"b",district:"Alna",price:100},{...base,id:"c",district:"Østensjø"},{...base,id:"d"},{...base,id:"e",district:"Alna",city:"Bergen"},{...base,id:"f",district:"Alna",category:"Film"},{...base,id:"g",district:"Alna",date:"2026-12-13"}];const opts={today:"2026-12-14",period:"1",city:"Oslo",category:"Musikk",priceFilter:"free"};assert.deepEqual(filterEvents(sample,{...opts,district:"Alna"}).map(e=>e.id),["a"]);assert.deepEqual(filterEvents(sample,{...opts,district:UNKNOWN_DISTRICT}).map(e=>e.id),["d"]);assert.deepEqual(filterEvents(sample,opts).map(e=>e.id),["a","c","d"])});
 test("begge kalenderflater har bydelsvelger og alle Oslo-bydeler kan velges",()=>{for(const file of ["kulturkalender.html","paradisoslo.html"])assert.match(fs.readFileSync(file,"utf8"),/<select name="district">/);const options=districtOptions(data.events,"Oslo");for(const district of ["Alna","Bjerke","Frogner","Gamle Oslo","Grorud","Grünerløkka","Nordre Aker","Nordstrand","Sagene","St. Hanshaugen","Stovner","Søndre Nordstrand","Ullern","Vestre Aker","Østensjø","Sentrum"])assert.ok(options.includes(district),district);assert.equal(options.includes(UNKNOWN_DISTRICT),data.events.some(e=>e.city==="Oslo"&&!e.district))});

test("prisvisning skiller gratis, fastpris, rabattintervall, voksen fra og ukjent",()=>{const cases=[[{price:0},"Gratis"],[{price:275},"275 kr"],[{price:null,priceFrom:70,priceTo:100},"70–100 kr"],[{price:null,priceFrom:0,priceTo:130},"0–130 kr · avhenger av billettkategori"],[{price:null,priceFrom:220,priceBasis:"adult-from"},"Voksen fra 220 kr"],[{price:null,priceFrom:300},"Fra 300 kr"],[{price:null},"Pris ikke oppgitt"],[{price:null,priceFrom:0},"Pris ikke oppgitt"]];for(const [e,label] of cases)assert.equal(formatPrice(e),label);const paid=data.events.filter(e=>e.priceBasis==="adult-from");assert.equal(paid.length,9);assert.ok(paid.every(e=>e.price===null&&e.priceFrom===220&&e.priceTo==null&&formatPrice(e)==="Voksen fra 220 kr"));const free=filterEvents(data.events,{today:"2026-12-13",period:"all",priceFilter:"free"});assert.ok(free.every(e=>e.price===0));assert.deepEqual(free.map(e=>e.id).sort(),data.events.filter(e=>e.date>="2026-12-13"&&e.price===0).map(e=>e.id).sort());assert.ok(free.some(e=>e.id==="grorudstrykernes-julekonsert-20261216"));assert.ok(paid.every(e=>!free.includes(e)));assert.ok(data.events.filter(e=>e.price===null&&e.priceFrom==null).every(e=>formatPrice(e)==="Pris ikke oppgitt"))});

test("geografisk kontroll: Furuset i Ullensaker er ikke Furuset i Oslo",()=>{assert.ok(!data.events.some(e=>e.id==="furuset-knottekor-20261215"));const replacement=data.events.find(e=>e.id==="grorud-nittedal-bygdekor-20261217-1900");assert.ok(replacement);assert.equal(replacement.city,"Oslo");assert.equal(replacement.district,"Grorud");assert.equal(replacement.time,"19:00");assert.equal(replacement.price,null)});

test("publiseringskontroll: ukjente priser er forklart og prisintervaller er gyldige",()=>{for(const e of data.events){if(e.price==null&&e.priceFrom==null){assert.ok(typeof e.priceNote==="string"&&e.priceNote.trim(),e.id+" mangler prismerknad");assert.equal(formatPrice(e),"Pris ikke oppgitt")}for(const field of ["priceFrom","priceTo"])if(e[field]!=null)assert.ok(Number.isFinite(e[field])&&e[field]>=0,e.id+" ugyldig "+field);if(e.priceFrom!=null&&e.priceTo!=null)assert.ok(e.priceFrom<=e.priceTo,e.id+" omvendt prisintervall");if(e.time&&e.endTime)assert.ok(e.endTime>e.time,e.id+" ugyldig tidsintervall")}});

test("arena filtreres eksakt og kombineres med kategori",()=>{const base={date:"2026-12-18",city:"Oslo",category:"Musikk",time:"10:00"};const sample=[{...base,id:"a",venue:"Arena A"},{...base,id:"b",venue:"Arena A, sal 2"},{...base,id:"c",venue:"Arena A",category:"Film"}];assert.deepEqual(filterEvents(sample,{today:base.date,venue:"Arena A",category:"Musikk"}).map(e=>e.id),["a"]);assert.deepEqual(groupCounts(sample,"venue"),[{label:"Arena A",count:2},{label:"Arena A, sal 2",count:1}]);assert.equal(sample.length,3)});

test("helgen er fredag til søndag, uten passerte dager",()=>{assert.deepEqual(weekendRange("2026-12-17"),{start:"2026-12-18",end:"2026-12-20"});assert.deepEqual(weekendRange("2026-12-18"),{start:"2026-12-18",end:"2026-12-20"});assert.deepEqual(weekendRange("2026-12-19"),{start:"2026-12-19",end:"2026-12-20"});assert.deepEqual(weekendRange("2026-12-20"),{start:"2026-12-20",end:"2026-12-20"});assert.deepEqual(weekendRange("2026-12-31"),{start:"2027-01-01",end:"2027-01-03"});const sample=["2026-12-17","2026-12-18","2026-12-19","2026-12-20","2026-12-21"].map(date=>({date,price:0}));assert.deepEqual(filterEvents(sample,{today:"2026-12-17",period:"weekend",priceFilter:"free"}).map(e=>e.date),["2026-12-18","2026-12-19","2026-12-20"])});

test("arenaprofil teller bare valgt arena og bevarer kildeoppføringer",()=>{const base={date:"2026-12-18",venue:"A",city:"Oslo",category:"Musikk",time:"12:00",price:0,status:"planlagt"};const sample=[{...base,id:"a"},{...base,id:"b",date:"2026-12-25"},{...base,id:"c",status:"avlyst"},{...base,id:"d",venue:"B"},{...base,id:"e",city:"Bergen"},{...base,id:"f",date:"2026-12-17"}];const p=venueProfile(sample,{today:"2026-12-18",venue:"A",city:"Oslo"});assert.equal(p.total,3);assert.equal(p.week,2);assert.equal(p.weekend,2);assert.equal(p.free,2);assert.deepEqual(p.next.map(e=>e.id),["a","b"]);assert.equal(venueProfile(sample,{venue:""}),null);assert.equal(sample.length,6)});

test("kulturkart bruker dokumenterte eksakte arenanavn og grupperer saler",()=>{const rows=[{city:"Oslo",venue:"Operaen – Hovedscenen"},{city:"Oslo",venue:"Operaen, Scene 2"},{city:"Bergen",venue:"Operaen, Scene 2"},{city:"Oslo",venue:"Ukjent arena"},{city:"Oslo",venue:"Nasjonalmuseet – Arkitektur"}];const groups=mapGroups(rows);assert.equal(groups.length,2);assert.equal(groups[0].count,2);assert.equal(groups[0].entries.length,2);assert.ok(groups[1].id==="arkitektur");assert.equal(new Set(MAP_PLACES.flatMap(p=>p.venues)).size,MAP_PLACES.flatMap(p=>p.venues).length);for(const p of MAP_PLACES){assert.ok(safeUrl(p.source));assert.ok(p.lat>59.8&&p.lat<60.1&&p.lon>10.5&&p.lon<11)}});

test("kartregister: eksakte arenanavn, ingen duplikater og dokumenterte koordinater",()=>{const labels=MAP_PLACES.flatMap(p=>p.venues);assert.equal(new Set(labels).size,labels.length);assert.equal(new Set(MAP_PLACES.map(p=>p.id)).size,MAP_PLACES.length);const existing=new Set(data.events.filter(e=>e.city==="Oslo").map(e=>e.venue));for(const p of MAP_PLACES){assert.ok(safeUrl(p.source));assert.ok(p.lat>=59.8&&p.lat<=60.1&&p.lon>=10.5&&p.lon<=11);for(const label of p.venues)assert.ok(existing.has(label),label)}const testEvents=[{city:"Oslo",venue:"Nationaltheatret, Hovedscenen"},{city:"Oslo",venue:"Nationaltheatret, Amfiscenen"},{city:"Oslo",venue:"Torshovteatret"},{city:"Oslo",venue:"Cosmopolite"},{city:"Bergen",venue:"Nationaltheatret, Hovedscenen"}];const mapped=mapGroups(testEvents);assert.equal(mapped.length,2);assert.equal(mapped.reduce((n,g)=>n+g.count,0),4);assert.equal(mapped.find(g=>g.id==="nationaltheatret").entries.length,2);assert.equal(mapped.find(g=>g.id==="cosmopolite").entries.length,2)});
test("arenafoto: sikre lokale bilder, full kreditering og geografisk eksakt kobling",()=>{assert.ok(Object.keys(ARENA_PHOTOS).length>=23);for(const [id,p] of Object.entries(ARENA_PHOTOS)){const place=MAP_PLACES.find(x=>x.id===id);assert.ok(place,id);assert.equal(p.src,"assets/kulturarenaer/"+id+".jpg");assert.ok(p.width>0&&p.height>0&&p.alt&&p.author&&p.year&&p.title&&p.version);assert.ok(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(p.source));assert.ok(/^https:\/\/creativecommons\.org\//.test(p.licenseUrl));assert.ok(["CC BY-SA 4.0","CC BY-SA 3.0","CC BY-SA 3.0 NO","CC0 1.0"].includes(p.license));const bytes=fs.readFileSync(p.src);assert.equal(bytes[0],0xff);assert.equal(bytes[1],0xd8);assert.ok(bytes.length<350000);for(const name of place.venues){assert.equal(arenaPhoto(name,"Oslo"),p);assert.equal(arenaPhoto(name,"Bergen"),null)}}assert.equal(arenaPhoto("Operaen – Hovedscenen","Oslo"),arenaPhoto("Operaen, Scene 2","Oslo"));assert.equal(arenaPhoto("Ikke registrert","Oslo"),null);assert.equal(venueProfile([{city:"Oslo",date:"2026-12-20",venue:"Norsk Teknisk Museum"},{city:"Bergen",date:"2026-12-20",venue:"Norsk Teknisk Museum"}],{today:"2026-12-20",venue:"Norsk Teknisk Museum"}).photo,null);assert.ok(venueProfile(data.events,{today:"2026-12-13",venue:"Norsk Teknisk Museum",city:"Oslo"}).photo);});

test("2.8: nye arenafoto med korrekt motiv, lisens og kalenderdekning",()=>{const ids=["riksscena", "john-dee", "rockefeller", "arbeidermuseet", "cosmopolite", "sentrum-scene", "det-norske-teatret", "nasjonalbiblioteket", "oslo-spektrum", "ullern-kirke", "oslo-ladegard", "radhuset", "grorud-kirke"];for(const id of ids)assert.ok(ARENA_PHOTOS[id],id);assert.notEqual(arenaPhoto("Rockefeller","Oslo"),arenaPhoto("John Dee","Oslo"));assert.equal(arenaPhoto("Cosmopolite","Oslo"),arenaPhoto("Torshovteatret","Oslo"));assert.equal(arenaPhoto("Det Norske Teatret, Scene 2","Oslo"),arenaPhoto("Det Norske Teatret, Hovudscenen","Oslo"));assert.match(ARENA_PHOTOS.rockefeller.caption,/Torggata Bad/);assert.match(ARENA_PHOTOS.radhuset.caption,/eksteriør/);assert.equal(ARENA_PHOTOS.rockefeller.licenseUrl,"https://creativecommons.org/licenses/by-sa/3.0/no/");const all=filterEvents(data.events,{today:"2026-12-20",period:"all",city:"Oslo"});const week=filterEvents(all,{today:"2026-12-20",period:"7"});assert.ok(all.filter(e=>eventPhoto(e)||arenaPhoto(e.venue,e.city)).length/all.length>=.9);assert.ok(week.filter(e=>eventPhoto(e)||arenaPhoto(e.venue,e.city)).length/week.length>=.9);});

test("2.9: motivbilder har eksplisitt identitet og kreditering",()=>{
  assert.ok(Object.keys(EVENT_PHOTOS).length>=7);
  const ids=new Set(data.events.map(e=>e.id));
  for(const [id,b] of Object.entries(EVENT_PHOTO_BINDINGS)){
    assert.ok(ids.has(id),id);const e=data.events.find(e=>e.id===id);
    const p=eventPhoto(e);assert.equal(p,EVENT_PHOTOS[b.photo]);
    for(const key of ["title","venue","city","source","url","id"])assert.equal(eventPhoto({...e,[key]:"feil"}),null,key);
  }
  assert.equal(eventPhoto(null),null);assert.equal(eventPhoto({id:"__proto__"}),null);
  for(const [id,p] of Object.entries(EVENT_PHOTOS)){
    assert.equal(p.src,"assets/kulturarrangementer/"+id+".jpg");
    assert.ok(p.width>0&&p.height>0&&p.width<=640&&p.height<=640);
    assert.ok(p.title&&p.caption&&p.alt&&p.credit&&p.year&&p.version);
    assert.match(p.source,/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(p.licenseUrl,/^https:\/\/creativecommons\.org\//);
    assert.ok(["CC BY-SA 4.0","CC BY 2.0","CC BY 3.0","CC BY 4.0","Public Domain Mark 1.0"].includes(p.license));
    const bytes=fs.readFileSync(p.src);assert.equal(bytes[0],255);assert.equal(bytes[1],216);assert.ok(bytes.length<125000);
    assert.ok(Object.values(EVENT_PHOTO_BINDINGS).some(b=>b.photo===id));
  }
});
test("2.9: historisk motiv er ikke arenafoto eller fremtidig konsertfoto",()=>{
  const upcoming=filterEvents(data.events,{today:"2026-12-20",period:"all",city:"Oslo"});
  const market=upcoming.find(e=>e.title==="Jul i Vinterland");assert.match(eventPhoto(market).caption,/2024/);
  const savio=upcoming.filter(e=>e.title.startsWith("John Savio – Motstemmen"));assert.equal(savio.length,5);assert.ok(savio.every(e=>eventPhoto(e)===EVENT_PHOTOS["john-savio"]));
  assert.equal(eventPhoto(upcoming.find(e=>e.title==="Museumsmandag – omvisning")),null);
  assert.ok(upcoming.filter(e=>eventPhoto(e)).length>=14);
  assert.ok(data.events.filter(e=>!EVENT_PHOTO_BINDINGS[e.id]).every(e=>eventPhoto(e)===null));
});

test("3.0: alle registrerte arrangementer har krediterte lokale bilder",()=>{
  assert.ok(Object.keys(ADDITIONAL_ARENA_PHOTOS).length>=8);
  for(const e of data.events){
    const choices=photoChoices(e),p=displayPhoto(e);
    assert.ok(p,e.id);assert.ok(p.alt&&p.caption&&p.credit&&p.version);
    assert.ok(safeUrl(p.source)&&safeUrl(p.licenseUrl));
    assert.ok(p.width>0&&p.height>0);
    assert.equal(new Set(choices.map(p=>p.src)).size,choices.length);
    for(const choice of choices){const bytes=fs.readFileSync(choice.src);assert.equal(bytes[0],255);assert.equal(bytes[1],216);}
    if(eventPhoto(e))assert.equal(p.kind,"event");
    else if(arenaPhoto(e.venue,e.city)){assert.equal(p.kind,"arena");assert.match(p.caption,/Arenafoto/);}
    else {assert.equal(p.kind,"illustration");assert.match(p.caption,/ikke fra arrangementet/);}
  }
  for(const category of data.categories){
    const p=displayPhoto({id:"synthetic",venue:"Ukjent",city:"Bergen",category});
    assert.equal(p.kind,"illustration");assert.match(p.caption,/ikke fra arrangementet/);
  }
});
test("3.0: særåpent i romjulen og kildedato",()=>{
  const market=data.events.filter(e=>e.title==="Jul i Vinterland"&&e.checked==="2026-12-21");
  assert.equal(market.length,13);assert.ok(market.every(e=>eventPhoto(e)));
  assert.equal(market.find(e=>e.date==="2027-01-03").endTime,"18:00");
  const museum=data.events.filter(e=>e.id.startsWith("bymuseet-romjul-"));
  assert.equal(museum.length,2);assert.ok(museum.every(e=>e.price===null&&e.priceTo===130&&displayPhoto(e).kind==="arena"));
});

test("3.1: romjulsprogram ved teatre og Operaen, uten gjetning om kjøpsstatus",()=>{
  const opera=data.events.filter(e=>e.id.startsWith("opera-la-boheme-"));
  assert.equal(opera.length,8);
  assert.ok(opera.every(e=>e.status==="utsolgt"&&e.price===null&&e.priceFrom===195&&e.priceTo===995&&eventPhoto(e)===EVENT_PHOTOS["la-boheme"]));
  const jule=data.events.filter(e=>e.id.startsWith("nt-julefortelling-"));
  assert.equal(jule.length,9);
  assert.ok(jule.every(e=>eventPhoto(e)===EVENT_PHOTOS.dickens&&e.venue==="Nationaltheatret, Hovedscenen"));
  assert.match(EVENT_PHOTOS.dickens.caption,/ikke fra forestillingen/);
  assert.match(EVENT_PHOTOS["la-boheme"].caption,/ikke fra Oslo-oppsetningen/);
  assert.equal(jule.find(e=>e.date==="2026-12-22").status,"utsolgt");
  const unni=data.events.filter(e=>e.id.startsWith("dnt-unni-og-gunni-julespesial-"));
  assert.equal(unni.length,3);assert.ok(unni.every(e=>e.venue==="Det Norske Teatret, Formidlingsrommet"&&arenaPhoto(e.venue,e.city)===ARENA_PHOTOS["det-norske-teatret"]&&e.price===null));
});
test("3.1: romjulsprogram for barn og unge med dokumentert målgruppe, pris og arena",()=>{
  const city=data.events.filter(e=>e.id.startsWith("romjul-")&&e.source.startsWith("Oslo kommune"));
  assert.equal(city.length,29);
  const futsal=city.filter(e=>e.id.startsWith("romjul-futsal-"));
  assert.equal(futsal.length,8);
  assert.ok(futsal.every(e=>e.price===0&&e.venue==="Haugenstuahallen"&&displayPhoto(e).kind==="arena"));
  assert.match(arenaPhoto("Haugenstuahallen","Oslo").caption,/i bakgrunnen/);
  const skate=city.find(e=>e.id==="romjul-skoytedag-20261228");
  assert.equal(skate.district,"Frogner");assert.equal(skate.time,null);assert.match(skate.timeNote,/Påmelding/);
  assert.ok(city.every(e=>e.timeNote.includes("programendringer")));
  assert.ok(city.filter(e=>e.district==="Søndre Nordstrand"&&!e.id.startsWith("romjul-bua-")).every(e=>e.price===null));
});
test("3.1: Folkemuseets separate omvisninger og betinget museumsbillett",()=>{
  const rows=data.events.filter(e=>e.id.startsWith("folkemuseum-"));
  assert.equal(rows.length,42);
  assert.ok(rows.every(e=>e.price===null&&e.priceFrom===0&&e.priceTo===200&&displayPhoto(e).kind==="arena"));
  assert.equal(rows.filter(e=>e.id.startsWith("folkemuseum-romjul-")).length,6);
  assert.equal(rows.filter(e=>e.id.startsWith("folkemuseum-gol-")).length,18);
  assert.ok(rows.filter(e=>e.date==="2026-12-28").every(e=>e.id.startsWith("folkemuseum-romjul-")));
});
test("3.1: avlyst romjulskamp beholdes med opprinnelig ID og skjules fra planlagte",()=>{
  const sparta=data.events.find(e=>e.id==="vif-sparta-20261228");
  assert.equal(sparta.status,"avlyst");assert.match(sparta.url,/vloatny/);
  assert.equal(sparta.date,"2026-12-28");assert.equal(sparta.time,"18:30");
  const nidaros=data.events.find(e=>e.id==="vif-nidaros-20270103");
  assert.equal(nidaros.status,"planlagt");assert.equal(nidaros.time,"16:00");
  const upcoming=filterEvents([sparta,nidaros],{today:"2026-12-21",period:"all",availability:"planned"});
  assert.deepEqual(upcoming.map(e=>e.id),[nidaros.id]);
});
