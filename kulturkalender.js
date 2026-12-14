"use strict";
(function(root){
function osloDate(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(x=>[x.type,x.value]));return p.year+"-"+p.month+"-"+p.day}
function plusDays(date,days){const d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10)}
const UNKNOWN_DISTRICT="__unknown__";
// Explicitly held candidates stay in the editorial register, not in public listings.
function publicEvents(events){return events.filter(e=>e.publicationStatus==null||e.publicationStatus==="approved")}
function districtOptions(events,city=""){const selected=events.filter(e=>!city||e.city===city);return [...new Set(selected.map(e=>e.district).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"nb-NO")).concat(selected.some(e=>!e.district)?[UNKNOWN_DISTRICT]:[])}
function filterEvents(events,{today=osloDate(),period="7",category="",city="",district="",query="",priceFilter="",availability=""}={}){const q=query.trim().toLocaleLowerCase("nb-NO");return events.filter(e=>e.date>=today&&(period==="all"||e.date<=plusDays(today,Number(period)-1))&&(!category||e.category===category)&&(!city||e.city===city)&&(!district||(district===UNKNOWN_DISTRICT?!e.district:e.district===district))&&(!priceFilter||priceFilter==="free"&&e.price===0)&&(!availability||e.status==="planlagt")&&(!q||[e.title,e.venue,e.city,e.category,e.district||""].join(" ").toLocaleLowerCase("nb-NO").includes(q))).sort((a,b)=>(a.date+(a.time||"99:99")).localeCompare(b.date+(b.time||"99:99")))}
function safeUrl(s){try{const u=new URL(s);return u.protocol==="https:"?u.href:null}catch{return null}}
function formatPrice(e){if(e.price===0){if(e.priceBasis==="restricted-free")return "Gratis for angitt målgruppe";return "Gratis"}if(Number.isFinite(e.price)&&e.price>0)return e.price+" kr";if(e.priceBasis==="adult-from"&&Number.isFinite(e.priceFrom)&&e.priceFrom>0)return "Voksen fra "+e.priceFrom+" kr";if(Number.isFinite(e.priceFrom)&&Number.isFinite(e.priceTo)&&e.priceTo>=e.priceFrom){if(e.priceFrom===0)return "0–"+e.priceTo+" kr · avhenger av billettkategori";return e.priceFrom===e.priceTo?e.priceFrom+" kr":e.priceFrom+"–"+e.priceTo+" kr"}if(Number.isFinite(e.priceFrom)&&e.priceFrom>0)return "Fra "+e.priceFrom+" kr";return "Pris ikke oppgitt"}
if(typeof module!=="undefined")module.exports={osloDate,plusDays,filterEvents,safeUrl,districtOptions,UNKNOWN_DISTRICT,formatPrice,publicEvents};
if(!root.document)return;
const d=root.document, mount=d.querySelector("[data-kalender]");if(!mount)return;
const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const form=mount.querySelector("form"),status=mount.querySelector("[data-status]"),list=mount.querySelector("[data-events]");
function link(label,url){const a=el("a",label);const href=safeUrl(url);if(href)a.href=href;return a}
fetch("data/kulturkalender.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{
const visibleEvents=publicEvents(data.events);
const cat=form.elements.category;for(const c of data.categories){const o=el("option",c);o.value=c;cat.append(o)}
const city=form.elements.city;for(const c of [...new Set(visibleEvents.map(e=>e.city))].sort()){const o=el("option",c);o.value=c;city.append(o)}if(mount.dataset.city){city.value=mount.dataset.city;city.disabled=true}
const district=form.elements.district;
function syncDistricts(){if(!district)return;const previous=district.value;const options=districtOptions(visibleEvents,city.value);district.replaceChildren();const all=el("option","Alle bydeler");all.value="";district.append(all);for(const name of options){const o=el("option",name===UNKNOWN_DISTRICT?"Bydel ikke registrert":name);o.value=name;district.append(o)}district.value=options.includes(previous)?previous:"";district.disabled=options.length===0}
syncDistricts();
function render(){const filtered=filterEvents(visibleEvents,{period:form.elements.period.value,category:cat.value,city:city.value,district:district?.value||"",query:form.elements.query.value,priceFilter:form.elements.priceFilter.value,availability:form.elements.availability.value});list.replaceChildren();status.textContent=filtered.length+" oppføringer · "+data.coverage+" Sist kildekontroll "+data.checked+".";
if(!filtered.length){list.append(el("p","Ingen registrerte arrangementer i dette utvalget. Prøv en annen dato, kategori eller bydel. Sjekk arrangørkildene nedenfor."));return}
for(const e of filtered){const card=el("article",undefined,"kalender-kort");card.append(el("p",e.category+" · "+e.city,"kalender-meta"),el("h3",e.title),el("p",new Intl.DateTimeFormat("nb-NO",{dateStyle:"full",timeZone:"UTC"}).format(new Date(e.date+"T12:00:00Z"))+(e.time?" kl. "+e.time+(e.endTime?"–"+e.endTime:""):" · klokkeslett hos arrangør")),el("p",e.venue+(e.district?" · "+e.district:"")),el("p",e.status==="avlyst"?"Avlyst":e.status==="utsolgt"?"Utsolgt":"Billettstatus ikke kontrollert"),link("Program / billetter – "+e.source,e.url));card.append(el("p",formatPrice(e),"kalender-pris"));if(e.priceNote)card.append(el("p",e.priceNote));else if(e.price===0)card.append(el("p","Sjekk eventuelle billettkrav."));if(e.timeNote)card.append(el("p",e.timeNote));list.append(card)}}
form.addEventListener("input",ev=>{if(ev.target===city)syncDistricts();render()});form.addEventListener("submit",ev=>{ev.preventDefault();render()});render()
}).catch(()=>{status.textContent="Kalenderen kunne ikke lastes. Se arrangørkildene nedenfor."});
})(typeof globalThis!=="undefined"?globalThis:this);
