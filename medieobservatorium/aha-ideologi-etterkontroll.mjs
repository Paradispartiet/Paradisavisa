const ok=(v,m)=>{if(!v)throw Error(m);};
const nonempty=(v,max)=>typeof v==="string"&&v.trim()&&v.length<=max;
const confidences=["low","medium","high"];
const types=["associated_with","part_of","influences","causes","supports","contradicts","explains","precedes","other"];
const fields=(o,keys)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k))&&keys.every(k=>Object.hasOwn(o,k));
export function validateTrialImport(raw,chunks){
 ok(raw?.schema==="paradisavisa.aha-ideology-trial.v1"&&raw.status==="pending_editorial_review"&&Array.isArray(raw.results)&&raw.results.length<=chunks.length,"Ukjent prøvefil");
 const seen=new Set(),out=[];
 for(const r of raw.results){
  const c=chunks.find(x=>x.id===r?.chunk_id);
  ok(c&&!seen.has(c.id)&&r.source?.url===c.url&&r.source.blob===c.source_blob&&r.source.sha256===c.sha256&&r.status==="pending_editorial_review"&&r.score===null&&nonempty(r.model,240)&&nonempty(r.response_id,240),"Ugyldig eller duplisert kildekvittering");seen.add(c.id);
  ok(Array.isArray(r.mapped)&&Array.isArray(r.unmapped)&&r.mapped.length+r.unmapped.length<=26&&Array.isArray(r.relations)&&r.relations.length<=20,"Ugyldige forslagslister");
  const ids=new Set(),mapped=[],unmapped=[];
  const evidence=q=>Array.isArray(q)&&q.length>=1&&q.length<=3&&q.every(v=>nonempty(v,320)&&c.text.includes(v));
  for(const [list,isMapped] of [[r.mapped,true],[r.unmapped,false]])for(const x of list){
   ok(Number.isInteger(x?.id)&&x.id>=1&&x.id<=26&&!ids.has(x.id)&&["source_claim","interpretation","inference","unresolved"].includes(x.kind)&&nonempty(x.text,800)&&confidences.includes(x.confidence)&&evidence(x.evidence)&&x.status==="candidate_only","Ugyldig forslag eller tekstbelegg");ids.add(x.id);
   if(x.kind==="source_claim")ok(c.text.includes(x.text),"Kildepåstand er ikke ordrett");
   const hits=x.evidence.map(q=>c.units.map((u,i)=>u.text.includes(q)?i+1:null).filter(n=>n!==null));
   const unique=hits.every(h=>h.length===1&&h[0]===hits[0][0]),base={id:x.id,kind:x.kind,text:x.text,confidence:x.confidence,evidence:[...x.evidence],status:"candidate_only"};
   ok(unique===isMapped,"Avsnittskartlegging er endret");
   if(unique){const n=hits[0][0],u=c.units[n-1];ok(x.paragraph===n&&x.article_paragraph===u.id&&x.source_paragraph===u.source_paragraph&&x.manual_status===u.manual_status,"Avsnitt eller manuell referanse er endret");mapped.push({...base,paragraph:n,article_paragraph:u.id,source_paragraph:u.source_paragraph,manual_status:u.manual_status});}
   else unmapped.push({...base,reason:"Belegget er flertydig eller går over flere avsnitt."});
  }
  ok([...ids].sort((a,b)=>a-b).every((n,i)=>n===i+1),"Brudd i forslagsrekkefølge");
  const candidates=[...mapped,...unmapped];ok(candidates.filter(x=>x.kind==="unresolved").length<=10&&candidates.filter(x=>x.kind!=="unresolved").length<=16,"For mange forslag");
  const relations=r.relations.map(x=>{ok(fields(x,["relation_type","from_label","to_label","epistemic_status","evidence_quotes","confidence"])&&types.includes(x.relation_type)&&nonempty(x.from_label,180)&&nonempty(x.to_label,180)&&["source_explicit","interpretation","inference"].includes(x.epistemic_status)&&confidences.includes(x.confidence)&&evidence(x.evidence_quotes),"Ugyldig relasjon");return {...x,evidence_quotes:[...x.evidence_quotes]};});
  out.push({chunk_id:c.id,source:{url:c.url,blob:c.source_blob,sha256:c.sha256},model:r.model,response_id:r.response_id,status:"pending_editorial_review",mapped,unmapped,relations,score:null});
 }
 return out;
}
export function reviewItems(results){
 return results.flatMap(r=>[...r.mapped,...r.unmapped].map(x=>({key:r.chunk_id+":p:"+x.id,chunk_id:r.chunk_id,kind:x.kind,text:x.text,evidence:x.evidence,paragraph:x.source_paragraph??null})).concat(r.relations.map((x,i)=>({key:r.chunk_id+":r:"+(i+1),chunk_id:r.chunk_id,kind:"relation",text:x.from_label+" / "+x.relation_type+" / "+x.to_label,evidence:x.evidence_quotes,paragraph:null}))));
}
export function reviewCandidate(items,input){
 const item=items.find(x=>x.key===input?.key);
 ok(item&&["supported","rejected","unresolved"].includes(input.decision)&&nonempty(input.note,1600)&&input.note.trim().length>=20,"Velg et forslag og begrunn vurderingen med minst 20 tegn.");
 if(input.decision==="supported")ok(input.voice_confirmed===true&&item.kind!=="unresolved","Avklar tekststemmen; et uavklart modellforslag kan ikke godkjennes direkte.");
 return {key:item.key,decision:input.decision,note:input.note.trim(),voice_confirmed:input.voice_confirmed===true,status:"manual_provisional",score:null};
}
export function validateReviews(items,rows){
 ok(Array.isArray(rows)&&rows.length<=items.length,"Ugyldig etterkontroll");
 const seen=new Set();return rows.map(x=>{ok(!seen.has(x.key)&&x.status==="manual_provisional"&&x.score===null,"Ugyldig eller duplisert vurdering");seen.add(x.key);return reviewCandidate(items,x);});
}
