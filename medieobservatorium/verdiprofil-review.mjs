import {ATLAS_BLOB,METHOD,sourceIdentity,validateProfile,compareProfiles} from "./verdiprofil-v2.mjs";
const ok=(v,m)=>{if(!v)throw Error(m);};
const SCHEMA="paradisavisa.value-profile.review-packet.v1";
export async function reviewPacket(p,cryptoImpl=globalThis.crypto){
 const {text,profile}=p;
 const valid=await validateProfile(profile,text,cryptoImpl);
 return {schema:SCHEMA,method:METHOD,atlas_blob:ATLAS_BLOB,source:{...valid.source},text,instructions:"Vurder alle 30 akser i hvert avsnitt uten å lese førstegangskodingen. Bruk uavklart ved tvil.",positions:valid.source.units*30};
}
export async function readReviewPacket(raw,cryptoImpl=globalThis.crypto){
 ok(raw?.schema===SCHEMA&&raw.method===METHOD&&raw.atlas_blob===ATLAS_BLOB,"Ukjent kontrollpakke");
 ok(typeof raw.source?.title==="string"&&typeof raw.source?.scope==="string"&&typeof raw.text==="string","Ugyldig kilde");
 const id=await sourceIdentity(raw.text,cryptoImpl);
 ok(id.sha256===raw.source.sha256&&id.units===raw.source.units&&id.segmentation===raw.source.segmentation&&raw.positions===id.units*30,"Kildeidentitet avviker");
 return {text:raw.text,meta:{title:raw.source.title,url:raw.source.url||"",scope:raw.source.scope}};
}
export function unresolvedQueue(profiles){
 return profiles.flatMap(p=>p.profile.rows.filter(r=>r.state==="unresolved").map(r=>({path:p.path,unit:r.unit,ordinal:p.ordinals[r.unit-1],axis:r.axis,note:r.note,alternative:r.alternative})));
}
export async function compareReview(p,raw,cryptoImpl=globalThis.crypto){
 const second=await validateProfile(raw,p.text,cryptoImpl);
 const result=await compareProfiles(p.profile,second,p.text,cryptoImpl);
 const lookup=new Map(second.rows.map(r=>[r.unit+":"+r.axis,r]));
 const priority=p.profile.rows.filter(r=>r.state==="unresolved").map(r=>{const next=lookup.get(r.unit+":"+r.axis);return {unit:r.unit,ordinal:p.ordinals[r.unit-1],axis:r.axis,second:next?.state||"unreviewed",note:next?.note||null};});
 return {schema:"paradisavisa.value-profile.review-result.v1",path:p.path,source:p.profile.source,counts:result.counts,differences:result.differences,priority,independence_verified:false,score:null};
}
export function renderReview(root,atlas,profiles){
 const doc=root.ownerDocument,el=(t,s)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=s;return n;};
 const labels={support:"Støtte",critique:"Kritikk",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart",unreviewed:"Ikke gjennomgått"};
 const names=new Map(atlas.axes.map(a=>[a.id,a.name]));
 const panel=el("section");panel.className="vn-atlas";
 const queue=unresolvedQueue(profiles);
 const result=el("div");result.setAttribute("role","status");
 const status=el("p","Ingen andreprofiler importert i denne økten.");
 const select=el("select"),label=el("label","Velg artikkel");
 for(const p of profiles){const o=el("option",p.profile.source.title);o.value=p.path;select.append(o);}label.append(select);
 const save=(data,name)=>{const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"})),a=el("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 const current=()=>profiles.find(p=>p.path===select.value),download=el("button","Eksporter ukodet kontrollpakke");
 const input=el("input");input.type="file";input.accept=".json,application/json";const importLabel=el("label","Importer separat andreprofil");importLabel.append(input);
 const exportResult=el("button","Eksporter sammenligning");exportResult.disabled=true;
 let last=null,busy=false;function reset(){last=null;exportResult.disabled=true;result.replaceChildren();}
 select.addEventListener("change",reset);
 download.addEventListener("click",async()=>{if(busy)return;const p=current();try{save(await reviewPacket(p),p.path.split("/").pop().replace(".html","-kontrollpakke.json"));status.textContent="Pakke uten førstegangskoding klargjort.";}catch(e){status.textContent=e.message;}});
 input.addEventListener("change",async()=>{const file=input.files[0];input.value="";if(!file||busy)return;busy=true;select.disabled=true;input.disabled=true;reset();try{ok(file.size<=12000000,"Maks 12 MB");const p=current(),raw=JSON.parse(await file.text());last=await compareReview(p,raw);const c=last.counts;result.append(el("p","Begge gjennomgått: "+c.bothReviewed+" · Samme avklarte status: "+c.sameResolved+" · Ulik avklart status: "+c.differentResolved+" · Uavklart i minst én: "+c.unresolvedPair+" · Kun én gjennomgått: "+c.oneReviewed+" · Ingen gjennomgått: "+c.neitherReviewed));
 const details=el("details");details.append(el("summary","Avvik mellom avklarte vurderinger ("+last.differences.length+")"));for(const d of last.differences)details.append(el("p","Avsnitt "+d.unit+" · "+names.get(d.axis)+": "+labels[d.left]+" / "+labels[d.right]));result.append(details);
 const priorities=el("details");priorities.append(el("summary","Opprinnelig uavklarte posisjoner ("+last.priority.length+")"));for(const x of last.priority)priorities.append(el("p","Avsnitt "+x.ordinal+" · "+names.get(x.axis)+" · andreprofil: "+labels[x.second]));result.append(priorities);exportResult.disabled=false;status.textContent="Sammenligning klar. Opphav og uavhengighet er ikke verifisert.";}catch(e){status.textContent=e.message;}finally{busy=false;select.disabled=false;input.disabled=false;}});
 exportResult.addEventListener("click",()=>{if(last)save(last,"verdiprofil-sammenligning.json");});
 const priority=el("details");priority.append(el("summary","Redaksjonell etterkontroll: "+queue.length+" uavklarte posisjoner"));for(const q of queue){const p=profiles.find(x=>x.path===q.path),a=el("a","Artikkel "+(profiles.indexOf(p)+1)+" · originalavsnitt "+q.ordinal+" · "+names.get(q.axis));a.href="#vn-detail-"+profiles.indexOf(p)+"-"+q.axis;const item=el("p");item.append(a,doc.createTextNode(" — "+q.note));priority.append(item);}
 const link=el("a","Åpne separat vurderingsside");link.href="verdiprofil-kontroll.html";link.target="_blank";link.rel="noopener";
 panel.append(el("h3","Dobbeltkoding og etterkontroll"),el("p","For en blindere andrelesning: send hele ukodede pakken til en annen vurderer som ikke har sett førstegangskodingen. Prioritetslisten nedenfor er bare for redaksjonell oppfølging, ikke blind utvelgelse. Ingen vurdering overskrives."),label,download,el("p"),link,el("p"),importLabel,status,result,exportResult,priority);root.append(panel);
}
