// Eksterne kilder: manuell kontroll ved nettlesning, ikke automatisk fulltekstverifisering.
const ok=(v,m)=>{if(!v)throw Error(m);};
export function summarizeExternal(d,atlas,corpus){
 ok(d.schema===1&&d.kind==="value-profile-external-review"&&d.method==="external-web-paragraph-30-axis-v1"&&d.atlas_blob==="70409398b6fd54294b095191647e8f63e508d7fa"&&d.status==="single_review_provisional"&&d.policy.fulltext_stored===false&&d.policy.source_hash_verified===false&&d.policy.independence_verified===false&&d.policy.auto_score===false,"Ukjent ekstern metode");
 const axes=atlas.axes.map(a=>a.id),seen=new Set(),states=["support","critique","mixed","none","unresolved"];
 const articles=d.articles.map(a=>{
  const src=corpus.rows.find(x=>x.url===a.url);
  ok(src&&src.medium===a.medium&&src.genre===a.genre&&src.date===a.date&&!seen.has(a.url)&&!src.v2,"Ugyldig kildetilknytning");seen.add(a.url);
  ok(a.source_checked&&a.scope&&Array.isArray(a.units)&&a.units.length>0&&Array.isArray(a.evidence),"Manglende avgrensning");
  const evidence=new Map(a.evidence.map(e=>[e.id,e]));
  ok(evidence.size===a.evidence.length&&a.evidence.every(e=>Number.isInteger(e.line)&&typeof e.quote==="string"&&e.quote.length>=8)&&a.evidence.reduce((n,e)=>n+e.quote.trim().split(/\s+/).length,0)<=25,"Ugyldig kort sitatregister");
  const counts=Object.fromEntries(states.map(s=>[s,0]));let prior=0;const used=new Set();
  for(const [i,u] of a.units.entries()){
   ok(u.unit===i+1&&Number.isInteger(u.line)&&u.line>prior&&typeof u.theme==="string"&&u.theme.length>=10&&JSON.stringify(u.rows.map(x=>x.axis))===JSON.stringify(axes),"Ufullstendig eller duplisert aksematrise");prior=u.line;
   for(const x of u.rows){ok(states.includes(x.state),"Ukjent status");counts[x.state]++;
    if(["support","critique","mixed"].includes(x.state)){const e=evidence.get(x.evidence);ok(x.state!=="mixed"&&e&&e.line===u.line&&x.note?.length>=20&&x.alternative?.length>=20,"Retning uten sporbar begrunnelse");used.add(e.id);}
    else {ok(x.evidence===undefined,"Ingen retningsbelegg for ukjent/fravær");if(x.state==="unresolved")ok(x.note?.length>=20,"Manglende usikkerhetsgrunn");}
   }
  }
  ok(used.size===evidence.size,"Ubrukt belegg");
  return {...a,counts,positions:a.units.length*axes.length};
 });
 return {articles,positions:articles.reduce((n,a)=>n+a.positions,0),units:articles.reduce((n,a)=>n+a.units.length,0),counts:Object.fromEntries(states.map(s=>[s,articles.reduce((n,a)=>n+a.counts[s],0)])),score:null,source_hash_verified:false};
}
export async function renderExternal(root,atlas,corpus,loadBytes){
 const doc=root.ownerDocument,el=(t,s)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=s;return n;};
 const panel=el("section");panel.className="vn-atlas";panel.append(el("h3","Ekstern 30-akseanalyse – separat metode"),el("p","Nettkilder lest manuelt 15.–16. desember 2026. Linjer refererer til nettuttrekket ved kontroll. Fulltekst lagres ikke, og kildenes hash er ikke verifisert. Disse vurderingene blandes ikke inn i NAV-pilotens V2-statistikk."));root.append(panel);
 try{const d=summarizeExternal(JSON.parse(new TextDecoder().decode(await loadBytes("medieobservatorium/verdiprofil-external-v58.json"))),atlas,corpus);
  panel.append(el("p",d.articles.length+" artikler · "+d.units+" avsnitt · "+d.positions+" vurderinger · "+d.counts.unresolved+" uavklart"));
  const names=new Map(atlas.axes.map(a=>[a.id,a.name]));
  for(const a of d.articles){const card=el("details"),link=el("a","Originalartikkel");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";card.append(el("summary",a.title+" · "+a.positions+" vurderinger"),link,el("p",a.date+" · Kilde lest "+a.source_checked+" · "+a.scope),el("p",a.counts.support+" støtte · "+a.counts.critique+" kritikk · "+a.counts.none+" ingen påvist · "+a.counts.unresolved+" uavklart"));
   for(const u of a.units){const block=el("details");block.append(el("summary","Avsnitt "+u.unit+" · nettlinje "+u.line),el("p",u.theme));for(const x of u.rows){const line=el("p",names.get(x.axis)+" · "+({support:"Støtte",critique:"Kritikk",mixed:"Blandet",none:"Ingen påvist",unresolved:"Uavklart"}[x.state])+(x.note?" · "+x.note:""));block.append(line);if(x.evidence){block.append(el("blockquote",a.evidence.find(e=>e.id===x.evidence).quote),el("p","Alternativ lesning: "+x.alternative));}}card.append(block);}panel.append(card);}
 }catch(e){panel.append(el("p","Ekstern analyse kunne ikke valideres."));}
}
