const ok=(v,m)=>{if(!v)throw Error(m);};
const axesWanted=["historical_memory","restitution","cultural_continuity","authenticity"];
const wordCount=s=>s.trim().split(/\s+/).filter(Boolean).length;
export function validateExternalSample(d,atlas,prior){
 ok(d?.schema===1&&d.kind==="value-atlas-external-source-sample"&&d.version==="value-atlas-external-source-sample-v1"&&d.status==="single_review_provisional","Ukjent prøve");
 for(const k of ["auto_score","legacy_reclassification","unreviewed_is_absence","independent_review","article_profile_complete","original_file_hash_available"])ok(d.policy?.[k]===false,"Ugyldig metodepolitikk");
 ok(d.atlas?.path==="medieobservatorium/verdiatlas-v1.json"&&d.prior?.path==="medieobservatorium/ideology-external-pilot-2026-12-14.json"&&atlas?.version==="value-atlas-v1"&&prior?.method==="ideology-web-block-v1"&&Array.isArray(d.sources)&&Array.isArray(d.records),"Ugyldig registergrunnlag");
 const old=new Map(prior.articles.map(a=>[a.url,a])),sources=new Map(),seen=new Set(),counts=new Map(axesWanted.map(id=>[id,{id,support:0,not_supported:0}]));
 ok(axesWanted.every(id=>atlas.axes.some(a=>a.id===id&&a.origin==="value-atlas-v1")),"Ugyldig aksegrunnlag");
 for(const s of d.sources){const u=new URL(s.url);ok(u.protocol==="https:"&&!u.username&&!u.password&&!u.hash&&!sources.has(s.url)&&s.method==="web_excerpt_checked"&&/^\d{4}-\d{2}-\d{2}$/.test(s.checked)&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)&&s.prior_profile===old.has(s.url)&&["Leder","Kommentar","Fagkommentar"].includes(s.genre)&&[s.title,s.medium,s.author,s.scope].every(x=>typeof x==="string"&&x.trim()),"Ugyldig kilde");sources.set(s.url,{s,words:0,records:0});}
 let priorUnknown=0;
 for(const r of d.records){
 const s=sources.get(r.url),c=counts.get(r.axis),key=JSON.stringify([r.url,r.source_line,r.axis]);
 ok(s&&c&&!seen.has(key)&&Number.isInteger(r.source_line)&&r.source_line>0&&["support","not_supported"].includes(r.decision)&&["editorial","reported"].includes(r.voice)&&(r.decision!=="support"||r.voice==="editorial")&&r.status==="single_review_provisional"&&typeof r.evidence==="string"&&r.evidence.trim().length>=8&&typeof r.reason==="string"&&r.reason.length>=20&&typeof r.alternative==="string"&&r.alternative.length>=20,"Ugyldig kildeprøve");
 const prev=old.get(r.url)?.annotations.find(x=>x.source_line===r.source_line);
 ok(prev?r.prior_annotation?.id===prev.id&&r.prior_annotation.status===prev.status:r.prior_annotation===null,"Tidligere registrering avviker");
 if(prev?.status==="unknown")priorUnknown++;
 seen.add(key);s.words+=wordCount(r.evidence);s.records++;c[r.decision]++;
 }
 ok([...sources.values()].every(s=>s.words<=25&&s.records>0),"Sitatgrense eller tom kilde");
 return {sources:sources.size,records:seen.size,axes:[...counts.values()],positive:[...counts.values()].filter(x=>x.support>0).length,priorUnknown};
}
if(typeof document!=="undefined")(async()=>{
 const status=document.getElementById("vae-status"),root=document.getElementById("vae-results");if(!status||!root)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 try{const load=async n=>{const r=await fetch("medieobservatorium/"+n,{credentials:"same-origin"});ok(r.ok,"Kilde utilgjengelig");return r.json();};
 const [d,a,p]=await Promise.all(["verdiatlas-external-source-sample-v1.json","verdiatlas-v1.json","ideology-external-pilot-2026-12-14.json"].map(load));
 const s=validateExternalSample(d,a,p),byUrl=new Map(d.sources.map(x=>[x.url,x])),names=new Map(a.axes.map(x=>[x.id,x.name]));
 status.textContent=s.records+" avgrensede prøver fra "+s.sources+" eksterne kilder · "+s.positive+" akser med støttebelegg · "+s.priorUnknown+" tidligere uavklarte blokker berørt. Originaltekst lest manuelt, registeret strukturelt kontrollert.";
 for(const axis of s.axes){const card=el("details");card.append(el("summary",names.get(axis.id)+" · "+axis.support+" støttebelegg · "+axis.not_supported+" avgrensninger"));
 for(const r of d.records.filter(x=>x.axis===axis.id)){const src=byUrl.get(r.url),section=el("section"),link=el("a",src.title);link.href=src.url;link.rel="noopener noreferrer";section.append(link,el("p",src.medium+" · "+src.author+" · "+src.date),el("p","Kontrollert "+src.checked+" · nettuttrekk linje "+r.source_line+" · "+(r.decision==="support"?"Støttebelegg":"Valgt belegg støtter ikke aksen")+" · "+(r.voice==="reported"?"Gjengitt standpunkt":"Skribentens stemme")),el("p",r.evidence),el("p",r.reason),el("p","Alternativ lesning: "+r.alternative));if(r.prior_annotation)section.append(el("p","Tidligere blokk "+r.prior_annotation.id+" · "+r.prior_annotation.status+" (uendret)"));card.append(section);}root.append(card);}
 }catch(e){root.replaceChildren();status.textContent="Kildeprøvene kunne ikke valideres. Ingen erstatningstall vises.";}
})();
