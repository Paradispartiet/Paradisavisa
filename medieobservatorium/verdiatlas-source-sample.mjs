const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
export async function validateSourceSample(d,loadBytes,cryptoImpl=globalThis.crypto){
 ok(d?.schema===1&&d.kind==="value-atlas-source-sample"&&d.version==="value-atlas-source-sample-v1"&&d.status==="single_review_provisional"&&d.policy?.auto_score===false&&d.policy.legacy_reclassification===false&&d.policy.unreviewed_is_absence===false&&d.policy.independent_review===false&&d.policy.article_profile_complete===false,"Ukjent metode");
 async function verified(path,blob){const bytes=new Uint8Array(await loadBytes(path)),prefix=new TextEncoder().encode("blob "+bytes.length+"\0"),joined=new Uint8Array(prefix.length+bytes.length);joined.set(prefix);joined.set(bytes,prefix.length);ok(hex(await cryptoImpl.subtle.digest("SHA-1",joined))===blob,"Kildens Git-blob er endret: "+path);return new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
 ok(d.atlas?.path==="medieobservatorium/verdiatlas-v1.json"&&/^[a-f0-9]{40}$/.test(d.atlas.blob),"Ugyldig atlas");
 const atlas=JSON.parse(await verified(d.atlas.path,d.atlas.blob)),axes=new Map(atlas.axes.filter(a=>a.origin==="value-atlas-v1").map(a=>[a.id,{id:a.id,name:a.name,support:0,not_supported:0}]));
 ok(axes.size===16&&Array.isArray(d.sources)&&Array.isArray(d.records)&&d.records.length>0,"Ugyldig register");
 const sources=new Map();
 for(const s of d.sources){
  ok(/^artikler\/[a-z0-9-]+\.html$/.test(s.path)&&/^[a-f0-9]{40}$/.test(s.blob)&&!sources.has(s.path)&&["Kommentar","Klisjeanalyse","Språkanalyse","Nyhetsanalyse"].includes(s.genre),"Ugyldig kilde");
  const h=await verified(s.path,s.blob);ok(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1]===s.title,"Tittel avviker");
  const m=h.slice(h.indexOf("<main"),h.lastIndexOf("</main>"));const ps=[...m.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(x=>({attrs:x[1],text:x[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim()}));sources.set(s.path,{...s,ps});
 }
 const seen=new Set(),used=new Set();
 for(const r of d.records){const s=sources.get(r.path),a=axes.get(r.axis),p=s?.ps[r.source_paragraph-1],key=JSON.stringify([r.path,r.source_paragraph,r.axis]);
  ok(s&&a&&Number.isInteger(r.source_paragraph)&&r.source_paragraph>0&&p?.attrs===""&&!seen.has(key)&&["support","not_supported"].includes(r.decision)&&["editorial","reported"].includes(r.voice)&&(r.decision!=="support"||r.voice==="editorial")&&r.status==="single_review_provisional"&&typeof r.evidence==="string"&&r.evidence.length>=8&&p.text.includes(r.evidence)&&typeof r.reason==="string"&&r.reason.length>=20&&typeof r.alternative==="string"&&r.alternative.length>=20,"Ugyldig akseprøve eller kildebelegg");seen.add(key);used.add(r.path);a[r.decision]++;
 }
 ok(used.size===sources.size,"Kilde uten prøver");
 return {records:d.records.length,sources:sources.size,axes:[...axes.values()],positive:[...axes.values()].filter(x=>x.support>0).length};
}
if(typeof document!=="undefined")(async()=>{
 const status=document.getElementById("vas-status"),root=document.getElementById("vas-results");if(!status||!root)return;
 const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
 try{const bytes=async path=>{const r=await fetch(path,{credentials:"same-origin"});ok(r.ok,"Kilde utilgjengelig");return r.arrayBuffer();};const d=JSON.parse(new TextDecoder().decode(await bytes("medieobservatorium/verdiatlas-source-sample-v1.json")));const s=await validateSourceSample(d,bytes);const titles=new Map(d.sources.map(x=>[x.path,x.title]));
 status.textContent=s.records+" avgrensede kildeprøver fra "+s.sources+" artikler. "+s.positive+" akser med støttebelegg i denne puljen. Foreløpig enkeltvurdering.";
 for(const a of s.axes.filter(x=>x.support+x.not_supported)){const card=el("details");card.append(el("summary",a.name+" · "+a.support+" støttebelegg · "+a.not_supported+" avgrensninger"));for(const r of d.records.filter(x=>x.axis===a.id)){const section=el("section"),link=el("a",titles.get(r.path));link.href=r.path;section.append(link,el("p","Avsnitt "+r.source_paragraph+" · "+(r.decision==="support"?"Støttebelegg":"Valgt belegg støtter ikke aksen")+" · "+(r.voice==="editorial"?"Redaksjonell stemme":"Gjengitt standpunkt")),el("p",r.evidence),el("p",r.reason),el("p","Alternativ lesning: "+r.alternative));card.append(section);}root.append(card);}
 }catch(e){root.replaceChildren();status.textContent="Kildeprøvene kunne ikke verifiseres. Ingen erstatningstall vises.";}
})();
