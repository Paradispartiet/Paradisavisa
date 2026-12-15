import {atlasDistribution,STATES} from "./verdiprofil-atlas-view.mjs";
const LABELS={support:"Støtte",critique:"Kritikk",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart",unreviewed:"Ikke gjennomgått"};
const FAMILIES={political_economic:"Politikk og økonomi",moral_cultural:"Moral og kultur",epistemic:"Kunnskap",institutional:"Institusjoner"};
const ok=(v,m)=>{if(!v)throw Error(m);};
const rate=(n,total)=>100*n/total;
export function compareArticles(atlas,profiles,leftPath,rightPath,family="all"){
 ok(leftPath!==rightPath&&leftPath!=="all"&&rightPath!=="all","Velg to ulike artikler");
 const left=atlasDistribution(atlas,profiles,leftPath,family),right=atlasDistribution(atlas,profiles,rightPath,family);
 ok(left.units>0&&right.units>0,"Tomt artikkelutvalg");
 const side=(r)=>({total:r.total,counts:Object.fromEntries(STATES.map(s=>[s,r[s]])),rates:Object.fromEntries(STATES.map(s=>[s,rate(r[s],r.total)])),reviewed:r.total-r.unreviewed,unknown:r.unresolved+r.unreviewed});
 const rows=left.rows.map(a=>{
  const b=right.rows.find(x=>x.id===a.id);ok(b,"Ulik akse");
  const l=side(a),r=side(b);
  const delta=Object.fromEntries(STATES.map(s=>[s,l.rates[s]-r.rates[s]]));
  return {id:a.id,name:a.name,family:a.family,left:l,right:r,delta};
 });
 return {leftPath,rightPath,leftUnits:left.units,rightUnits:right.units,rows,score:null,representative:false,independence_verified:false};
}
export function renderComparison(root,atlas,profiles){
 if(profiles.length<2)return;
 const doc=root.ownerDocument,el=(t,s,c)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=s;if(c)n.className=c;return n;};
 const fmt=n=>new Intl.NumberFormat("nb-NO",{maximumFractionDigits:1,minimumFractionDigits:1}).format(n);
 const signed=n=>(n>0?"+":"")+fmt(n);
 const panel=el("section",undefined,"vn-atlas vn-compare"),controls=el("div",undefined,"vn-atlas-filters");
 const select=(title,options,index=0)=>{const label=el("label",title),s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o);}s.selectedIndex=index;label.append(s);controls.append(label);return s;};
 const options=profiles.map(p=>[p.path,p.profile.source.title]);
 const left=select("Artikkel A",options),right=select("Artikkel B",options,1),family=select("Verdifamilie",[["all","Alle verdifamilier"],...Object.entries(FAMILIES)]),state=select("Vis status",STATES.map(s=>[s,LABELS[s]]));
 const status=el("p");status.setAttribute("role","status");const grid=el("div",undefined,"vn-compare-grid");
 function detail(path,axis,label){const p=profiles.findIndex(x=>x.path===path),a=el("a",label);a.href="#vn-detail-"+p+"-"+axis;a.addEventListener("click",event=>{const target=doc.getElementById(a.hash.slice(1));if(target){event.preventDefault();target.open=true;target.scrollIntoView({block:"start"});target.querySelector("summary")?.focus();}});return a;}
 function draw(){
  grid.replaceChildren();
  if(left.value===right.value){status.textContent="Velg to ulike artikler.";return;}
  const d=compareArticles(atlas,profiles,left.value,right.value,family.value),s=state.value;
  status.textContent="A: "+d.leftUnits+" avsnitt · B: "+d.rightUnits+" avsnitt · "+d.rows.length+" akser. Forskjell = A minus B i prosentpoeng.";
  for(const r of d.rows){
   const item=el("section",undefined,"vn-compare-axis");item.append(el("h4",r.name));
   for(const [key,name,path] of [["left","A",d.leftPath],["right","B",d.rightPath]]){
    const v=r[key],line=el("div",undefined,"vn-compare-line"),bar=el("div",undefined,"vn-axis-bar"),part=el("span",undefined,"vn-"+s);
    bar.setAttribute("aria-hidden","true");part.style.flexGrow=String(v.counts[s]);bar.append(part);
    const rest=el("span",undefined,"vn-compare-rest");rest.style.flexGrow=String(v.total-v.counts[s]);bar.append(rest);
    line.append(el("strong",name),bar,el("span",v.counts[s]+"/"+v.total+" · "+fmt(v.rates[s])+" %"));item.append(line);
    item.append(el("p",name+": "+v.counts.unresolved+" uavklart · "+v.counts.unreviewed+" ikke gjennomgått · "+v.reviewed+"/"+v.total+" gjennomgått","vn-axis-count"));
   }
   item.append(el("p","Forskjell: "+signed(r.delta[s])+" prosentpoeng","vn-axis-count"));
   const links=el("div",undefined,"vn-axis-links");links.append(detail(d.leftPath,r.id,"Belegg A"),detail(d.rightPath,r.id,"Belegg B"));item.append(links);grid.append(item);
  }
 }
 for(const s of [left,right,family,state])s.addEventListener("change",draw);
 panel.append(el("h3","Sammenlign artikler"),el("p","Andel per 100 avsnitt beregnes med alle utvalgte avsnitt i nevneren, også uavklarte og ikke gjennomgåtte. Dette måler forekomst av kodet status, ikke intensitet eller skribentens personlige verdier. Utvalget er ikke representativt, og dobbeltkoding er ikke verifisert."),controls,status,grid);root.append(panel);draw();
}
