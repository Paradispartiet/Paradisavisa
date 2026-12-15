export const METHOD="value-profile-paragraph-v2";
export const ATLAS_BLOB="70409398b6fd54294b095191647e8f63e508d7fa";
const IDS="market public labor growth consumption individual solidarity nation religion technology equality ecology freedom security historical_memory restitution cultural_continuity dignity truth source_criticism self_correction authenticity professional_integrity editorial_independence democracy rule_of_law competence material_capacity maintenance long_term".split(" ");
const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,"0")).join("");
const states=["support","critique","mixed","none","unresolved"];
const bounded=(s,min,max)=>typeof s==="string"&&s.trim().length>=min&&s.length<=max;
export async function loadAtlas(bytes,cryptoImpl=globalThis.crypto){
 const b=new Uint8Array(bytes),p=new TextEncoder().encode("blob "+b.length+"\0"),j=new Uint8Array(p.length+b.length);j.set(p);j.set(b,p.length);
 ok(hex(await cryptoImpl.subtle.digest("SHA-1",j))===ATLAS_BLOB,"Atlasversjonen avviker.");
 const a=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));
 ok(a.version==="value-atlas-v1"&&JSON.stringify(a.axes.map(x=>x.id))===JSON.stringify(IDS),"Ugyldige akser.");return a;
}
export function segment(text){
 ok(typeof text==="string"&&text.length<=50000,"Maksimalt 50 000 tegn.");
 const units=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map((text,i)=>({id:i+1,text}));
 ok(units.length>0&&units.length<=250,"Bruk 1–250 avsnitt.");return units;
}
export async function sourceIdentity(text,cryptoImpl=globalThis.crypto){
 const units=segment(text);return {sha256:hex(await cryptoImpl.subtle.digest("SHA-256",new TextEncoder().encode(text))),segmentation:"nonempty-trimmed-lines-v1",units:units.length};
}
export function validateRow(row,units){
 ok(row&&Number.isInteger(row.unit)&&units[row.unit-1]?.id===row.unit&&IDS.includes(row.axis)&&states.includes(row.state)&&bounded(row.note,20,1600)&&bounded(row.alternative,20,1600),"Ugyldig vurdering. Begrunnelse og alternativ lesning krever minst 20 tegn.");
 const positive=["support","critique","mixed"].includes(row.state);
 ok(Array.isArray(row.evidence)&&row.evidence.length<=(row.state==="mixed"?3:1),"Ugyldig tekstbelegg.");
 if(positive){
  ok(row.voice==="editorial"&&row.evidence.length>=(row.state==="mixed"?2:1)&&new Set(row.evidence).size===row.evidence.length&&row.evidence.every(q=>bounded(q,8,1000)&&q===q.trim()&&units[row.unit-1].text.includes(q)),"Retning krever egen tekststemme og ordrett belegg; blandet krever minst to ulike belegg.");
 }else ok(row.evidence.length===0&&(row.voice==="editorial"||row.voice==="reported"||row.voice==="unclear"),"Ingen påvist verdi eller uavklart skal ikke ha retningsbelegg.");
 if(row.state==="none")ok(row.voice!=="unclear","Uavklart stemme må stå som uavklart.");
 return {unit:row.unit,axis:row.axis,state:row.state,voice:row.voice,evidence:[...row.evidence],note:row.note.trim(),alternative:row.alternative.trim()};
}
export function summarize(text,rows){
 const units=segment(text);ok(Array.isArray(rows)&&rows.length<=units.length*30,"Ugyldig matrise.");
 const byKey=new Map(),axes=IDS.map(id=>({id,total:units.length,support:0,critique:0,mixed:0,none:0,unresolved:0,unreviewed:units.length}));
 const byAxis=new Map(axes.map(a=>[a.id,a]));
 for(const raw of rows){const r=validateRow(raw,units),k=r.unit+":"+r.axis;ok(!byKey.has(k),"Duplisert vurdering.");byKey.set(k,r);const a=byAxis.get(r.axis);a[r.state]++;a.unreviewed--;}
 const counts={positions:units.length*30,reviewed:byKey.size,unreviewed:units.length*30-byKey.size,resolved:rows.filter(r=>r.state!=="unresolved").length,unresolved:rows.filter(r=>r.state==="unresolved").length};
 return {method:METHOD,counts,axes,rows:[...byKey.values()].sort((a,b)=>a.unit-b.unit||IDS.indexOf(a.axis)-IDS.indexOf(b.axis)),score:null};
}
export async function createProfile(text,rows,meta,cryptoImpl=globalThis.crypto){
 ok(bounded(meta?.title,1,240)&&bounded(meta?.scope,20,800),"Tittel og avgrensning kreves.");
 let url=null;if(meta.url){const u=new URL(meta.url);ok(u.protocol==="https:"&&!u.username&&!u.password&&!u.hash,"Bruk HTTPS-kildelenke.");url=u.href;}
 const source=await sourceIdentity(text,cryptoImpl),s=summarize(text,rows);
 return {schema:"paradisavisa.value-profile.v2",method:METHOD,atlas_blob:ATLAS_BLOB,status:"single_review_provisional",source:{...source,title:meta.title.trim(),url,scope:meta.scope.trim()},rows:s.rows,score:null};
}
export async function validateProfile(raw,text,cryptoImpl=globalThis.crypto){
 ok(raw?.schema==="paradisavisa.value-profile.v2"&&raw.method===METHOD&&raw.atlas_blob===ATLAS_BLOB&&raw.status==="single_review_provisional"&&raw.score===null,"Ukjent profilversjon.");
 const p=await createProfile(text,raw.rows,raw.source,cryptoImpl);
 ok(raw.source.sha256===p.source.sha256&&raw.source.units===p.source.units&&raw.source.segmentation===p.source.segmentation,"Kildetekst eller avsnittsinndeling avviker.");return p;
}
export async function compareProfiles(left,right,text,cryptoImpl=globalThis.crypto){
 const [a,b]=await Promise.all([validateProfile(left,text,cryptoImpl),validateProfile(right,text,cryptoImpl)]);
 ok(a.source.url===b.source.url&&a.source.title===b.source.title&&a.source.scope===b.source.scope,"Profiler har ulik kildeavgrensning.");
 const l=new Map(a.rows.map(r=>[r.unit+":"+r.axis,r])),r=new Map(b.rows.map(r=>[r.unit+":"+r.axis,r]));
 const counts={positions:a.source.units*30,bothReviewed:0,oneReviewed:0,neitherReviewed:0,sameResolved:0,differentResolved:0,unresolvedPair:0};
 const differences=[];
 for(const u of segment(text))for(const axis of IDS){const k=u.id+":"+axis,x=l.get(k),y=r.get(k);
 if(!x&&!y){counts.neitherReviewed++;continue;}if(!x||!y){counts.oneReviewed++;continue;}counts.bothReviewed++;
 if(x.state==="unresolved"||y.state==="unresolved")counts.unresolvedPair++;
 else if(x.state===y.state)counts.sameResolved++;
 else {counts.differentResolved++;differences.push({unit:u.id,axis,left:x.state,right:y.state});}
 }
 return {counts,differences,score:null,independence_verified:false};
}
