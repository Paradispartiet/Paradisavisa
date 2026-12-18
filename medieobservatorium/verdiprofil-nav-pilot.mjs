import {renderExternal} from "./verdiprofil-external-review.mjs";
import {renderCorpus,loadCorpusSources,buildCorpus} from "./verdiprofil-corpus.mjs";
import {renderSharedSource} from "./verdiprofil-shared-source.mjs";
import {publicationDate,renderTimeline} from "./verdiprofil-timeline.mjs";
import {renderComparison} from "./verdiprofil-compare-view.mjs";
import {renderReview} from "./verdiprofil-review.mjs";
import {renderAtlas} from "./verdiprofil-atlas-view.mjs";
import {ATLAS_BLOB,METHOD,loadAtlas,createProfile,summarize} from "./verdiprofil-v2.mjs";
const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
export async function verifyNavPilot(d,loadBytes,cryptoImpl=globalThis.crypto){
 ok(d?.schema===1&&d.kind==="paradisavisa.value-profile-source-pilot"&&["nav-v2-pilot-v1","nav-v2-pilot-v2","nav-v2-pilot-v3","nav-v2-pilot-v4","nav-v2-pilot-v5","nav-v2-pilot-v6"].includes(d.version)&&d.method===METHOD&&d.atlas_blob===ATLAS_BLOB&&d.status==="single_review_provisional"&&d.policy?.auto_score===false&&d.policy.legacy_reclassification===false&&d.policy.independence_verified===false,"Ukjent pilot");
 const version=Number(d.version.slice(-1)),expanded=version>=2,latest=version>=3;
 const expectedAxes=["freedom","rule_of_law",...(expanded?["individual","solidarity","equality","public"]:[]),...(latest?["technology","dignity","security","professional_integrity","competence","material_capacity"]:[]),...(version>=4?["market","labor","growth","consumption","ecology","long_term"]:[]),...(version>=5?["truth","source_criticism","self_correction","authenticity","editorial_independence","democracy"]:[]),...(version>=6?["nation","religion","historical_memory","restitution","cultural_continuity","maintenance"]:[])];
 ok(JSON.stringify(d.axes)===JSON.stringify(expectedAxes)&&Array.isArray(d.articles)&&d.articles.length===2,"Ukjent utvalg");
 const atlas=await loadAtlas(await loadBytes("medieobservatorium/verdiatlas-v1.json"),cryptoImpl);
 async function verified(path,blob){const bytes=new Uint8Array(await loadBytes(path)),prefix=new TextEncoder().encode("blob "+bytes.length+"\0"),joined=new Uint8Array(prefix.length+bytes.length);joined.set(prefix);joined.set(bytes,prefix.length);ok(hex(await cryptoImpl.subtle.digest("SHA-1",joined))===blob,"Kildens Git-blob er endret: "+path);return new TextDecoder("utf-8",{fatal:true}).decode(bytes);}
 const prior=JSON.parse(await verified("medieobservatorium/ideology-pilot-2026-12-14.json",d.pilot_blob));
 let earlier=null;
 if(expanded){
  const priorBlobs={2:"2f770f6c413419576717f5e75795340b2372248b",3:"a21ca56bf7f66d0b8b3335c36f7de7adabb0f4eb",4:"08529ac3cb7b15baf4dec353b87727031158d73c",5:"b94fa80f6b2370b033a9ce37b71e78b1d609b217",6:"ba2689ee1960a6e7911666c00d95dc7c5f79ebfe"};
  ok(d.previous?.path==="medieobservatorium/verdiprofil-nav-pilot-v"+(version-1)+".json"&&d.previous.blob===priorBlobs[version],"Ukjent tidligere pilotversjon");
  earlier=JSON.parse(await verified(d.previous.path,d.previous.blob));
  ok(earlier.articles.length===d.articles.length&&earlier.pilot_blob===d.pilot_blob,"Tidligere pilotgrunnlag avviker");
  if(latest)await verifyNavPilot(earlier,loadBytes,cryptoImpl);
 }
 const profiles=[],seen=new Set();
 for(const a of d.articles){
  const p=prior.articles.find(x=>x.source_path===a.path);
  ok(p&&!seen.has(a.path)&&/^artikler\/[a-z0-9-]+\.html$/.test(a.path)&&a.blob===p.source_blob&&a.title===p.title&&a.url===p.url&&JSON.stringify(a.ordinals)===JSON.stringify(p.annotations.map(x=>x.source_paragraph)),"Ulikt kildeutvalg");seen.add(a.path);
  if(earlier){
   const prev=earlier.articles.find(x=>x.path===a.path);
   ok(prev&&prev.blob===a.blob&&prev.url===a.url&&(!latest||prev.scope===a.scope)&&JSON.stringify(prev.ordinals)===JSON.stringify(a.ordinals)&&JSON.stringify(a.rows.filter(r=>earlier.axes.includes(r.axis)))===JSON.stringify(prev.rows),"Tidligere vurderinger er endret");
  }
  const html=await verified(a.path,a.blob),main=html.slice(html.indexOf("<main"),html.lastIndexOf("</main>"));
  const ps=[...main.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map(x=>x[2].replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&quot;/g,'"').trim());
  const selected=a.ordinals.map(n=>ps[n-1]);ok(selected.every(x=>x&&!/[\r\n]/.test(x)),"Ugyldige originalavsnitt");
  const text=selected.join("\n");
  const profile=await createProfile(text,a.rows,{title:a.title,url:a.url,scope:a.scope},cryptoImpl),summary=summarize(text,profile.rows);
  ok(profile.source.units===a.ordinals.length&&summary.counts.reviewed===a.ordinals.length*d.axes.length&&summary.axes.every(x=>d.axes.includes(x.id)?x.unreviewed===0:x.unreviewed===a.ordinals.length),"Ufullstendig eller uventet akseutvalg");
  profiles.push({path:a.path,sourceBlob:a.blob,ordinals:a.ordinals,published:publicationDate(html),text,profile,summary});
 }
 return {atlas,profiles};
}
if(typeof document!=="undefined")(async()=>{
 const status=document.getElementById("vn-status"),root=document.getElementById("vn-results");if(!status||!root)return;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 try{
 const bytes=async path=>{const r=await fetch(path,{credentials:"same-origin"});ok(r.ok,"Kilde utilgjengelig");return r.arrayBuffer();};
 const d=JSON.parse(new TextDecoder().decode(await bytes("medieobservatorium/verdiprofil-nav-pilot-v6.json")));
 const {atlas,profiles}=await verifyNavPilot(d,bytes),names=new Map(atlas.axes.map(x=>[x.id,x.name])),labels={support:"Støtter",critique:"Kritiserer",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart"};
 const counts=profiles.reduce((s,x)=>({reviewed:s.reviewed+x.summary.counts.reviewed,positions:s.positions+x.summary.counts.positions,unresolved:s.unresolved+x.summary.counts.unresolved}),{reviewed:0,positions:0,unresolved:0});
 status.textContent=counts.reviewed+" av "+counts.positions+" posisjoner gjennomgått · "+counts.unresolved+" uavklart. "+d.axes.length+" akser gjennomgått i alle 69 avsnitt. Ingen totalskår.";
 renderAtlas(root,atlas,profiles);
 renderComparison(root,atlas,profiles);
 renderTimeline(root,atlas,profiles);
 renderReview(root,atlas,profiles);
 await renderSharedSource(root,profiles,bytes,window.MedieDikotomier?.detectDichotomies);
 await renderCorpus(root,profiles,bytes);
 try{await renderExternal(root,atlas,buildCorpus(await loadCorpusSources(bytes),profiles),bytes);}catch(e){root.append(el("p","Ekstern analyse utilgjengelig; NAV-piloten er bevart."));}
 for(const x of profiles){const card=el("section"),link=el("a","Originalartikkel"),download=el("button","Eksporter kildekontrollert V2-profil");link.href=x.path;download.addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(x.profile,null,2)],{type:"application/json"})),a=el("a");a.href=url;a.download=x.path.split("/").pop().replace(".html","-verdiprofil-v2.json");a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
 card.append(el("h3",x.profile.source.title),el("p",x.profile.source.scope),link,download);
 for(const a of x.summary.axes.filter(a=>d.axes.includes(a.id))){const group=el("details");group.id="vn-detail-"+profiles.indexOf(x)+"-"+a.id;group.append(el("summary",names.get(a.id)+" · "+a.support+" støtte · "+a.critique+" kritikk · "+a.mixed+" blandet · "+a.none+" ingen påvist · "+a.unresolved+" uavklart"));
 for(const r of x.profile.rows.filter(r=>r.axis===a.id)){const sec=el("section");sec.append(el("h4","Avsnitt "+r.unit+" (original "+x.ordinals[r.unit-1]+") · "+labels[r.state]),el("p",r.note),el("p","Alternativ lesning: "+r.alternative));for(const q of r.evidence)sec.append(el("blockquote",q));group.append(sec);}card.append(group);}root.append(card);
 }
 }catch(e){root.replaceChildren();status.textContent="Pilot kunne ikke verifiseres. Ingen erstatningstall vises.";}
})();
