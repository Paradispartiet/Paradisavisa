export function validateRelationPilot(d,reg,own,external){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 ok(d?.schema===1&&d.kind==="paradisavisa.value-relation-pilot"&&d.version==="value-relations-pilot-v1"&&d.status==="single_review_provisional"&&d.policy?.auto_score===false&&d.policy.prior_axes_are_evidence===false&&d.policy.unreviewed_is_absence===false&&d.policy.person_classification===false,"Ukjent pilotmetode");
 const articles=new Map([...own.articles,...external.articles].map(a=>[a.url,a])),relations=new Map(reg.entries.map(e=>[e.id,e])),key=(r)=>r.url+"#"+r.relation_id;
 const reviewed=new Map();
 for(const r of d.reviews){
  const a=articles.get(r.url),rel=relations.get(r.relation_id);
  ok(a&&rel&&!reviewed.has(key(r))&&["no_conflict","tension","prioritizes_left","prioritizes_right","reconciles"].includes(r.status)&&r.voice==="editorial"&&r.review==="manual_provisional"&&r.score===null&&typeof r.reason==="string"&&r.reason.length>=20&&typeof r.alternative==="string"&&r.alternative.length>=20,"Ugyldig vurdering");
  if(a.source_path){
   const allowed=new Set(a.annotations.map(x=>x.source_paragraph));
   ok(!r.source_method&&["left","right","relation"].every(k=>allowed.has(r.evidence?.[k]?.source_paragraph)&&typeof r.evidence[k].text==="string"&&r.evidence[k].text.length>=8),"Mangler kildeavsnitt");
  }else{
   const allowed=new Set(a.annotations.map(x=>x.source_line));
   // The Steigan list is represented by its lead-in line 97 in the V1 pilot.
   if(a.url.includes("/milliardprosjektet-som-sporet-av-")&&allowed.has(97))for(let n=98;n<=104;n++)allowed.add(n);
   ok(r.source_method==="web_extract_manual"&&r.source_checked===a.source_checked&&["left","right","relation"].every(k=>allowed.has(r.evidence?.[k]?.source_line)&&typeof r.evidence[k].text==="string"&&r.evidence[k].text.length>=8),"Mangler kontrollert nettuttrekkpeker");
  }
  reviewed.set(key(r),r);
 }
 for(const a of external.articles){
  const quotes=d.reviews.filter(r=>r.url===a.url).flatMap(r=>Object.values(r.evidence).map(e=>e.text));
  ok(quotes.join(" ").trim().split(/\s+/).filter(Boolean).length<=25,"For langt samlet sitatbelegg fra ekstern kilde");
 }
 const seen=new Set(),counts={reviewed:0,both_prior_axes:0,one_prior_axis:0,no_prior_axis:0};
 for(const q of d.queue){
  const a=articles.get(q.url),rel=relations.get(q.relation_id);
  ok(a&&rel&&!seen.has(key(q)),"Ugyldig køoppføring");seen.add(key(q));
  const found=new Set(a.annotations.flatMap(x=>x.labels.map(l=>l.axis))),present=[rel.left,rel.right].filter(x=>found.has(x)),done=reviewed.has(key(q));
  const priority=done?"reviewed":present.length===2?"both_prior_axes":present.length===1?"one_prior_axis":"no_prior_axis";
  ok(JSON.stringify(q.prior_axes_present)===JSON.stringify(present)&&q.priority===priority&&q.status===(done?"reviewed_provisional":"pending_original_review"),"Køstatus avviker fra målegrunnlag");counts[priority]++;
 }
 ok(seen.size===articles.size*relations.size&&counts.reviewed===reviewed.size,"Ufullstendig arbeidsmatrise");
 return {articles:articles.size,relations:relations.size,positions:seen.size,...counts};
}
if(typeof document!=="undefined")(async()=>{
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const status=$("vr-status");if(!status)return;
 try{
  const load=async n=>{const r=await fetch("medieobservatorium/"+n,{credentials:"same-origin"});if(!r.ok)throw Error("Register utilgjengelig");return r.json();};
  const [d,reg,own,external]=await Promise.all(["verdiprioriteringer-pilot-v1.json","verdikonflikter-v1.json","ideology-pilot-2026-12-14.json","ideology-external-pilot-2026-12-14.json"].map(load));
  const c=validateRelationPilot(d,reg,own,external),names=new Map(reg.entries.map(e=>[e.id,e.name])),titles=new Map([...own.articles,...external.articles].map(a=>[a.url,a.title]));
  const labels={reconciles:"Forener verdiene",prioritizes_left:"Prioriterer første verdi",prioritizes_right:"Prioriterer andre verdi",tension:"Betinget spenning",no_conflict:"Ingen påvist konflikt"};
  const link=(url)=>{const u=new URL(url);if(u.protocol!=="https:"||u.username||u.password)throw Error("Ugyldig lenke");const a=el("a","Originalartikkel");a.href=u.href;return a;};
  const root=$("vr-reviewed");for(const r of d.reviews){const card=el("details");card.append(el("summary",titles.get(r.url)+" · "+names.get(r.relation_id)),el("p",labels[r.status]+" – foreløpig enkeltkoding"),el("p",r.source_method==="web_extract_manual"?"Eksternt nettuttrekk kontrollert manuelt "+r.source_checked+"; original HTML-grenser ikke verifisert.":"Originalavsnitt med kildefilkontroll."),el("p",r.reason),el("p","Alternativ lesning: "+r.alternative),link(r.url));for(const [k,v] of Object.entries(r.evidence))card.append(el("p",({left:"Første verdi",right:"Andre verdi",relation:"Relasjon"})[k]+(v.source_paragraph?" (kildeavsnitt "+v.source_paragraph+"): ":" (nettuttrekk, linje "+v.source_line+"): ")+v.text));root.append(card);}
  const filter=$("vr-priority"),queue=$("vr-queue");
  function render(){queue.replaceChildren();const rows=d.queue.filter(q=>q.status==="pending_original_review"&&(!filter.value||q.priority===filter.value));for(const q of rows){const li=el("li",titles.get(q.url)+" · "+names.get(q.relation_id)+" – ");li.append(link(q.url));queue.append(li);}$("vr-queue-status").textContent=rows.length+" posisjoner avventer originalkontroll.";}
  filter.addEventListener("change",render);render();
  status.textContent=c.reviewed+" foreløpige vurderinger av "+c.positions+" mulige artikkel–relasjonsposisjoner. "+(c.positions-c.reviewed)+" avventer kontroll. Ingen felles skår.";
 }catch{$("vr-reviewed").replaceChildren();$("vr-queue").replaceChildren();status.textContent="Pilotregisteret kunne ikke valideres. Ingen erstatningstall vises.";}
})();
