// V45: visualiser verifiserte avsnitt–akse-par. Ingen rangering eller totalskår.
export const STATES=["support","critique","mixed","none","unresolved","unreviewed"];
const LABELS={support:"Støtte",critique:"Kritikk",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart",unreviewed:"Ikke gjennomgått"};
const FAMILIES={political_economic:"Politikk og økonomi",moral_cultural:"Moral og kultur",epistemic:"Kunnskap",institutional:"Institusjoner"};
const check=(ok,msg)=>{if(!ok)throw Error(msg);};
export function atlasDistribution(atlas,profiles,scope="all",family="all"){
 check(Array.isArray(atlas?.axes)&&atlas.axes.length===30&&new Set(atlas.axes.map(a=>a.id)).size===30,"Ugyldig atlas");
 check(Array.isArray(profiles)&&profiles.length>0&&new Set(profiles.map(p=>p.path)).size===profiles.length,"Ugyldig profilutvalg");
 check(scope==="all"||profiles.some(p=>p.path===scope),"Ukjent artikkel");
 check(family==="all"||Object.hasOwn(FAMILIES,family),"Ukjent verdifamilie");
 const selected=profiles.filter(p=>scope==="all"||p.path===scope);
 const units=selected.reduce((s,p)=>s+p.profile.source.units,0);
 const rows=atlas.axes.filter(a=>family==="all"||a.family===family).map(a=>{
  const row={id:a.id,name:a.name,family:a.family,total:units,...Object.fromEntries(STATES.map(s=>[s,0]))};
  for(const p of selected){
   const counts=p.summary.axes.find(x=>x.id===a.id);
   check(counts&&counts.total===p.profile.source.units&&STATES.every(s=>Number.isInteger(counts[s])&&counts[s]>=0)&&STATES.reduce((n,s)=>n+counts[s],0)===counts.total,"Ugyldig aksefordeling");
   for(const s of STATES)row[s]+=counts[s];
  }
  return row;
 });
 const totals=Object.fromEntries(STATES.map(s=>[s,rows.reduce((n,r)=>n+r[s],0)]));
 return {scope,family,units,rows,totals,positions:units*rows.length,score:null};
}
export function renderAtlas(root,atlas,profiles){
 const doc=root.ownerDocument;
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
 const section=el("section",undefined,"vn-atlas");
 const h=el("h3","Verdiatlas – 30 akser");
 const info=el("p","Hver stolpe viser antall avsnitt per vurderingsstatus. Dette er tekstbelegg, ikke styrke, personprofil eller ideologisk skår. Ingen påvist betyr ikke motstand.");
 const controls=el("div",undefined,"vn-atlas-filters");
 const select=(label,options)=>{const l=el("label",label),s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o);}l.append(s);controls.append(l);return s;};
 const scope=select("Artikkelutvalg",[["all","Begge NAV-artiklene"],...profiles.map(p=>[p.path,p.profile.source.title])]);
 const family=select("Verdifamilie",[["all","Alle verdifamilier"],...Object.entries(FAMILIES)]);
 const legend=el("div",undefined,"vn-atlas-legend");
 for(const s of STATES){const item=el("span",LABELS[s]),swatch=el("i",undefined,"vn-swatch vn-"+s);swatch.setAttribute("aria-hidden","true");item.prepend(swatch);legend.append(item);}
 const status=el("p",undefined,"vn-atlas-status");status.setAttribute("role","status");
 const grid=el("div",undefined,"vn-atlas-grid");
 function draw(){
  const d=atlasDistribution(atlas,profiles,scope.value,family.value);
  status.textContent=d.units+" avsnitt · "+d.rows.length+" akser · "+d.positions+" posisjoner · "+d.totals.unresolved+" uavklart · "+d.totals.unreviewed+" ikke gjennomgått";
  grid.replaceChildren();
  for(const [id,name] of Object.entries(FAMILIES)){
   const rows=d.rows.filter(r=>r.family===id);if(!rows.length)continue;
   const group=el("section",undefined,"vn-family");group.append(el("h4",name));
   for(const r of rows){
    const item=el("div",undefined,"vn-axis");
    const title=el("strong",r.name),count=el("p",STATES.map(s=>LABELS[s]+" "+r[s]).join(" · "),"vn-axis-count");
    const bar=el("div",undefined,"vn-axis-bar");bar.setAttribute("aria-hidden","true");
    for(const s of STATES){if(!r[s])continue;const part=el("span",undefined,"vn-"+s);part.style.flexGrow=String(r[s]);bar.append(part);}
    const links=el("div",undefined,"vn-axis-links");
    for(const p of profiles.filter(p=>scope.value==="all"||scope.value===p.path)){
     const index=profiles.indexOf(p),a=el("a","Belegg · artikkel "+(index+1));a.href="#vn-detail-"+index+"-"+r.id;
     a.addEventListener("click",event=>{const detail=doc.getElementById(a.hash.slice(1));if(detail){event.preventDefault();detail.open=true;detail.scrollIntoView({block:"start"});detail.querySelector("summary")?.focus();}});links.append(a);
    }
    item.append(title,bar,count,links);group.append(item);
   }
   grid.append(group);
  }
 }
 scope.addEventListener("change",draw);family.addEventListener("change",draw);
 section.append(h,info,controls,legend,status,grid);root.append(section);draw();
}
