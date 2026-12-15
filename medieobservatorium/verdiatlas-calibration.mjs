const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
export async function validateCalibration(d,atlas,pilot,loadBytes,cryptoImpl=globalThis.crypto){
 ok(d?.schema===1&&d.kind==="value-atlas-calibration"&&d.version==="value-atlas-calibration-v1"&&d.status==="single_review_provisional"&&d.policy?.auto_score===false&&d.policy.legacy_reclassification===false&&d.policy.unreviewed_is_absence===false&&d.policy.independent_review===false,"Ukjent kalibreringsmetode");
 ok(atlas?.version==="value-atlas-v1"&&pilot?.method==="ideology-paragraph-v1"&&d.atlas?.path==="medieobservatorium/verdiatlas-v1.json"&&d.pilot?.path==="medieobservatorium/ideology-pilot-2026-12-14.json","Ukjent grunnlag");
 async function verified(path,blob){
  const bytes=new Uint8Array(await loadBytes(path)),prefix=new TextEncoder().encode("blob "+bytes.length+"\0"),joined=new Uint8Array(prefix.length+bytes.length);joined.set(prefix);joined.set(bytes,prefix.length);
  ok(hex(await cryptoImpl.subtle.digest("SHA-1",joined))===blob,"Kildens Git-blob er endret: "+path);return new TextDecoder("utf-8",{fatal:true}).decode(bytes);
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 ok(same(JSON.parse(await verified(d.atlas.path,d.atlas.blob)),atlas)&&same(JSON.parse(await verified(d.pilot.path,d.pilot.blob)),pilot),"Ulikt registergrunnlag");
 const axes=atlas.axes.filter(a=>a.origin==="value-atlas-v1"),byAxis=new Map(axes.map(a=>[a.id,{id:a.id,name:a.name,support:0,not_supported:0}])),sources=new Map();
 for(const a of pilot.articles){
  ok(/^artikler\/[a-z0-9-]+\.html$/.test(a.source_path)&&/^[a-f0-9]{40}$/.test(a.source_blob)&&!sources.has(a.url),"Ugyldig kilde");
  const h=await verified(a.source_path,a.source_blob),main=h.slice(h.indexOf("<main"),h.lastIndexOf("</main>"));
  const ps=[...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(x=>x[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim());
  sources.set(a.url,{title:a.title,allowed:new Set(a.annotations.map(r=>r.source_paragraph)),ps});
 }
 ok(axes.length===16&&Array.isArray(d.records)&&d.records.length>0,"Ugyldig register");
 const seen=new Set();
 for(const r of d.records){
  const src=sources.get(r.url),axis=byAxis.get(r.axis),key=JSON.stringify([r.url,r.source_paragraph,r.axis]);
  ok(src&&axis&&!seen.has(key)&&src.allowed.has(r.source_paragraph)&&["support","not_supported"].includes(r.decision)&&r.voice==="editorial"&&r.status==="single_review_provisional"&&typeof r.evidence==="string"&&r.evidence.length>=8&&src.ps[r.source_paragraph-1]?.includes(r.evidence)&&typeof r.reason==="string"&&r.reason.length>=20,"Ugyldig akseprøve eller kildebelegg");seen.add(key);axis[r.decision]++;
 }
 return {records:d.records.length,articles:sources.size,axes:[...byAxis.values()],tested:[...byAxis.values()].filter(a=>a.support+a.not_supported>0).length,positive:[...byAxis.values()].filter(a=>a.support>0).length};
}
if(typeof document!=="undefined")(async()=>{
 const $=id=>document.getElementById(id),status=$("vac-status"),root=$("vac-results");if(!status||!root)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 try{
  const bytes=async path=>{const r=await fetch(path,{credentials:"same-origin"});ok(r.ok,"Kilde utilgjengelig");return r.arrayBuffer();};
  const json=async path=>JSON.parse(new TextDecoder().decode(await bytes(path)));
  const [d,atlas,pilot]=await Promise.all(["medieobservatorium/verdiatlas-calibration-v1.json","medieobservatorium/verdiatlas-v1.json","medieobservatorium/ideology-pilot-2026-12-14.json"].map(json));
  const result=await validateCalibration(d,atlas,pilot,bytes);
  const titles=new Map(pilot.articles.map(a=>[a.url,a.title]));
  status.textContent=result.records+" kildefilkontrollerte akseprøver · "+result.tested+" av 16 nye akser prøvd · "+result.positive+" med støttebelegg. Foreløpig enkeltvurdering.";
  for(const a of result.axes){const card=el("details");card.append(el("summary",a.name+" · "+a.support+" støttebelegg · "+a.not_supported+" avgrensningsprøver"));
   for(const r of d.records.filter(r=>r.axis===a.id)){const section=el("section"),link=el("a",titles.get(r.url));const url=new URL(r.url);ok(url.protocol==="https:"&&!url.username&&!url.password,"Ugyldig kilde");link.href=url.href;section.append(link,el("p","Kildeavsnitt "+r.source_paragraph+" · "+(r.decision==="support"?"Støttebelegg":"Valgt belegg støtter ikke aksen")),el("p",r.evidence),el("p",r.reason));card.append(section);}root.append(card);
  }
 }catch(e){root.replaceChildren();status.textContent="Kalibreringen kunne ikke verifiseres. Ingen erstatningstall vises.";}
})();
