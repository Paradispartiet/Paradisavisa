"use strict";
(function(root){
function osloDate(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day}
function plusDays(date,days){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
function weekendRange(today){const day=new Date(today+"T12:00:00Z").getUTCDay();const friday=day===0?plusDays(today,-2):day===6?plusDays(today,-1):plusDays(today,5-day);return {start:friday<today?today:friday,end:plusDays(friday,2)}}
const UNKNOWN_DISTRICT="__unknown__";
function districtOptions(events,city=""){const selected=events.filter(e=>!city||e.city===city);return [...new Set(selected.map(e=>e.district).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"nb-NO")).concat(selected.some(e=>!e.district)?[UNKNOWN_DISTRICT]:[])}
function filterEvents(events,{today=osloDate(),period="7",category="",city="",district="",venue="",query="",priceFilter="",availability=""}={}){const q=query.trim().toLocaleLowerCase("nb-NO");const range=period==="weekend"?weekendRange(today):{start:today,end:period==="all"?null:plusDays(today,Number(period)-1)};return events.filter(e=>e.date>=range.start&&(!range.end||e.date<=range.end)&&(!category||e.category===category)&&(!city||e.city===city)&&(!venue||e.venue===venue)&&(!district||(district===UNKNOWN_DISTRICT?!e.district:e.district===district))&&(!priceFilter||priceFilter==="free"&&e.price===0)&&(!availability||e.status==="planlagt")&&(!q||[e.title,e.venue,e.city,e.category,e.district||""].join(" ").toLocaleLowerCase("nb-NO").includes(q))).sort((a,b)=>(a.date+(a.time||"99:99")).localeCompare(b.date+(b.time||"99:99")))}
function groupCounts(events,field){const counts=new Map();for(const e of events){const value=e[field];if(typeof value==="string"&&value.trim())counts.set(value,(counts.get(value)||0)+1)}return [...counts].map(([label,count])=>({label,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,"nb-NO"))}
function venueProfile(events,{today=osloDate(),venue="",city="",district=""}={}){if(!venue)return null;const all=filterEvents(events,{today,period:"all",venue,city,district});const week=filterEvents(all,{today,period:"7"});const weekend=filterEvents(all,{today,period:"weekend"});return {name:venue,photo:all.length&&all.every(e=>e.city==="Oslo")?arenaPhoto(venue,"Oslo"):null,total:all.length,week:week.length,weekend:weekend.length,free:all.filter(e=>e.price===0&&e.status==="planlagt").length,places:[...new Set(all.map(e=>[e.district,e.city].filter(Boolean).join(", ")).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"nb-NO")),categories:groupCounts(all,"category"),next:all.filter(e=>e.status==="planlagt").slice(0,3)}}
const MAP_PLACES=[{"id":"opera","name":"Operaen","lat":59.90748,"lon":10.75268,"venues":["Operaen – Hovedscenen","Operaen – Formidlingssenteret","Operaen, Hovedscenen","Operaen, Scene 2"],"source":"https://mapcarta.com/25730492"},{"id":"nasjonalmuseet","name":"Nasjonalmuseet","lat":59.911678,"lon":10.728665,"venues":["Nasjonalmuseet"],"source":"https://www.wikidata.org/wiki/Q112339532"},{"id":"teknisk","name":"Norsk Teknisk Museum","lat":59.967029,"lon":10.78344,"venues":["Norsk Teknisk Museum"],"source":"https://www.coe.int/en/web/cultural-routes/-/norwegian-museum-of-science-and-technology"},{"id":"cinemateket","name":"Cinemateket","lat":59.90953,"lon":10.74572,"venues":["Cinemateket – Tancred","Cinemateket – Lillebil"],"source":"https://mapcarta.com/N2555016576"},{"id":"rockefeller","name":"Rockefeller","lat":59.9161,"lon":10.75028,"venues":["Rockefeller"],"source":"https://mapcarta.com/26226588"},{"id":"john-dee","name":"John Dee","lat":59.91584,"lon":10.7502,"venues":["John Dee"],"source":"https://mapcarta.com/26226592"},{"id":"sentrum-scene","name":"Sentrum Scene","lat":59.91548,"lon":10.75178,"venues":["Sentrum Scene"],"source":"https://mapcarta.com/26226586"},{"id":"parkteatret","name":"Parkteatret","lat":59.92362,"lon":10.75835,"venues":["Parkteatret"],"source":"https://mapcarta.com/no/N838853686"},{"id":"cosmopolite","name":"Soria Moria – Cosmopolite / Torshovteatret","lat":59.93611,"lon":10.76566,"venues":["Cosmopolite","Torshovteatret"],"source":"https://ibsenstage.hf.uio.no/pages/venue/12427"},{"id":"victoria","name":"Victoria Nasjonal jazzscene","lat":59.91411,"lon":10.73819,"venues":["Victoria Nasjonal jazzscene"],"source":"https://mapcarta.com/no/N5141613754"},{"id":"nasjonalbiblioteket","name":"Nasjonalbiblioteket","lat":59.91406,"lon":10.71758,"venues":["Nasjonalbiblioteket"],"source":"https://mapcarta.com/W25409857"},{"id":"arkitektur","name":"Nasjonalmuseet – Arkitektur","lat":59.90876,"lon":10.74023,"venues":["Nasjonalmuseet – Arkitektur"],"source":"https://no.geoview.info/nasjonalmuseet_arkitektur%2C855363455n"},{"id":"nationaltheatret","name":"Nationaltheatret","lat":59.91417,"lon":10.73492,"venues":["Nationaltheatret","Nationaltheatret, Hovedscenen","Nationaltheatret, Amfiscenen","Nationaltheatret, Kongelosjen","Nationaltheatret, Vestibyle"],"source":"https://ibsenstage.hf.uio.no/pages/venue/11737"},{"id":"litteraturhuset","name":"Litteraturhuset","lat":59.92043,"lon":10.72867,"venues":["Litteraturhuset"],"source":"https://mapcarta.com/W107919316"},{"id":"dansens-hus","name":"Dansens Hus","lat":59.92154,"lon":10.75227,"venues":["Dansens Hus, Hovedscenen","Dansens Hus, Studioscenen"],"source":"https://dh-ibsenstage.hf.uio.no/pages/venue/15074"},{"id":"munch","name":"MUNCH","lat":59.905624,"lon":10.755155,"venues":["MUNCH","MUNCH, 9. etasje","MUNCH, 10. etasje","MUNCH, Toppsal"],"source":"https://mapy.com/en/?id=148573003&source=osm"},{"id":"arbeidermuseet","name":"Arbeidermuseet","lat":59.930903,"lon":10.755722,"venues":["Arbeidermuseet, Sagveien 28"],"source":"https://commons.wikimedia.org/wiki/Category%3AArbeidermuseet%2C_Oslo"},{"id":"frogner-hovedgard","name":"Frogner hovedgård","lat":59.92441,"lon":10.70299,"venues":["Frogner hovedgård"],"source":"https://mapcarta.com/no/W133318097"},{"id":"jordal-amfi","name":"Jordal Amfi","lat":59.9111,"lon":10.7841,"venues":["Jordal Amfi"],"source":"https://lokalhistoriewiki.no/wiki/Nye_Jordal_Amfi_%282020%E2%80%93%29"},{"id":"oslo-konserthus","name":"Oslo Konserthus","lat":59.91298,"lon":10.72991,"venues":["Oslo Konserthus","Oslo Konserthus, Lille sal","Oslo Konserthus, Store sal"],"source":"https://www.geonames.org/11844220/oslo-konserthus.html"},{"id":"det-norske-teatret","name":"Det Norske Teatret","lat":59.915219,"lon":10.738625,"venues":["Det Norske Teatret, Hovudscenen","Det Norske Teatret, Scene 2","Det Norske Teatret, Scene 3","Det Norske Teatret, Formidlingsrommet"],"source":"https://www.outdooractive.com/en/poi/oslo/det-norske-teatret/807638341/"},{"id":"oslo-spektrum","name":"Oslo Spektrum","lat":59.912944,"lon":10.754639,"venues":["Oslo Spektrum"],"source":"https://en.wikipedia.org/wiki/Oslo_Spektrum"},{"id":"grorud-kirke","name":"Grorud kirke","lat":59.95779,"lon":10.88464,"venues":["Grorud kirke"],"source":"https://stadnamn.kartverket.no/fakta/65491"},{"id":"nordstrand-kirke","name":"Nordstrand kirke","lat":59.85925,"lon":10.80265,"venues":["Nordstrand kirke"],"source":"https://stadnamn.kartverket.no/fakta/915148"},{"id":"ullern-kirke","name":"Ullern kirke","lat":59.92568,"lon":10.65474,"venues":["Ullern kirke"],"source":"https://lokalhistoriewiki.no/wiki/Ullern_kirke"},{"id":"oslo-ladegard","name":"Oslo ladegård","lat":59.90607,"lon":10.76759,"venues":["Oslo ladegård, Oslo gate 13"],"source":"https://www.geonames.org/11817641/oslo-ladegard.html"},{"id":"radhuset","name":"Oslo rådhus","lat":59.911828,"lon":10.733672,"venues":["Rådhushallen"],"source":"https://www.visitoslofjorden.no/attraksjoner-i-oslo-og-oslofjorden/2019/2/19/rdhuset"},{"id":"spikersuppa","name":"Spikersuppa","lat":59.91405,"lon":10.73598,"venues":["Spikersuppa"],"source":"https://allemannsdata.com/wiki/sted/59.91405/10.73598/?navn=Spikersuppa&section=geography"},{"id":"riksscena","name":"Riksscena (Schouskvartalet)","lat":59.918947,"lon":10.760475,"venues":["Riksscena"],"source":"https://commons.wikimedia.org/wiki/Category%3ASchous_Bryggeri","locationSource":"https://riksscena.no/ditt-besoek"}];
// Photos are local, reviewed Commons derivatives. Each credit links the original and license.
const ARENA_PHOTOS=Object.freeze({
  "opera": {
    "src": "assets/kulturarenaer/opera.jpg",
    "title": "Oslo Opera house exterior in 2010.jpg",
    "author": "JopkeB",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oslo_Opera_house_exterior_in_2010.jpg",
    "year": 2010,
    "alt": "Operahuset ved Bjørvika",
    "width": 960,
    "height": 541,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "nationaltheatret": {
    "src": "assets/kulturarenaer/nationaltheatret.jpg",
    "title": "Nationaltheatret, Oslo.jpg",
    "author": "Yair-haklai",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nationaltheatret%2C_Oslo.jpg",
    "year": 2010,
    "alt": "Nationaltheatrets bygning i Oslo",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "nasjonalmuseet": {
    "src": "assets/kulturarenaer/nasjonalmuseet.jpg",
    "title": "Nasjonalmuseet Oslo 2022-08-17 01.jpg",
    "author": "Leonhard Lenz",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nasjonalmuseet_Oslo_2022-08-17_01.jpg",
    "year": 2022,
    "alt": "Nasjonalmuseets fasade ved Dronning Mauds gate",
    "width": 960,
    "height": 643,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "munch": {
    "src": "assets/kulturarenaer/munch.jpg",
    "title": "MUNCH Munch Museum Oslo opened 22 October 2021.jpg",
    "author": "Helge Høifødt",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:MUNCH_Munch_Museum_Oslo_opened_22_October_2021.jpg",
    "year": 2021,
    "alt": "MUNCH i Bjørvika på åpningsdagen",
    "width": 960,
    "height": 641,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "litteraturhuset": {
    "src": "assets/kulturarenaer/litteraturhuset.jpg",
    "title": "Litteraturhuset Oslo (2022).jpg",
    "author": "Premeditated",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Litteraturhuset_Oslo_(2022).jpg",
    "year": 2022,
    "alt": "Litteraturhuset i Wergelandsveien",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "teknisk": {
    "src": "assets/kulturarenaer/teknisk.jpg",
    "title": "Norsk Teknisk Museum TRS 070501 011.jpg",
    "author": "Trond Strandsberg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Norsk_Teknisk_Museum_TRS_070501_011.jpg",
    "year": 2007,
    "alt": "Norsk Teknisk Museum på Kjelsås",
    "width": 960,
    "height": 640,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "dansens-hus": {
    "src": "assets/kulturarenaer/dansens-hus.jpg",
    "title": "Dansens hus oslo.jpg",
    "author": "Brage.aronsen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Dansens_hus_oslo.jpg",
    "year": 2014,
    "alt": "Dansens Hus ved Vulkan",
    "width": 960,
    "height": 636,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "jordal-amfi": {
    "src": "assets/kulturarenaer/jordal-amfi.jpg",
    "title": "Jordal amfi åpnet 2020 med første del av Jordal park foran.jpg",
    "author": "Helge Høifødt",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Jordal_amfi_%C3%A5pnet_2020_med_f%C3%B8rste_del_av_Jordal_park_foran.jpg",
    "year": 2020,
    "alt": "Nye Jordal Amfi med Jordal park foran",
    "width": 960,
    "height": 577,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "frogner-hovedgard": {
    "src": "assets/kulturarenaer/frogner-hovedgard.jpg",
    "title": "Frogner Hovedgård.jpg",
    "author": "Vanasan",
    "license": "CC0 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Frogner_Hovedg%C3%A5rd.jpg",
    "year": 2024,
    "alt": "Frogner hovedgård",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "oslo-konserthus": {
    "src": "assets/kulturarenaer/oslo-konserthus.jpg",
    "title": "Oslo konserthus 20150914.jpg",
    "author": "Ssu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oslo_konserthus_20150914.jpg",
    "year": 2015,
    "alt": "Oslo Konserthus i Vika",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "riksscena": {
    "src": "assets/kulturarenaer/riksscena.jpg",
    "title": "2016-06 Riksscenen.jpg",
    "author": "Chell Hill",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2016-06_Riksscenen.jpg",
    "year": 2016,
    "alt": "Riksscena i Schouskvartalet",
    "width": 960,
    "height": 656,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "john-dee": {
    "src": "assets/kulturarenaer/john-dee.jpg",
    "title": "John Dee Live Club and pub, Torggata 16, Oslo.jpg",
    "author": "Ssu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:John_Dee_Live_Club_and_pub%2C_Torggata_16%2C_Oslo.jpg",
    "year": 2020,
    "alt": "John Dee ved Torggata Bad",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "rockefeller": {
    "src": "assets/kulturarenaer/rockefeller.jpg",
    "title": "Torggata Bad 2013.JPG",
    "author": "Ole Anders Flatmo",
    "license": "CC BY-SA 3.0 NO",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/no/",
    "source": "https://commons.wikimedia.org/wiki/File:Torggata_Bad_2013.JPG",
    "year": 2013,
    "alt": "Torggata Bad, bygningen der Rockefeller holder til",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret",
    "caption": "Torggata Bad, bygningen der Rockefeller holder til"
  },
  "arbeidermuseet": {
    "src": "assets/kulturarenaer/arbeidermuseet.jpg",
    "title": "Arbeidermuseet Oslo.JPG",
    "author": "Helge Høifødt",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Arbeidermuseet_Oslo.JPG",
    "year": 2013,
    "alt": "Arbeidermuseet i Apotekergården på Sagene",
    "width": 960,
    "height": 561,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "cosmopolite": {
    "src": "assets/kulturarenaer/cosmopolite.jpg",
    "title": "Soria Moria, Torshovteatret, Vogts gate 64, 2015-05-24, DSC 2449 05.JPG",
    "author": "Anne-Sophie Ofrim",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Soria_Moria%2C_Torshovteatret%2C_Vogts_gate_64%2C_2015-05-24%2C_DSC_2449_05.JPG",
    "year": 2015,
    "alt": "Soria Moria på Torshov, med Torshovteatret og Cosmopolite",
    "width": 960,
    "height": 638,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret",
    "caption": "Soria Moria på Torshov, med Torshovteatret og Cosmopolite"
  },
  "sentrum-scene": {
    "src": "assets/kulturarenaer/sentrum-scene.jpg",
    "title": "Sentrum Scene, Arbeidersamfunnets plass 1, Oslo.jpg",
    "author": "Ssu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Sentrum_Scene%2C_Arbeidersamfunnets_plass_1%2C_Oslo.jpg",
    "year": 2020,
    "alt": "Sentrum Scene på Arbeidersamfunnets plass",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "det-norske-teatret": {
    "src": "assets/kulturarenaer/det-norske-teatret.jpg",
    "title": "DetNorskeTeatret.JPG",
    "author": "Hans A. Rosbach",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:DetNorskeTeatret.JPG",
    "year": 2006,
    "alt": "Det Norske Teatret i Kristian IVs gate",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "nasjonalbiblioteket": {
    "src": "assets/kulturarenaer/nasjonalbiblioteket.jpg",
    "title": "Nasjonalbiblioteket i Oslo.jpg",
    "author": "Bjørn Erik Pedersen",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nasjonalbiblioteket_i_Oslo.jpg",
    "year": 2009,
    "alt": "Nasjonalbiblioteket ved Solli plass",
    "width": 960,
    "height": 516,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "oslo-spektrum": {
    "src": "assets/kulturarenaer/oslo-spektrum.jpg",
    "title": "Oslo Spektrum, 2023.jpg",
    "author": "Ssu",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oslo_Spektrum%2C_2023.jpg",
    "year": 2023,
    "alt": "Oslo Spektrum ved Oslo S",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "ullern-kirke": {
    "src": "assets/kulturarenaer/ullern-kirke.jpg",
    "title": "UllernKirke.jpg",
    "author": "Hans A. Rosbach",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:UllernKirke.jpg",
    "year": 2007,
    "alt": "Ullern kirke i Oslo",
    "width": 960,
    "height": 640,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "oslo-ladegard": {
    "src": "assets/kulturarenaer/oslo-ladegard.jpg",
    "title": "Snow at Oslo Ladegård.jpg",
    "author": "Leif Jørgensen",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Snow_at_Oslo_Ladeg%C3%A5rd.jpg",
    "year": 2018,
    "alt": "Oslo ladegård om vinteren",
    "width": 960,
    "height": 720,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret"
  },
  "radhuset": {
    "src": "assets/kulturarenaer/radhuset.jpg",
    "title": "Oslo Rådhus - Oslo City Hall - Oslo, Norway 2020-09-16.jpg",
    "author": "Ryan Hodnett",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oslo_R%C3%A5dhus_-_Oslo_City_Hall_-_Oslo%2C_Norway_2020-09-16.jpg",
    "year": 2020,
    "alt": "Oslo rådhus sett fra Rådhusplassen (eksteriør)",
    "width": 960,
    "height": 540,
    "version": "Wikimedia Commons, nedskalert til 960 px; ikke beskåret",
    "caption": "Oslo rådhus sett fra Rådhusplassen (eksteriør)"
  },
  "grorud-kirke": {
    "src": "assets/kulturarenaer/grorud-kirke.jpg",
    "title": "Grorud church 1.jpg",
    "author": "Chell Hill",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Grorud_church_1.jpg",
    "year": 2007,
    "alt": "Grorud kirke i Oslo",
    "width": 500,
    "height": 747,
    "version": "Wikimedia Commons, nedskalert til 500 px; ikke beskåret"
  },
  "nordstrand-kirke": {
    "src": "assets/kulturarenaer/nordstrand-kirke.jpg",
    "title": "Nordstrand kirke 20081026-4.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Nordstrand_kirke_20081026-4.jpg",
    "year": 2008,
    "alt": "Nordstrand kirke",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Hans A. Rosbach",
    "caption": "Nordstrand kirke"
  },
  "cinemateket": {
    "src": "assets/kulturarenaer/cinemateket.jpg",
    "title": "Cinemateket - Filmens Hus, Dronningens gate 16, Oslo.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Cinemateket_-_Filmens_Hus%2C_Dronningens_gate_16%2C_Oslo.jpg",
    "year": 2019,
    "alt": "Filmens Hus, Cinemateket",
    "width": 480,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Ssu",
    "caption": "Filmens Hus, Cinemateket"
  },
  "parkteatret": {
    "src": "assets/kulturarenaer/parkteatret.jpg",
    "title": "Parkteatret-oslo.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Parkteatret-oslo.jpg",
    "year": 2008,
    "alt": "Parkteatret",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "GAD",
    "caption": "Parkteatret"
  },
  "arkitektur": {
    "src": "assets/kulturarenaer/arkitektur.jpg",
    "title": "Nasjonalmuseet Akritektur gamle norgesbank IMG 3894 rk 87641.JPG",
    "license": "CC BY-SA 3.0 NO",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/no/",
    "source": "https://commons.wikimedia.org/wiki/File:Nasjonalmuseet_Akritektur_gamle_norgesbank_IMG_3894_rk_87641.JPG",
    "year": 2014,
    "alt": "Nasjonalmuseet – Arkitektur, den gamle Norges Bank-bygningen",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Bjoertvedt",
    "caption": "Nasjonalmuseet – Arkitektur, den gamle Norges Bank-bygningen"
  }
});
const ADDITIONAL_ARENA_PHOTOS=Object.freeze({
  "Stovner kirke": {
    "src": "assets/kulturarenaer/stovner-kirke.jpg",
    "title": "Stovner kirke.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Stovner_kirke.jpg",
    "year": 2010,
    "alt": "Stovner kirke",
    "width": 640,
    "height": 429,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Hans-Petter Fjeld",
    "caption": "Stovner kirke"
  },
  "Norges idrettshøgskole": {
    "src": "assets/kulturarenaer/idrettshogskolen.jpg",
    "title": "Norges Idrettshøgskole.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Norges_Idrettsh%C3%B8gskole.jpg",
    "year": 2011,
    "alt": "Norges idrettshøgskole",
    "width": 640,
    "height": 359,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Gf uip",
    "caption": "Norges idrettshøgskole"
  },
  "Bjerke videregående skole": {
    "src": "assets/kulturarenaer/bjerke-vgs.jpg",
    "title": "2013-05 Bjerke vgs01.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2013-05_Bjerke_vgs01.jpg",
    "year": 2013,
    "alt": "Bjerke videregående skole",
    "width": 640,
    "height": 414,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Chell Hill",
    "caption": "Bjerke videregående skole"
  },
  "Bjørnholt videregående skole": {
    "src": "assets/kulturarenaer/bjornholt-vgs.jpg",
    "title": "Bjørnholt Videregående skole.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Bj%C3%B8rnholt_Videreg%C3%A5ende_skole.jpg",
    "year": 2015,
    "alt": "Bjørnholt videregående skole",
    "width": 640,
    "height": 439,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Fisle",
    "caption": "Bjørnholt videregående skole"
  },
  "Ullern videregående skole": {
    "src": "assets/kulturarenaer/ullern-vgs.jpg",
    "title": "Ullern videregående skole.jpg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Ullern_videreg%C3%A5ende_skole.jpg",
    "year": 2024,
    "alt": "Ullern videregående skole",
    "width": 640,
    "height": 360,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Far min",
    "caption": "Ullern videregående skole"
  },
  "Hellerud videregående skole, Wilhelm Stenersens vei 6": {
    "src": "assets/kulturarenaer/hellerud-vgs.jpg",
    "title": "Hellerud videregående skole.JPG",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Hellerud_videreg%C3%A5ende_skole.JPG",
    "year": 2010,
    "alt": "Hellerud videregående skole",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Vidariv",
    "caption": "Hellerud videregående skole"
  },
  "Stovner videregående skole": {
    "src": "assets/kulturarenaer/stovner-vgs.jpg",
    "title": "Stovner videregående skole.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Stovner_videreg%C3%A5ende_skole.jpg",
    "year": 2019,
    "alt": "Stovner videregående skole",
    "width": 640,
    "height": 480,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "ST1ENG5",
    "caption": "Stovner videregående skole"
  },
  "Chat Noir": {
    "src": "assets/kulturarenaer/chat-noir.jpg",
    "title": "Chat Noir, Oslo (2022).jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Chat_Noir%2C_Oslo_%282022%29.jpg",
    "year": 2022,
    "alt": "Chat Noir i Oslo",
    "width": 640,
    "height": 480,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Ssu",
    "caption": "Chat Noir i Oslo"
  },
  "Latter": {
    "src": "assets/kulturarenaer/latter.jpg",
    "title": "Latter Aker brygge.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Latter_Aker_brygge.jpg",
    "year": 2009,
    "alt": "Latter på Aker Brygge",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "GAD",
    "caption": "Latter på Aker Brygge"
  },
  "BLÅ": {
    "src": "assets/kulturarenaer/blaa.jpg",
    "title": "Blå Brenneriveien Oslo.JPG",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Bl%C3%A5_Brenneriveien_Oslo.JPG",
    "year": 2010,
    "alt": "BLÅ ved Akerselva",
    "width": 640,
    "height": 427,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Vidariv",
    "caption": "BLÅ ved Akerselva"
  },
  "Norsk Folkemuseum": {
    "src": "assets/kulturarenaer/folkemuseet.jpg",
    "title": "Gol Stavkirke, Norsk Folkemuseum.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Gol_Stavkirke%2C_Norsk_Folkemuseum.jpg",
    "year": 2011,
    "alt": "Gol stavkirke på Norsk Folkemuseum",
    "width": 502,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Eskild Engeland Fors",
    "caption": "Gol stavkirke på Norsk Folkemuseum"
  },
  "Fagerborg kirke": {
    "src": "assets/kulturarenaer/fagerborg.jpg",
    "title": "Fagerborg kirke.jpg",
    "license": "CC BY-SA 2.5",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.5/",
    "source": "https://commons.wikimedia.org/wiki/File:Fagerborg_kirke.jpg",
    "year": 2006,
    "alt": "Fagerborg kirke",
    "width": 425,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Hans-Petter Fjeld",
    "caption": "Fagerborg kirke"
  },
  "Oslo Nye Teater": {
    "src": "assets/kulturarenaer/oslo-nye.jpg",
    "title": "Oslo Nye Teater, Rosenkrantzgate 10, Oslo.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Oslo_Nye_Teater%2C_Rosenkrantzgate_10%2C_Oslo.jpg",
    "year": 2022,
    "alt": "Oslo Nye Teaters hovedscene i Rosenkrantz' gate",
    "width": 480,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Ssu",
    "caption": "Oslo Nye Teaters hovedscene i Rosenkrantz' gate"
  },
  "Rødtvet kirke": {
    "src": "assets/kulturarenaer/rodvet-kirke.jpg",
    "title": "Rødtvet kirke.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:R%C3%B8dtvet_kirke.jpg",
    "year": 2007,
    "alt": "Rødtvet kirke",
    "width": 640,
    "height": 341,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Chell Hill",
    "caption": "Rødtvet kirke"
  },
  "Frogner stadion": {
    "src": "assets/kulturarenaer/frogner-stadion.jpg",
    "title": "Frogner stadion, Oslo 2022.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Frogner_stadion%2C_Oslo_2022.jpg",
    "year": 2022,
    "alt": "Frogner stadion i desember",
    "width": 640,
    "height": 480,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Ssu",
    "caption": "Frogner stadion i desember"
  },
  "Haugenstuahallen": {
    "src": "assets/kulturarenaer/haugenstuahallen.jpg",
    "title": "2012-08 Stovnerbanen.jpg",
    "license": "CC BY-SA 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/",
    "source": "https://commons.wikimedia.org/wiki/File:2012-08_Stovnerbanen.jpg",
    "year": 2012,
    "alt": "Stovnerbanen med Haugenstuahallen i bakgrunnen",
    "width": 640,
    "height": 350,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "author": "Chell Hill",
    "caption": "Stovnerbanen med Haugenstuahallen i bakgrunnen"
  }
});
function arenaPhoto(name,city){if(city!=="Oslo")return null;if(name==="Bymuseet")return ARENA_PHOTOS["frogner-hovedgard"];if(Object.prototype.hasOwnProperty.call(ADDITIONAL_ARENA_PHOTOS,name))return ADDITIONAL_ARENA_PHOTOS[name];const place=MAP_PLACES.find(p=>p.venues.includes(name));return place&&Object.prototype.hasOwnProperty.call(ARENA_PHOTOS,place.id)?ARENA_PHOTOS[place.id]:null}
// Redaksjonelt kontrollerte motivbilder. Ingen automatisk kobling på søkeord eller arena.
const EVENT_PHOTOS=Object.freeze({
  "jul-i-vinterland": {
    "src": "assets/kulturarrangementer/jul-i-vinterland.jpg",
    "width": 640,
    "height": 480,
    "title": "Julemarked i Spikersuppa, Oslo 2024.jpg",
    "caption": "Julemarked i Spikersuppa, 2024",
    "alt": "Julemarkedet i Spikersuppa i desember 2024",
    "year": "2024",
    "credit": "Foto: Ssu",
    "source": "https://commons.wikimedia.org/wiki/File:Julemarked_i_Spikersuppa%2C_Oslo_2024.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "john-savio": {
    "src": "assets/kulturarrangementer/john-savio.jpg",
    "width": 533,
    "height": 640,
    "title": "John Savio selfportrait.jpg",
    "caption": "Verk av kunstneren: selvportrett, før 1938",
    "alt": "Selvportrett av John Savio",
    "year": "før 1938",
    "credit": "Kunstverk: John Savio",
    "source": "https://commons.wikimedia.org/wiki/File:John_Savio_selfportrait.jpg",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "oystein-sunde": {
    "src": "assets/kulturarrangementer/oystein-sunde.jpg",
    "width": 501,
    "height": 640,
    "title": "Øystein Sunde Cosmopolite (205830).jpg",
    "caption": "Artistfoto fra Cosmopolite, 2017",
    "alt": "Øystein Sunde med gitar under konsert ved Cosmopolite",
    "year": "2017",
    "credit": "Foto: Tore Sætre / Wikimedia",
    "source": "https://commons.wikimedia.org/wiki/File:%C3%98ystein_Sunde_Cosmopolite_%28205830%29.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "jethro-tull": {
    "src": "assets/kulturarrangementer/jethro-tull.jpg",
    "width": 640,
    "height": 604,
    "title": "Ian Anderson - Jethro Tull live in Cambridge 23rd April 2024 (53688414617).jpg",
    "caption": "Artistfoto: Ian Anderson i Cambridge, 2024",
    "alt": "Ian Anderson fra Jethro Tull under konsert i Cambridge",
    "year": "2024",
    "credit": "Foto: Steve Knight",
    "source": "https://commons.wikimedia.org/wiki/File:Ian_Anderson_-_Jethro_Tull_live_in_Cambridge_23rd_April_2024_%2853688414617%29.jpg",
    "license": "CC BY 2.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/2.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "tommy-tee": {
    "src": "assets/kulturarrangementer/tommy-tee.jpg",
    "width": 584,
    "height": 640,
    "title": "Tommy Tee (215255).jpg",
    "caption": "Artistfoto fra Quartfestivalen, 2016",
    "alt": "Tommy Tee på Quartfestivalen i Kristiansand",
    "year": "2016",
    "credit": "Foto: Tore Sætre / Wikimedia",
    "source": "https://commons.wikimedia.org/wiki/File:Tommy_Tee_%28215255%29.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "timothy-garton-ash": {
    "src": "assets/kulturarrangementer/timothy-garton-ash.jpg",
    "width": 640,
    "height": 427,
    "title": "Timothy-Garton-Ash-Daniel-Vegel-CEU-Lecture-2017.jpg",
    "caption": "Forfatterfoto: foredrag ved CEU, 2017",
    "alt": "Timothy Garton Ash holder foredrag ved CEU",
    "year": "2017",
    "credit": "Foto: Daniel Vegel (www.vegeldaniel.com)",
    "source": "https://commons.wikimedia.org/wiki/File:Timothy-Garton-Ash-Daniel-Vegel-CEU-Lecture-2017.jpg",
    "license": "CC BY 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret"
  },
  "rocio-molina": {
    "src": "assets/kulturarrangementer/rocio-molina.jpg",
    "width": 640,
    "height": 519,
    "title": "Rocío Molina en junio de 2019.png",
    "caption": "Artistbilde fra video, 2019",
    "alt": "Rocío Molina i juni 2019",
    "year": "2019",
    "credit": "Videobilde: Abya Yala Televisión",
    "source": "https://commons.wikimedia.org/wiki/File:Roc%C3%ADo_Molina_en_junio_de_2019.png",
    "license": "CC BY 3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "originalVideo": "https://www.youtube.com/watch?v=4dAykcEKz98"
  },
  "beethoven": {
    "src": "assets/kulturarrangementer/beethoven.jpg",
    "title": "Beethoven 1820.jpg",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Beethoven_1820.jpg",
    "year": "1820",
    "alt": "Komponisten Ludwig van Beethoven, portrett fra 1820 – ikke fra konserten",
    "width": 515,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Kunstverk: Joseph Karl Stieler",
    "caption": "Komponisten Ludwig van Beethoven, portrett fra 1820 – ikke fra konserten"
  },
  "verdi": {
    "src": "assets/kulturarrangementer/verdi.jpg",
    "title": "Giuseppe Verdi by Giovanni Boldini.jpg",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Giuseppe_Verdi_by_Giovanni_Boldini.jpg",
    "year": "1886",
    "alt": "Komponisten Giuseppe Verdi, portrett fra 1886 – ikke fra forestillingen",
    "width": 467,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Kunstverk: Giovanni Boldini",
    "caption": "Komponisten Giuseppe Verdi, portrett fra 1886 – ikke fra forestillingen"
  },
  "wagner": {
    "src": "assets/kulturarrangementer/wagner.jpg",
    "title": "Richard Wagner. Franz Hanfstaengl, München, 1871.jpg",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Richard_Wagner._Franz_Hanfstaengl%2C_M%C3%BCnchen%2C_1871.jpg",
    "year": "1871",
    "alt": "Komponisten Richard Wagner, portrett fra 1871 – ikke fra forestillingen",
    "width": 493,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Foto: Franz Hanfstaengl",
    "caption": "Komponisten Richard Wagner, portrett fra 1871 – ikke fra forestillingen"
  },
  "bettan": {
    "src": "assets/kulturarrangementer/bettan.jpg",
    "title": "Elisabeth \"Bettan\" Andreassen.jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Elisabeth_%22Bettan%22_Andreassen.jpg",
    "year": "2025",
    "alt": "Artistfoto av Elisabeth Andreassen fra 2025 – ikke fra julekonserten",
    "width": 427,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Foto: MandyPettersen",
    "caption": "Artistfoto av Elisabeth Andreassen fra 2025 – ikke fra julekonserten"
  },
  "la-boheme": {
    "src": "assets/kulturarrangementer/la-boheme.jpg",
    "title": "La Boheme poster by Hohenstein.PNG",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:La_Boheme_poster_by_Hohenstein.PNG",
    "year": "1896",
    "alt": "Historisk plakat for La bohème, 1896 – ikke fra Oslo-oppsetningen",
    "width": 427,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Plakat: Adolfo Hohenstein",
    "caption": "Historisk plakat for La bohème, 1896 – ikke fra Oslo-oppsetningen"
  },
  "dickens": {
    "src": "assets/kulturarrangementer/dickens.jpg",
    "title": "Charles Dickens NPG 166645.jpg",
    "license": "Public Domain Mark 1.0",
    "licenseUrl": "https://creativecommons.org/publicdomain/mark/1.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Charles_Dickens_NPG_166645.jpg",
    "year": "1867",
    "alt": "Charles Dickens, forfatteren bak En julefortelling, 1867 – ikke fra forestillingen",
    "width": 489,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Foto: London Stereoscopic & Photographic Company",
    "caption": "Charles Dickens, forfatteren bak En julefortelling, 1867 – ikke fra forestillingen"
  },
  "gundelach": {
    "src": "assets/kulturarrangementer/gundelach.jpg",
    "title": "Kai Gundelach Piknik i Parken 2017 (193824).jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:Kai_Gundelach_Piknik_i_Parken_2017_%28193824%29.jpg",
    "year": "2017",
    "alt": "Artistfoto fra Piknik i Parken, 2017 – ikke fra DJ-kvelden",
    "width": 574,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Foto: Tore Sætre / Wikimedia",
    "caption": "Artistfoto fra Piknik i Parken, 2017 – ikke fra DJ-kvelden"
  },
  "frank-znort": {
    "src": "assets/kulturarrangementer/frank-znort.jpg",
    "title": "Jørund Vålandsmyr Blå 2018 (233201).jpg",
    "license": "CC BY-SA 4.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "source": "https://commons.wikimedia.org/wiki/File:J%C3%B8rund_V%C3%A5landsmyr_Bl%C3%A5_2018_%28233201%29.jpg",
    "year": "2018",
    "alt": "Arkivfoto: Jørund Vålandsmyr med Frank Znort Quartet på BLÅ i 2018 – ikke fra denne konserten",
    "width": 640,
    "height": 640,
    "version": "Nedskalert, komprimert JPEG; ikke beskåret",
    "credit": "Foto: Tore Sætre / Wikimedia",
    "caption": "Arkivfoto: Jørund Vålandsmyr med Frank Znort Quartet på BLÅ i 2018 – ikke fra denne konserten"
  }
});
const EVENT_PHOTO_BINDINGS=Object.freeze({
  "julivinterland-2026-12-14": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-15": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-16": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-17": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-18": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-19": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-20": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "munch-savio-dropin-20270115-1200": {
    "photo": "john-savio",
    "title": "John Savio – Motstemmen: drop-in-omvisning",
    "venue": "MUNCH, 9. etasje",
    "city": "Oslo",
    "source": "MUNCH",
    "url": "https://www.munch.no/hva_skjer/omv-savio-drop-in/"
  },
  "munch-savio-medlem-20270126-1545": {
    "photo": "john-savio",
    "title": "John Savio – Motstemmen: medlemsomvisning",
    "venue": "MUNCH, 9. etasje",
    "city": "Oslo",
    "source": "MUNCH",
    "url": "https://www.munch.no/hva_skjer/omvisning-for-medlem-john-savio/"
  },
  "munch-savio-medlem-20270128-1700": {
    "photo": "john-savio",
    "title": "John Savio – Motstemmen: medlemsomvisning",
    "venue": "MUNCH, 9. etasje",
    "city": "Oslo",
    "source": "MUNCH",
    "url": "https://www.munch.no/hva_skjer/omvisning-for-medlem-john-savio/"
  },
  "munch-savio-medlem-20270330-1545": {
    "photo": "john-savio",
    "title": "John Savio – Motstemmen: medlemsomvisning",
    "venue": "MUNCH, 9. etasje",
    "city": "Oslo",
    "source": "MUNCH",
    "url": "https://www.munch.no/hva_skjer/omvisning-for-medlem-john-savio/"
  },
  "munch-savio-medlem-20270401-1700": {
    "photo": "john-savio",
    "title": "John Savio – Motstemmen: medlemsomvisning",
    "venue": "MUNCH, 9. etasje",
    "city": "Oslo",
    "source": "MUNCH",
    "url": "https://www.munch.no/hva_skjer/omvisning-for-medlem-john-savio/"
  },
  "rockefeller-vhuvwcjxg0": {
    "photo": "oystein-sunde",
    "title": "Øystein Sunde",
    "venue": "Sentrum Scene",
    "city": "Oslo",
    "source": "Rockefeller / John Dee / Sentrum Scene",
    "url": "https://www.rockefeller.no/events/oystein-sunde/vHUVwCjxg0"
  },
  "rockefeller-uvvoirihkx": {
    "photo": "oystein-sunde",
    "title": "Øystein Sunde",
    "venue": "Sentrum Scene",
    "city": "Oslo",
    "source": "Rockefeller / John Dee / Sentrum Scene",
    "url": "https://www.rockefeller.no/events/oystein-sunde/uvvoIRIHKX"
  },
  "okh-jethro-tull-20270124": {
    "photo": "jethro-tull",
    "title": "Jethro Tull",
    "venue": "Oslo Konserthus, Store sal",
    "city": "Oslo",
    "source": "Oslo Konserthus",
    "url": "https://oslokonserthus.no/program/jethro-tull-3"
  },
  "rockefeller-9vqviww3r7": {
    "photo": "tommy-tee",
    "title": "Tommy Tee",
    "venue": "Sentrum Scene",
    "city": "Oslo",
    "source": "Rockefeller / John Dee / Sentrum Scene",
    "url": "https://www.rockefeller.no/events/event/9VqviWw3R7"
  },
  "litteraturhuset-20270208-1900": {
    "photo": "timothy-garton-ash",
    "title": "Den europeiske drømmen: Timothy Garton Ash",
    "venue": "Litteraturhuset",
    "city": "Oslo",
    "source": "Litteraturhuset",
    "url": "https://www.litteraturhuset.no/nb/arrangement/den-europeiske-droemmen-timothy-garton-ash-08022027"
  },
  "dansenshus-calentamiento-20270402-1900": {
    "photo": "rocio-molina",
    "title": "Rocío Molina – Calentamiento",
    "venue": "Dansens Hus, Hovedscenen",
    "city": "Oslo",
    "source": "Dansens Hus",
    "url": "https://www.dansenshus.com/forestillinger/rocio-molina-calentamiento"
  },
  "dansenshus-calentamiento-20270403-1700": {
    "photo": "rocio-molina",
    "title": "Rocío Molina – Calentamiento",
    "venue": "Dansens Hus, Hovedscenen",
    "city": "Oslo",
    "source": "Dansens Hus",
    "url": "https://www.dansenshus.com/forestillinger/rocio-molina-calentamiento"
  },
  "dansenshus-calentamiento-20270404-1900": {
    "photo": "rocio-molina",
    "title": "Rocío Molina – Calentamiento",
    "venue": "Dansens Hus, Hovedscenen",
    "city": "Oslo",
    "source": "Dansens Hus",
    "url": "https://www.dansenshus.com/forestillinger/rocio-molina-calentamiento"
  },
  "ofo-beethoven9-20270114": {
    "photo": "beethoven",
    "title": "Hør Beethovens niende symfoni",
    "venue": "Oslo Konserthus",
    "city": "Oslo",
    "source": "Oslo-filharmonien",
    "url": "https://ofo.no/no/konserter/2027-01-14/hor-beethoven-niende-symfoni"
  },
  "ofo-beethoven9-20270115": {
    "photo": "beethoven",
    "title": "Hør Beethovens niende symfoni",
    "venue": "Oslo Konserthus",
    "city": "Oslo",
    "source": "Oslo-filharmonien",
    "url": "https://ofo.no/no/konserter/2027-01-14/hor-beethoven-niende-symfoni"
  },
  "opera-otello-20270213-1800": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270217-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270219-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270224-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270227-1800": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270302-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270310-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-otello-20270312-1900": {
    "photo": "verdi",
    "title": "Otello",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/otello-opera/"
  },
  "opera-rhingullet-20270122-1900": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270124-1500": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270128-1900": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270131-1500": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270204-1900": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270206-1800": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270209-1900": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "opera-rhingullet-20270211-1930": {
    "photo": "wagner",
    "title": "Rhingullet",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/rhingullet-opera/"
  },
  "ullern-kirke-20261222": {
    "photo": "bettan",
    "title": "Julekonsert med Elisabeth Andreassen, Rein Alexander og Kim Rysstad",
    "venue": "Ullern kirke",
    "city": "Oslo",
    "source": "Ullern menighet",
    "url": "https://www.eventim.no/event/deilig-er-jorden-ullern-kirke-21549813/"
  },
  "julivinterland-2026-12-21": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-22": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-23": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-25": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-26": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-27": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-28": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-29": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-30": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2026-12-31": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2027-01-01": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2027-01-02": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "julivinterland-2027-01-03": {
    "photo": "jul-i-vinterland",
    "title": "Jul i Vinterland",
    "venue": "Spikersuppa",
    "city": "Oslo",
    "source": "Jul i Vinterland",
    "url": "https://www.julivinterland.no/info/hva-er-apningstidene-pa-jul-i-vinterland"
  },
  "opera-la-boheme-20261229-1800": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20261231-1500": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270102-1800": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270105-1900": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270107-1900": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270113-1900": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270115-1900": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "opera-la-boheme-20270116-1800": {
    "photo": "la-boheme",
    "title": "La bohème",
    "venue": "Operaen, Hovedscenen",
    "city": "Oslo",
    "source": "Den Norske Opera & Ballett",
    "url": "https://www.operaen.no/forestillinger/la-boheme-opera/"
  },
  "nt-julefortelling-20261221-1700": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261222-1630": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261223-1630": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261226-1400": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261226-1730": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261228-1400": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261229-1700": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261230-1400": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "nt-julefortelling-20261231-1500": {
    "photo": "dickens",
    "title": "En julefortelling",
    "venue": "Nationaltheatret, Hovedscenen",
    "city": "Oslo",
    "source": "Nationaltheatret",
    "url": "https://www.nationaltheatret.no/kalender"
  },
  "blaa-gundelach-20261226": {
    "photo": "gundelach",
    "title": "Gundelach (DJ)",
    "venue": "BLÅ",
    "city": "Oslo",
    "source": "BLÅ",
    "url": "https://www.blaaoslo.no/?p=858"
  },
  "blaa-frank-znort-20261227-1630": {
    "photo": "frank-znort",
    "title": "Frank Znort Quartet",
    "venue": "BLÅ",
    "city": "Oslo",
    "source": "BLÅ",
    "url": "https://www.blaaoslo.no/events/frank-znort-quartet/M81GiYX0wH"
  },
  "blaa-frank-znort-20270103-1630": {
    "photo": "frank-znort",
    "title": "Frank Znort Quartet",
    "venue": "BLÅ",
    "city": "Oslo",
    "source": "BLÅ",
    "url": "https://www.blaaoslo.no/events/frank-znort-quartet/MMlCFme3dl"
  }
});
function eventPhoto(e){
  if(!e||!Object.prototype.hasOwnProperty.call(EVENT_PHOTO_BINDINGS,e.id))return null;
  const binding=EVENT_PHOTO_BINDINGS[e.id];
  if(["title","venue","city","source","url"].some(key=>e[key]!==binding[key]))return null;
  return EVENT_PHOTOS[binding.photo]||null;
}
const CATEGORY_PHOTOS=Object.freeze({
  "Teater":"nationaltheatret","Musikk":"oslo-konserthus","Film":"cinemateket",
  "Dans og ballett":"opera","Kunst og museum":"nasjonalmuseet","Litteratur":"litteraturhuset",
  "Fotball og idrett":"jordal-amfi","Barn og familie":"teknisk",
  "Festival og marked":"jul-i-vinterland","Foredrag og debatt":"nasjonalbiblioteket",
  "Kurs og verksted":"teknisk","Byliv og frivillighet":"radhuset"
});
function photoChoices(e){
  const results=[], seen=new Set();
  function add(p,kind){
    if(!p||seen.has(p.src))return;
    seen.add(p.src);
    let caption=p.caption||p.alt, credit=p.credit||("Foto: "+p.author);
    if(kind==="arena")caption="Arenafoto: "+caption+" · "+p.year;
    if(kind==="illustration")caption="Kategoriillustrasjon: "+caption+" (ikke fra arrangementet)";
    results.push({...p,kind,caption,credit});
  }
  add(eventPhoto(e),"event");
  add(arenaPhoto(e.venue,e.city),"arena");
  const id=CATEGORY_PHOTOS[e.category];
  const illustration=Object.prototype.hasOwnProperty.call(ARENA_PHOTOS,id)?ARENA_PHOTOS[id]:Object.prototype.hasOwnProperty.call(EVENT_PHOTOS,id)?EVENT_PHOTOS[id]:null;
  add(illustration,"illustration");
  add(ARENA_PHOTOS.radhuset,"illustration");
  add(ARENA_PHOTOS.nasjonalmuseet,"illustration");
  return results;
}
function displayPhoto(e){return photoChoices(e)[0]||null}
function mapGroups(events){const index=new Map();for(const place of MAP_PLACES)for(const name of place.venues)index.set(name,place);const groups=new Map();for(const e of events){const place=e.city==="Oslo"?index.get(e.venue):null;if(!place)continue;if(!groups.has(place.id))groups.set(place.id,{...place,count:0,entries:new Map()});const g=groups.get(place.id);g.count++;g.entries.set(e.venue,(g.entries.get(e.venue)||0)+1)}return [...groups.values()].map(g=>({...g,entries:[...g.entries].map(([name,count])=>({name,count}))})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"nb-NO"))}
function safeUrl(s){try{const u=new URL(s);return u.protocol==="https:"?u.href:null}catch{return null}}
function formatPrice(e){if(e.price===0)return "Gratis";if(Number.isFinite(e.price)&&e.price>0)return e.price+" kr";if(e.priceBasis==="adult-from"&&Number.isFinite(e.priceFrom)&&e.priceFrom>0)return "Voksen fra "+e.priceFrom+" kr";if(Number.isFinite(e.priceFrom)&&Number.isFinite(e.priceTo)&&e.priceTo>=e.priceFrom){if(e.priceFrom===0)return "0–"+e.priceTo+" kr · avhenger av billettkategori";return e.priceFrom===e.priceTo?e.priceFrom+" kr":e.priceFrom+"–"+e.priceTo+" kr"}if(Number.isFinite(e.priceFrom)&&e.priceFrom>0)return "Fra "+e.priceFrom+" kr";return "Pris ikke oppgitt"}
if(typeof module!=="undefined")module.exports={osloDate,plusDays,filterEvents,safeUrl,districtOptions,UNKNOWN_DISTRICT,formatPrice,groupCounts,weekendRange,venueProfile,mapGroups,MAP_PLACES,arenaPhoto,ARENA_PHOTOS,eventPhoto,EVENT_PHOTOS,EVENT_PHOTO_BINDINGS,ADDITIONAL_ARENA_PHOTOS,photoChoices,displayPhoto};
if(!root.document)return;
const d=root.document, mount=d.querySelector("[data-kalender]");if(!mount)return;
const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const form=mount.querySelector("form"),status=mount.querySelector("[data-status]"),list=mount.querySelector("[data-events]");
function link(label,url){const a=el("a",label);const href=safeUrl(url);if(href)a.href=href;return a}
function renderEventPhoto(e){
  const photos=photoChoices(e);
  function renderAt(i){
    const p=photos[i];if(!p)return null;
    const figure=el("figure",undefined,"kalender-bildeflate "+(p.kind==="event"?"kalender-motivfoto":p.kind==="arena"?"kalender-arenafoto":"kalender-kategoriillustrasjon")),img=el("img"),credit=el("figcaption");
    figure.dataset.photoKind=p.kind;if(p.kind==="event")figure.dataset.eventPhoto=e.id;
    img.alt=p.alt;img.width=p.width;img.height=p.height;img.loading="lazy";img.decoding="async";
    img.addEventListener("error",()=>{const next=renderAt(i+1);if(next)figure.replaceWith(next);else figure.remove()},{once:true});
    const sources=el("span",undefined,"kalender-motiv-kilder");
    sources.append(link("Bildekilde",p.source),link(p.license,p.licenseUrl));
    if(p.originalVideo)sources.append(link("Originalvideo",p.originalVideo));
    credit.append(el("strong",p.caption),el("span",p.credit),sources,el("span",p.version,"kalender-motiv-versjon"));
    figure.append(img,credit);img.src=p.src;return figure;
  }
  return renderAt(0);
}

fetch("data/kulturkalender.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{
const cat=form.elements.category;for(const c of data.categories){const o=el("option",c);o.value=c;cat.append(o)}
const city=form.elements.city;for(const c of [...new Set(data.events.map(e=>e.city))].sort()){const o=el("option",c);o.value=c;city.append(o)}if(mount.dataset.city){city.value=mount.dataset.city;city.disabled=true}
const district=form.elements.district,venue=form.elements.venue;
const discovery=mount.querySelector("[data-discovery]");
function syncVenues(){if(!venue)return;const previous=venue.value;const entries=[...new Set(data.events.filter(e=>(!city.value||e.city===city.value)&&(!district?.value||(district.value===UNKNOWN_DISTRICT?!e.district:e.district===district.value))).map(e=>e.venue).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"nb-NO"));venue.replaceChildren();const all=el("option","Alle arenaer");all.value="";venue.append(all);for(const name of entries){const o=el("option",name);o.value=name;venue.append(o)}venue.value=entries.includes(previous)?previous:"";}
function chooseDiscovery(field,value){form.elements.period.value="7";cat.value="";if(district)district.value="";syncVenues();if(venue)venue.value="";form.elements.query.value="";form.elements.priceFilter.value="";form.elements.availability.value="";if(field==="category")cat.value=value;else if(venue)venue.value=value;render();status.scrollIntoView({block:"nearest"});}
function renderDiscovery(){if(!discovery)return;const week=filterEvents(data.events,{period:"7",city:city.value});const sections=[["category","[data-discovery-categories]",6],["venue","[data-discovery-venues]",8]];for(const [field,selector,max] of sections){const target=discovery.querySelector(selector);target.replaceChildren();for(const item of groupCounts(week,field).slice(0,max)){const b=el("button",undefined,"kalender-utforsk-knapp");b.type="button";b.dataset.discoveryField=field;b.dataset.discoveryValue=item.label;b.append(el("span",item.label),el("strong",String(item.count)),el("small",item.count===1?"oppføring":"oppføringer"));b.addEventListener("click",()=>chooseDiscovery(field,item.label));target.append(b)}}discovery.hidden=!week.length;}
function syncDistricts(){if(!district)return;const previous=district.value;const options=districtOptions(data.events,city.value);district.replaceChildren();const all=el("option","Alle bydeler");all.value="";district.append(all);for(const name of options){const o=el("option",name===UNKNOWN_DISTRICT?"Bydel ikke registrert":name);o.value=name;district.append(o)}district.value=options.includes(previous)?previous:"";district.disabled=options.length===0}
syncDistricts();syncVenues();renderDiscovery();
function syncQuick(){for(const b of mount.querySelectorAll("[data-period]"))b.setAttribute("aria-pressed",String(b.dataset.period===form.elements.period.value));for(const b of mount.querySelectorAll("[data-free]"))b.setAttribute("aria-pressed",String(form.elements.priceFilter.value==="free"))}
for(const b of mount.querySelectorAll("[data-period]"))b.addEventListener("click",()=>{form.elements.period.value=b.dataset.period;render()});
for(const b of mount.querySelectorAll("[data-free]"))b.addEventListener("click",()=>{form.elements.priceFilter.value=form.elements.priceFilter.value==="free"?"":"free";render()});
for(const b of mount.querySelectorAll("[data-view]"))b.addEventListener("click",()=>{const mode=b.dataset.view;list.dataset.view=mode;for(const other of mount.querySelectorAll("[data-view]"))other.setAttribute("aria-pressed",String(other.dataset.view===mode));});
mount.querySelector("[data-reset]")?.addEventListener("click",()=>{form.reset();if(mount.dataset.city)city.value=mount.dataset.city;syncDistricts();if(district)district.value="";syncVenues();if(venue)venue.value="";renderDiscovery();render()});
const arenaMount=mount.querySelector("[data-arena-profile]");
function renderArena(){if(!arenaMount)return;const p=venueProfile(data.events,{venue:venue?.value||"",city:city.value,district:district?.value||""});arenaMount.replaceChildren();arenaMount.hidden=!p;if(!p)return;const top=el("div",undefined,"arena-profil-top"),heading=el("div");heading.append(el("p","KULTURARENA / PROGRAM","lokal-kicker"),el("h3",p.name),el("p",p.places.join(" · ")||"Område ikke registrert","arena-omrade"));const back=el("button","Alle arenaer","arena-tilbake");back.type="button";back.addEventListener("click",()=>{venue.value="";render();venue.focus()});top.append(heading,back);arenaMount.append(top);const overview=el("div",undefined,"arena-oversikt"),program=el("div",undefined,"arena-programoversikt");overview.append(program);arenaMount.append(overview);if(p.photo){const figure=el("figure",undefined,"arena-foto"),img=el("img"),credit=el("figcaption");img.src=p.photo.src;img.alt=p.photo.alt;img.width=p.photo.width;img.height=p.photo.height;img.loading="lazy";img.decoding="async";img.addEventListener("error",()=>{figure.remove();overview.classList.remove("has-photo")},{once:true});credit.append(el("span",(p.photo.caption||"Arenafoto")+" · "+p.photo.year+" · Foto: "+p.photo.author),link("Originalfoto",p.photo.source),link(p.photo.license,p.photo.licenseUrl),el("span","Nedskalert til "+p.photo.width+" px, ikke beskåret","arena-foto-versjon"));figure.append(img,credit);overview.classList.add("has-photo");overview.prepend(figure)}const stats=el("div",undefined,"arena-tall");for(const [label,value] of [["Kommende oppføringer",p.total],["Neste 7 dager",p.week],["I helgen",p.weekend],["Gratis, planlagt",p.free]]){const item=el("div");item.append(el("strong",String(value)),el("span",label));stats.append(item)}program.append(stats);if(p.categories.length){const topics=el("div",undefined,"arena-tema");for(const c of p.categories)topics.append(el("span",c.label));program.append(topics)}if(p.next.length){const upcoming=el("div",undefined,"arena-neste");upcoming.append(el("h4","Neste registrerte arrangementer"));for(const e of p.next){const row=el("div",undefined,"arena-programrad"),date=el("time",new Intl.DateTimeFormat("nb-NO",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(e.date+"T12:00:00Z"))+(e.time?" · "+e.time:""));date.dateTime=e.date+(e.time?"T"+e.time:"");row.append(date,link(e.title,e.url),el("span",formatPrice(e)));upcoming.append(row)}program.append(upcoming)}const all=el("button","Se hele arenaprogrammet ↓","arena-alle");all.type="button";all.addEventListener("click",()=>{form.elements.period.value="all";cat.value="";form.elements.query.value="";form.elements.priceFilter.value="";form.elements.availability.value="";render();status.scrollIntoView({block:"nearest"})});program.append(all,el("p","Bygger på registrerte kalenderoppføringer, ikke en fullstendig oversikt over arenaens program. Billettstatus og pris må kontrolleres hos arrangøren.","arena-forbehold"));}
const mapPanel=mount.querySelector("[data-map-panel]"),mapToggle=mount.querySelector("[data-map-toggle]"),mapLoad=mount.querySelector("[data-map-load]"),mapCanvas=mount.querySelector("[data-map-canvas]"),mapList=mount.querySelector("[data-map-list]"),mapStatus=mount.querySelector("[data-map-status]"),mapError=mount.querySelector("[data-map-error]");let currentGroups=[],activeMap=null,markerLayer=null,loadingMap=null;
function selectMapVenue(name){if(!venue)return;if([...venue.options].some(o=>o.value===name)){venue.value=name;render();arenaMount?.scrollIntoView({block:"start"})}}
function mapEntryButtons(group){const wrap=el("div",undefined,"kulturkart-valg");for(const entry of group.entries){const b=el("button",entry.name+" · "+entry.count);b.type="button";b.dataset.mapVenue=entry.name;b.addEventListener("click",()=>selectMapVenue(entry.name));wrap.append(b)}return wrap}
function updateMapMarkers(){if(!activeMap||!markerLayer||mapPanel.hidden)return;markerLayer.clearLayers();const points=[];for(const g of currentGroups){const icon=root.L.divIcon({className:"kulturkart-pin",html:String(g.count),iconSize:[32,32],iconAnchor:[16,16]});const marker=root.L.marker([g.lat,g.lon],{icon,title:g.name,alt:g.name,keyboard:true});const content=el("div",undefined,"kulturkart-popup");content.append(el("strong",g.name),mapEntryButtons(g));marker.bindPopup(content);marker.addTo(markerLayer);points.push([g.lat,g.lon])}if(points.length===1)activeMap.setView(points[0],15);else if(points.length>1)activeMap.fitBounds(points,{padding:[30,30],maxZoom:15});else activeMap.setView([59.92,10.75],12)}
function renderMap(events){if(!mapPanel)return;currentGroups=mapGroups(events);const covered=currentGroups.reduce((n,g)=>n+g.count,0);mapStatus.textContent=covered+" av "+events.length+" oppføringer kan kartfestes · "+currentGroups.length+" steder";mapList.replaceChildren();for(const g of currentGroups){const item=el("div",undefined,"kulturkart-arena");item.append(el("strong",g.name),mapEntryButtons(g),link("Koordinatkilde",g.source));if(g.locationSource)item.append(link("Arenaens adresse",g.locationSource));mapList.append(item)}if(!currentGroups.length)mapList.append(el("p","Ingen kartfestede arenaer i dette utvalget."));updateMapMarkers()}
mapToggle?.addEventListener("click",()=>{mapPanel.hidden=!mapPanel.hidden;mapToggle.setAttribute("aria-expanded",String(!mapPanel.hidden));if(activeMap&&!mapPanel.hidden){activeMap.invalidateSize();updateMapMarkers()}});
function loadLeaflet(){if(loadingMap)return loadingMap;loadingMap=new Promise((resolve,reject)=>{const style=d.createElement("link");style.rel="stylesheet";style.href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";style.integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";style.crossOrigin="anonymous";const script=d.createElement("script");script.src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";script.integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";script.crossOrigin="anonymous";let cssReady=false,jsReady=!!root.L,settled=false;const finish=()=>{if(!settled&&cssReady&&jsReady){settled=true;root.clearTimeout(timeout);resolve()}};const fail=()=>{if(settled)return;settled=true;root.clearTimeout(timeout);style.remove();script.remove();reject(Error("Kartbibliotek utilgjengelig"))};const timeout=root.setTimeout(fail,12000);style.onload=()=>{cssReady=true;finish()};style.onerror=fail;script.onload=()=>{jsReady=!!root.L;jsReady?finish():fail()};script.onerror=fail;d.head.append(style);if(!jsReady)d.head.append(script)}).catch(error=>{loadingMap=null;throw error});return loadingMap}
mapLoad?.addEventListener("click",async()=>{if(activeMap)return;mapLoad.disabled=true;mapLoad.textContent="Laster kart…";mapError.hidden=true;try{await loadLeaflet();mapCanvas.hidden=false;activeMap=root.L.map(mapCanvas,{scrollWheelZoom:false}).setView([59.92,10.75],12);const tiles=root.L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'});tiles.on("tileerror",()=>{mapError.hidden=false});tiles.addTo(activeMap);markerLayer=root.L.layerGroup().addTo(activeMap);activeMap.invalidateSize();updateMapMarkers();mapLoad.textContent="Kart lastet"}catch{if(activeMap){activeMap.remove();activeMap=null;markerLayer=null}mapCanvas.hidden=true;mapError.hidden=false;mapLoad.disabled=false;mapLoad.textContent="Prøv kartet igjen"}});
function render(){syncQuick();renderArena();const filtered=filterEvents(data.events,{period:form.elements.period.value,category:cat.value,city:city.value,district:district?.value||"",venue:venue?.value||"",query:form.elements.query.value,priceFilter:form.elements.priceFilter.value,availability:form.elements.availability.value});renderMap(filtered);list.replaceChildren();status.textContent=filtered.length+" oppføringer · "+data.coverage+" Sist generell kildekontroll "+data.checked+"."+(data.updated?" Seneste deloppdatering "+data.updated+".":"");
if(!filtered.length){list.append(el("p","Ingen registrerte arrangementer i dette utvalget. Prøv en annen dato, kategori eller bydel. Sjekk arrangørkildene nedenfor."));return}
let lastDate="";
for(const e of filtered){if(e.date!==lastDate){lastDate=e.date;const day=el("h3",undefined,"kalender-dag");const label=el("time",new Intl.DateTimeFormat("nb-NO",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(e.date+"T12:00:00Z")));label.dateTime=e.date;day.append(label);list.append(day)}const card=el("article",undefined,"kalender-kort");const date=new Date(e.date+"T12:00:00Z"),dateRow=el("div",undefined,"kalender-dato"),tile=el("span",undefined,"dato-tall"),month=el("small",new Intl.DateTimeFormat("nb-NO",{month:"short",timeZone:"UTC"}).format(date));tile.append(d.createTextNode(String(date.getUTCDate())),month);tile.setAttribute("aria-hidden","true");const time=el("time",new Intl.DateTimeFormat("nb-NO",{weekday:"long",day:"numeric",month:"long",timeZone:"UTC"}).format(date)+(e.time?" · "+e.time+(e.endTime?"–"+e.endTime:""):" · tid hos arrangør"));time.dateTime=e.date+(e.time?"T"+e.time:"");dateRow.append(tile,time);const venueLine=el("p",undefined,"kalender-arenalinje");if(venue&&e.venue){const b=el("button",e.venue,"kalender-arenalenke");b.type="button";b.addEventListener("click",()=>{if(!mount.dataset.city&&city.value!==e.city){city.value=e.city;syncDistricts();if(district)district.value="";syncVenues();renderDiscovery()}venue.value=e.venue;render();arenaMount?.scrollIntoView({block:"start"})});venueLine.append(b);if(e.district)venueLine.append(d.createTextNode(" · "+e.district));}else venueLine.textContent=e.venue+(e.district?" · "+e.district:"");card.append(dateRow);const motif=renderEventPhoto(e);if(motif)card.append(motif);card.append(el("p",e.category+" · "+e.city,"kalender-meta"),el("h3",e.title),venueLine,el("p",formatPrice(e),"kalender-pris"),el("p",e.status==="avlyst"?"Avlyst":e.status==="utsolgt"?"Utsolgt":"Billettstatus ikke kontrollert"));if(e.priceNote||e.price===0||e.timeNote){const details=el("details"),summary=el("summary","Pris- og programdetaljer");details.append(summary);if(e.priceNote)details.append(el("p",e.priceNote));else if(e.price===0)details.append(el("p","Sjekk eventuelle billettkrav."));if(e.timeNote)details.append(el("p",e.timeNote));card.append(details)}card.append(link("Program / billetter – "+e.source+" ↗",e.url));list.append(card)}}
form.addEventListener("input",ev=>{if(ev.target===city){syncDistricts();renderDiscovery()}if(ev.target===city||ev.target===district)syncVenues();render()});form.addEventListener("submit",ev=>{ev.preventDefault();render()});render()
}).catch(()=>{status.textContent="Kalenderen kunne ikke lastes. Se arrangørkildene nedenfor."});
})(typeof globalThis!=="undefined"?globalThis:this);
