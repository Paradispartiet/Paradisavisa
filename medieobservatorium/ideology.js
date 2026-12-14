"use strict";
const axes=[
  [
    "market",
    "Marked, profitt og privat eierskap"
  ],
  [
    "public",
    "Offentlig styring og eierskap"
  ],
  [
    "labor",
    "Arbeidsplikt og arbeidsmoral"
  ],
  [
    "growth",
    "Vekst og produktivitet"
  ],
  [
    "consumption",
    "Forbruk og materiell status"
  ],
  [
    "individual",
    "Individuelt ansvar"
  ],
  [
    "solidarity",
    "Fellesskap og solidaritet"
  ],
  [
    "nation",
    "Nasjonal identitet og suverenitet"
  ],
  [
    "religion",
    "Religiøse normer"
  ],
  [
    "technology",
    "Teknologi som samfunnsideal"
  ],
  [
    "equality",
    "Likhet og omfordeling"
  ],
  [
    "ecology",
    "Natur og økologiske grenser"
  ],
  [
    "freedom",
    "Individuell frihet og selvbestemmelse"
  ],
  [
    "security",
    "Trygghet, orden og kontroll"
  ]
];
function segment(text){
 if(typeof text!=="string"||text.length>50000)throw Error("Ugyldig tekst.");
 return text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean).map((text,i)=>({id:i+1,text}));
}
function profile(text,annotations){
 const units=segment(text),byId=new Map(),validAxes=new Set(axes.map(a=>a[0]));
 if(!units.length||!Array.isArray(annotations))throw Error("Legg inn tekst og vurderinger.");
 for(const r of annotations){
  if(!r||!Number.isInteger(r.id)||r.id<1||r.id>units.length||byId.has(r.id)||!["unknown","none","value"].includes(r.status)||!Array.isArray(r.labels))throw Error("Ugyldig avsnittsvurdering.");
  if(r.status!=="value"&&r.labels.length)throw Error("Bare avsnitt med verdipremiss kan få retning.");
  if(r.status!=="unknown"&&(typeof r.note!=="string"||r.note.trim().length<10))throw Error("Begrunn avsnittsvurderingen.");
  if(r.status==="value"){
   if(!r.labels.length||typeof r.evidence!=="string"||r.evidence.trim().length<8||!units[r.id-1].text.includes(r.evidence.trim()))throw Error("Verdipremiss krever ordrett belegg og retning.");
   const seen=new Set();
   for(const l of r.labels){if(!l||!validAxes.has(l.axis)||!["support","critique","mixed"].includes(l.stance)||seen.has(l.axis))throw Error("Ugyldig eller gjentatt retning.");seen.add(l.axis);}
  }
  byId.set(r.id,r);
 }
 const counts={total:units.length,reviewed:0,value:0,none:0,unknown:0};
 const directions=axes.map(([id,name])=>({id,name,support:0,critique:0,mixed:0}));
 for(const u of units){
  const r=byId.get(u.id);
  if(!r||r.status==="unknown"){counts.unknown++;continue;}
  counts.reviewed++;
  if(r.status==="none"){counts.none++;continue;}
  counts.value++;for(const l of r.labels)directions.find(a=>a.id===l.axis)[l.stance]++;
 }
 return {method:"ideology-paragraph-v1",counts,density:counts.unknown?null:Math.round(100*counts.value/counts.total),range:[Math.floor(100*counts.value/counts.total),Math.ceil(100*(counts.value+counts.unknown)/counts.total)],directions};
}
const api={axes,segment,profile};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.Ideologimeter=api;
