import {sourceIdentity} from "./verdiprofil-v2.mjs";
const CAL_PATH="medieobservatorium/calibration-2026-12-14.json";
const CAL_BLOB="7bc44b5b6c1007bbfd104a875f552cdc3635ac2c";
const RUBRIC_BLOB="22c8602c727fdeed96fddadc867c2397ac1f7ac7";
const IDS="capital labor growth consumer individual collective anticapital authority moral religious nation technology closure".split(" ");
const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
export async function loadSharedCalibration(loadBytes,cryptoImpl=globalThis.crypto){
 const b=new Uint8Array(await loadBytes(CAL_PATH)),prefix=new TextEncoder().encode("blob "+b.length+"\0"),joined=new Uint8Array(prefix.length+b.length);joined.set(prefix);joined.set(b,prefix.length);
 ok(hex(await cryptoImpl.subtle.digest("SHA-1",joined))===CAL_BLOB,"Kalibreringsregisterets kildeidentitet avviker");
 const d=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
 ok(d.schema===1&&d.kind==="medieobservatorium-calibration"&&d.method==="manual-rubric-v1"&&d.rubric_blob===RUBRIC_BLOB&&Array.isArray(d.articles),"Ukjent propagandametode");
 return d;
}
export async function sharedSourceReport(p,calibration,detect,cryptoImpl=globalThis.crypto){
 const identity=await sourceIdentity(p.text,cryptoImpl),source=p.profile.source;
 ok(identity.sha256===source.sha256&&identity.units===source.units&&identity.segmentation===source.segmentation&&p.ordinals.length===identity.units&&/^[a-f0-9]{40}$/.test(p.sourceBlob),"Ulik kildeidentitet");
 ok(typeof detect==="function"&&calibration?.method==="manual-rubric-v1"&&calibration.rubric_blob===RUBRIC_BLOB,"Ukjent analysemetode");
 const candidates=calibration.articles.filter(a=>a.url===source.url);
 ok(candidates.length<=1,"Flere kalibreringer for samme URL");
 const match=candidates[0];
 let propaganda=null;
 if(match){
  ok(match.source_path===p.path&&match.source_blob===p.sourceBlob&&match.title===source.title&&match.date===p.published,"Propagandakalibreringens kildeversjon avviker");
  const ratings=IDS.map(id=>{const rows=match.ratings.filter(r=>r.id===id);ok(rows.length===1,"Manglende eller gjentatt kriterium");const x=rows[0];ok((x.level===null||Number.isInteger(x.level)&&x.level>=0&&x.level<=3)&&typeof x.note==="string"&&x.note.trim().length>=10,"Ugyldig kriterievurdering");return {id,level:x.level,note:x.note,evidence:x.evidence||null,evidence_scope:x.evidence_scope||null};});
  propaganda={method:calibration.method,scope:match.scope,sameScope:false,ratings,graded:ratings.filter(r=>r.level!==null).length,positive:ratings.filter(r=>r.level>0).length,unknown:ratings.filter(r=>r.level===null).length};
 }
 const hits=p.text.split("\n").flatMap((text,i)=>detect(text).map(h=>{
  ok(h.status==="candidate"&&h.falseDichotomy==="undetermined"&&Number.isInteger(h.start)&&Number.isInteger(h.end)&&h.start>=0&&h.end>h.start&&text.slice(h.start,h.end)===h.evidence,"Ugyldig dikotomikandidat");
  return {...h,unit:i+1,ordinal:p.ordinals[i]};
 }));
 return {source:{path:p.path,blob:p.sourceBlob,url:source.url,sha256:identity.sha256,units:identity.units,scope:source.scope},values:{method:p.profile.method,reviewed:p.summary.counts.reviewed,positions:p.summary.counts.positions,unresolved:p.summary.counts.unresolved},propaganda,dichotomies:{method:"local-dichotomy-patterns",status:"candidates_only",sameScope:true,hits},combinedScore:null,independence_verified:false};
}
export async function renderSharedSource(root,profiles,loadBytes,detect){
 const doc=root.ownerDocument,el=(tag,s)=>{const n=doc.createElement(tag);if(s!==undefined)n.textContent=s;return n;};
 const panel=el("section");panel.className="vn-atlas";
 panel.append(el("h3","Felles kilde – tre separate analyser"),el("p","Felles kildefil er ikke nødvendigvis identisk tekstutvalg. Verdiprofil og dikotomikandidater bruker de samme utvalgte brødtekstavsnittene; Propagandameterets eksisterende kalibrering inkluderer også overskrift og har egen avgrensning. Ingen omregning til felles skår."));
 const status=el("p","Kontrollerer kildekoblinger …");status.setAttribute("role","status");panel.append(status);root.append(panel);
 try{
  const d=await loadSharedCalibration(loadBytes),reports=await Promise.all(profiles.map(p=>sharedSourceReport(p,d,detect)));
  for(const [i,r] of reports.entries()){
   const article=el("section"),p=profiles[i],link=el("a","Originalartikkel");link.href=r.source.path;
   article.append(el("h4",p.profile.source.title),link,el("p","Kildeblob: "+r.source.blob),el("p","Verdiprofil: "+r.values.reviewed+"/"+r.values.positions+" posisjoner gjennomgått · "+r.values.unresolved+" uavklart."));
   const meter=el("details");if(r.propaganda){const m=r.propaganda;meter.append(el("summary","Propagandameteret · "+m.graded+"/13 gradert · "+m.positive+" positive · "+m.unknown+" uavklart"),el("p",m.scope));for(const x of m.ratings){meter.append(el("p",x.id+" · "+(x.level===null?"Uavklart":x.level+"/3")+" · "+x.note));if(x.evidence)meter.append(el("blockquote",x.evidence));}}else meter.append(el("summary","Propagandameteret · ingen samsvarende kalibrering"));
   const patterns=el("details");patterns.append(el("summary","Dikotomiatlaset · "+r.dichotomies.hits.length+" mønsterkandidater"),el("p","Språklige mønstre, ikke bekreftede falske dikotomier. Ingen kandidat betyr ikke at motsetninger er fraværende."));
   for(const h of r.dichotomies.hits){patterns.append(el("h5","Originalavsnitt "+h.ordinal+" · "+h.title),el("blockquote",h.evidence),el("p",h.question));}
   article.append(meter,patterns);panel.append(article);
  }
  const a=el("a","Åpne Medieobservatoriets fulle analyseflate");a.href="medieobservatorium.html";panel.append(a);status.textContent=reports.length+" kildekoblinger kontrollert. Metoder og avgrensninger holdes atskilt.";
 }catch(e){status.textContent="Felles kildeanalyse kunne ikke verifiseres. Verdiprofilen er fortsatt tilgjengelig.";}
}
