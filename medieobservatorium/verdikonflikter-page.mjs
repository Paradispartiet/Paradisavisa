export function validateConflicts(register,atlas){
 const ok=(condition,message)=>{if(!condition)throw Error(message);};
 ok(register?.schema===1&&register.kind==="paradisavisa.value-conflicts"&&register.version==="value-conflicts-v1"&&register.status==="method_pilot","Ukjent metode");
 ok(register.policy?.automatic_conflict_detection===false&&register.policy.automatic_scoring===false&&register.policy.cooccurrence_is_conflict===false&&register.policy.source_evidence_required===true&&register.policy.person_classification===false,"Ugyldig metodepolitikk");
 ok(atlas?.version==="value-atlas-v1"&&Array.isArray(atlas.axes)&&Array.isArray(register.entries)&&register.entries.length===14,"Ugyldig register");
 const ids=new Set(atlas.axes.map(a=>a.id)),seen=new Set();
 const relations=["conditional_tension","resource_tradeoff","responsibility_allocation","possible_false_dichotomy","procedural_tradeoff","temporal_tradeoff"];
 for(const e of register.entries){
  ok(typeof e.id==="string"&&!seen.has(e.id)&&ids.has(e.left)&&ids.has(e.right)&&e.left!==e.right&&relations.includes(e.relation)&&e.status==="method_candidate"&&typeof e.question==="string"&&e.question.length>=20&&typeof e.alternative==="string"&&e.alternative.length>=20,"Ugyldig verdirelasjon");seen.add(e.id);
  if(e.aha_link!==null){const l=e.aha_link;ok(l?.link_type==="related_not_equivalent"&&["articles","candidates"].includes(l.collection)&&typeof l.id==="string"&&Array.isArray(l.poles)&&l.poles.length===2&&l.poles.every(p=>typeof p==="string"&&p.trim())&&typeof l.note==="string"&&l.note.length>=10,"Ugyldig AHA-referanse");}
 }
 return {relations:seen.size,linked:register.entries.filter(e=>e.aha_link).length};
}
export function reviewValueRelation(entry,text,input){
 if(!entry||entry.status!=="method_candidate"||typeof text!=="string"||!text.trim()||text.length>50000)throw Error("Ugyldig originaltekst eller relasjon.");
 const status=input?.status;
 if(!["unresolved","no_conflict","tension","prioritizes_left","prioritizes_right","reconciles"].includes(status))throw Error("Velg vurderingsstatus.");
 if(status==="unresolved")return {relation_id:entry.id,status,score:null};
 const validQuote=q=>typeof q==="string"&&q.trim().length>=8&&text.includes(q.trim());
 if(!validQuote(input.leftEvidence)||!validQuote(input.rightEvidence))throw Error("Begge verdier krever ordrette tekstbelegg.");
 if(typeof input.reason!=="string"||input.reason.trim().length<20||typeof input.alternative!=="string"||input.alternative.trim().length<20)throw Error("Begrunn forholdet og vurder en alternativ lesning.");
 if(input.voice!=="editorial")throw Error("Avklar at begge verdipremissene tilhører den analyserte tekststemmen.");
 if(!validQuote(input.relationEvidence))throw Error("Forholdet mellom verdiene krever eget eksplisitt tekstbelegg, ikke bare samtidig omtale.");
 return {relation_id:entry.id,status,voice:"editorial",evidence:{left:input.leftEvidence.trim(),right:input.rightEvidence.trim(),relation:input.relationEvidence.trim()},reason:input.reason.trim(),alternative:input.alternative.trim(),score:null,review:"manual_provisional"};
}
if(typeof document!=="undefined")(async()=>{
 const $=id=>document.getElementById(id),el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const state=$("vc-status"),list=$("vc-list"),select=$("vc-select"),form=$("vc-form"),result=$("vc-result");
 try{
  const load=async path=>{const r=await fetch(path,{credentials:"same-origin"});if(!r.ok)throw Error("Register utilgjengelig");return r.json();};
  const [reg,atlas]=await Promise.all(["medieobservatorium/verdikonflikter-v1.json","medieobservatorium/verdiatlas-v1.json"].map(load));
  const counts=validateConflicts(reg,atlas),names=new Map(atlas.axes.map(a=>[a.id,a.name]));
  for(const e of reg.entries){const o=el("option",e.name);o.value=e.id;select.append(o);const card=el("details");card.append(el("summary",e.name),el("p",names.get(e.left)+" / "+names.get(e.right)),el("p",e.question),el("p","Mulig forening: "+e.alternative));if(e.aha_link){card.append(el("p","AHA-referanse: "+e.aha_link.poles.join(" / ")+" · "+e.aha_link.source_status+" · "+e.aha_link.id),el("p",e.aha_link.note));}else card.append(el("p","Lokalt metodeforslag – ingen AHA-referanse etablert."));list.append(card);}
  const sync=()=>{const e=reg.entries.find(x=>x.id===select.value);$("vc-question").textContent=e?e.question:"Velg en relasjon.";$("vc-left-label").textContent=e?names.get(e.left):"Første verdi";$("vc-right-label").textContent=e?names.get(e.right):"Andre verdi";result.replaceChildren();};
  form.addEventListener("input",()=>result.replaceChildren());select.addEventListener("change",()=>{for(const id of ["vc-left","vc-right","vc-relation","vc-reason","vc-alternative"])$(id).value="";$("vc-voice").checked=false;$("vc-choice").value="unresolved";sync();});
  form.addEventListener("submit",event=>{event.preventDefault();result.replaceChildren();try{const e=reg.entries.find(x=>x.id===select.value);const r=reviewValueRelation(e,$("vc-text").value,{status:$("vc-choice").value,leftEvidence:$("vc-left").value,rightEvidence:$("vc-right").value,relationEvidence:$("vc-relation").value,reason:$("vc-reason").value,alternative:$("vc-alternative").value,voice:$("vc-voice").checked?"editorial":"unresolved"});result.append(el("p",r.status==="unresolved"?"Uavklart – ingen konflikt registrert.":"Foreløpig manuell vurdering: "+$("vc-choice").selectedOptions[0].textContent+". Ingen poeng eller publisering."));}catch(e){result.textContent=e.message;}});
  sync();$("vc-submit").disabled=false;state.textContent=counts.relations+" relasjoner · "+counts.linked+" sporbare AHA-koblinger. Ingen empirisk kalibrering.";
 }catch{state.textContent="Registeret kunne ikke valideres. Vurdering deaktivert.";$("vc-submit").disabled=true;}
})();
