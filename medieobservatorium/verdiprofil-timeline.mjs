import {STATES} from "./verdiprofil-atlas-view.mjs";
const ok=(v,m)=>{if(!v)throw Error(m);};
const LABELS={support:"Støtte",critique:"Kritikk",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart",unreviewed:"Ikke gjennomgått"};
export function publicationDate(html){
 const matches=[...html.matchAll(/<meta\s+property=["']article:published_time["']\s+content=["'](\d{4}-\d{2}-\d{2})["']\s*\/?>/g)].map(x=>x[1]);
 if(matches.length!==1)return null;
 const date=matches[0],d=new Date(date+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===date?date:null;
}
function bucket(date,period){if(period==="month")return date.slice(0,7);if(period==="quarter")return date.slice(0,4)+"-Q"+Math.ceil(Number(date.slice(5,7))/3);return date.slice(0,4);}
export function timeline(atlas,profiles,axis,period="month"){
 ok(atlas.axes.some(a=>a.id===axis),"Ukjent akse");ok(["month","quarter","year"].includes(period),"Ukjent periode");
 ok(new Set(profiles.map(p=>p.path)).size===profiles.length,"Dupliserte artikler");
 const groups=new Map(),undated=[];
 for(const p of profiles){
  if(!p.published){undated.push(p.path);continue;}
  const date=p.published;ok(/^\d{4}-\d{2}-\d{2}$/.test(date)&&publicationDate('<meta property="article:published_time" content="'+date+'">')===date,"Ugyldig publiseringsdato");
  const row=p.summary.axes.find(a=>a.id===axis),n=p.profile.source.units;
  ok(row&&row.total===n&&n>0&&STATES.every(s=>Number.isInteger(row[s])&&row[s]>=0)&&STATES.reduce((sum,s)=>sum+row[s],0)===n,"Ugyldig aksefordeling");
  const key=bucket(date,period),g=groups.get(key)||{period:key,articles:[],units:0,counts:Object.fromEntries(STATES.map(s=>[s,0]))};
  g.articles.push({path:p.path,title:p.profile.source.title,date,units:n});g.units+=n;for(const s of STATES)g.counts[s]+=row[s];groups.set(key,g);
 }
 const points=[...groups.values()].sort((a,b)=>a.period.localeCompare(b.period)).map(g=>({...g,rates:Object.fromEntries(STATES.map(s=>[s,100*g.counts[s]/g.units])),reviewed:g.units-g.counts.unreviewed}));
 return {axis,period,points,undated,score:null,trend_verified:false,representative:false};
}
export function renderTimeline(root,atlas,profiles){
 const doc=root.ownerDocument,el=(t,s,c)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=s;if(c)n.className=c;return n;};
 const panel=el("section",undefined,"vn-atlas"),controls=el("div",undefined,"vn-atlas-filters");
 const select=(name,opts)=>{const l=el("label",name),s=el("select");for(const [v,t] of opts){const o=el("option",t);o.value=v;s.append(o);}l.append(s);controls.append(l);return s;};
 const axis=select("Verdiakse",atlas.axes.map(a=>[a.id,a.name]));axis.value="freedom";
 const period=select("Periode",[["month","Måned"],["quarter","Kvartal"],["year","År"]]);
 const state=select("Vurderingsstatus",STATES.map(s=>[s,LABELS[s]]));
 const status=el("p");status.setAttribute("role","status");const chart=el("div"),fmt=n=>new Intl.NumberFormat("nb-NO",{maximumFractionDigits:1}).format(n);
 function draw(){
  const d=timeline(atlas,profiles,axis.value,period.value),s=state.value;chart.replaceChildren();
  status.textContent=d.points.length+" observerte perioder · "+d.undated.length+" artikler uten verifisert publiseringsdato. "+(d.points.length<2?"For få perioder til å vise utvikling.":"Deskriptiv tidsfordeling; ingen verifisert trend.");
  for(const p of d.points){
   const item=el("section",undefined,"vn-axis"),bar=el("div",undefined,"vn-axis-bar"),part=el("span",undefined,"vn-"+s),rest=el("span",undefined,"vn-compare-rest");bar.setAttribute("aria-hidden","true");part.style.flexGrow=String(p.counts[s]);rest.style.flexGrow=String(p.units-p.counts[s]);bar.append(part,rest);
   item.append(el("strong",p.period+" · "+p.articles.length+" artikler · "+p.units+" avsnitt"),bar,el("p",LABELS[s]+": "+p.counts[s]+"/"+p.units+" · "+fmt(p.rates[s])+" %","vn-axis-count"),el("p",p.counts.unresolved+" uavklart · "+p.counts.unreviewed+" ikke gjennomgått","vn-axis-count"));
   const details=el("details");details.append(el("summary","Artikler i perioden"));for(const a of p.articles){const link=el("a",a.title+" · "+a.date+" · "+a.units+" avsnitt");link.href=a.path;const line=el("p");line.append(link);details.append(line);}item.append(details);chart.append(item);
  }
 }
 for(const s of [axis,period,state])s.addEventListener("change",draw);
 panel.append(el("h3","Verdiobservasjoner over tid"),el("p","Publiseringsdato fra den verifiserte originalfilen, ikke endringsdato. Andel beregnes av alle utvalgte avsnitt i perioden; lengre artikler bidrar med flere avsnitt. Perioder uten kildedata vises ikke som null. Ingen trendlinje, personprofil eller representativitet påstås."),controls,status,chart);root.append(panel);draw();
}
