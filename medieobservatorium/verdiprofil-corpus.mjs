// V50: kilderegister og produksjonskø, ikke automatisk omkoding.
const SOURCES={
 pilot:["pilot-2026-12-14","a9977da949c23d64723c26b76c55f6c787a5c858"],
 supplement:["pilot-supplement-2026-12-14","359116ddc9df0ac77caec958187c83bd86fcf889"],
 calibration:["calibration-2026-12-14","7bc44b5b6c1007bbfd104a875f552cdc3635ac2c"],
 legacy:["ideology-external-pilot-2026-12-14","a4384fe95af0bb07b986ba0f0c1e25ffa897894b"],
 expansion:["ideology-expansion-2026-12-15","293b9c1514d283fdd3a8d170a2fe25917e6e3bcb"],
 access:["ideology-expansion-access-2026-12-15","0522c05c179a9bdcdc34e47859e82fe69d28a33f"],
 sample:["verdiatlas-external-source-sample-v1","1f6b6739d65fdddf71dec1f5e2520b005c52ce57"],
 intakeV63:["verdiprofil-corpus-intake-v63","99371c8d62e6436148dd6cc93d40819ed40ae8b9"],
 intakeV64:["verdiprofil-corpus-intake-v64","25cbf61d9f73e22fd8c95429e53d0181133ccbef"]
};
const ok=(v,m)=>{if(!v)throw Error(m);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,"0")).join("");
export async function loadCorpusSources(loadBytes,cryptoImpl=globalThis.crypto){
 const entries=await Promise.all(Object.entries(SOURCES).map(async([key,[name,blob]])=>{
  const path="medieobservatorium/"+name+".json",b=new Uint8Array(await loadBytes(path)),prefix=new TextEncoder().encode("blob "+b.length+"\0"),joined=new Uint8Array(prefix.length+b.length);joined.set(prefix);joined.set(b,prefix.length);
  ok(hex(await cryptoImpl.subtle.digest("SHA-1",joined))===blob,"Register endret: "+name);
  const d=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(b));return [key,d];
 }));
 return Object.fromEntries(entries);
}
export function buildCorpus(data,profiles){
 const articles=new Map();
 function register(a,key){
  const url=new URL(a.url);ok(url.protocol==="https:"&&!url.username&&!url.password&&!url.hash&&a.title&&a.medium&&a.genre,"Ugyldig kilde");
  let r=articles.get(a.url);
  if(!r){r={url:a.url,title:a.title,medium:a.medium,genre:a.genre,date:null,author:null,role:null,accessHistory:[],registers:[],legacyBlocks:0,samples:0,calibration:false,v2:null};articles.set(a.url,r);}
  ok(r.medium===a.medium&&r.genre===a.genre,"Motstridende sjanger eller medium");
  ok(!r.registers.includes(key),"Duplikat i register");
  r.registers.push(key);r.date??=a.date||a.published||null;r.author??=a.author||null;r.role??=a.role||null;
  if(a.access)r.accessHistory.push({register:key,access:a.access,checked:a.checked||null});
  if(key==="legacy"||key==="expansion"){ok(Array.isArray(a.annotations),"Manglende tidligere blokker");r.legacyBlocks+=a.annotations.length;}
  if(key==="calibration")r.calibration=true;
  return r;
 }
 for(const key of ["pilot","supplement","calibration","legacy","expansion","access","sample"]){
  const rows=key==="sample"?data[key].sources:key==="access"?data[key].entries:data[key].articles;
  ok(Array.isArray(rows),"Ugyldig register");for(const a of rows)register(a,key);
 }
 // New intake is an additive, independently pinned source register.
 for(const key of ["intakeV63","intakeV64"]){
  if(!Object.hasOwn(data,key))continue;
  const d=data[key];
  ok(d?.schema===1&&d.kind==="value-profile-corpus-intake"&&d.version===key.replace("intakeV","v")&&d.policy?.fulltext_stored===false&&d.policy.source_hash_verified===false&&d.policy.representative===false&&Array.isArray(d.articles)&&d.articles.length>0,"Ugyldig nytt kilderegister");
  for(const a of d.articles){
   ok(!articles.has(a.url)&&["Leder","Kommentar","Fagkommentar"].includes(a.genre)&&a.access==="open_manual"&&/^\d{4}-\d{2}-\d{2}$/.test(a.date)&&/^\d{4}-\d{2}-\d{2}$/.test(a.checked)&&typeof a.author==="string"&&a.author.trim()&&typeof a.role==="string"&&a.role.length>=20,"Ugyldig eller duplisert ny kilde");
   register(a,key);
  }
 }
 for(const s of data.sample.records){const a=articles.get(s.url);ok(a&&a.registers.includes("sample"),"Kildeprøve uten kilde");a.samples++;}
 for(const p of profiles){const a=articles.get(p.profile.source.url);ok(a&&!a.v2,"Uregistrert eller gjentatt V2-profil");a.v2={reviewed:p.summary.counts.reviewed,positions:p.summary.counts.positions,unresolved:p.summary.counts.unresolved,units:p.profile.source.units};}
 const rows=[...articles.values()].map(a=>({...a,access:a.accessHistory.at(-1)?.access||"not_recorded",status:a.v2?"v2_reviewed":a.legacyBlocks?"legacy_only":a.samples?"sample_only":"registered_only"}));
 return {rows,counts:{registered:rows.length,v2:rows.filter(a=>a.v2).length,legacy:rows.filter(a=>a.legacyBlocks).length,legacyBlocks:rows.reduce((n,a)=>n+a.legacyBlocks,0),sampleArticles:rows.filter(a=>a.samples).length,samples:rows.reduce((n,a)=>n+a.samples,0),calibrated:rows.filter(a=>a.calibration).length},score:null,representative:false};
}
export async function renderCorpus(root,profiles,loadBytes){
 const doc=root.ownerDocument,el=(t,s)=>{const n=doc.createElement(t);if(s!==undefined)n.textContent=s;return n;};
 const panel=el("section");panel.className="vn-atlas";const status=el("p","Kontrollerer artikkelregistre …");status.setAttribute("role","status");
 panel.append(el("h3","Artikkelgrunnlag og produksjonskø"),el("p","Registrering, tidligere metode, avgrenset kildeprøve og full V2-gjennomgang er forskjellige nivåer. Tidligere blokker konverteres ikke automatisk til 30-aksevurderinger. Tilgang er registrert ved tidligere kontroll, ikke en ny live-kontroll."),status);root.append(panel);
 try{
  const d=buildCorpus(await loadCorpusSources(loadBytes),profiles),c=d.counts;
  status.textContent=c.registered+" registrerte artikler · "+c.v2+" med V2 · "+c.legacy+" med tidligere blokkkoding · "+c.samples+" avgrensede kildeprøver. Kategoriene kan overlappe.";
  const controls=el("div");controls.className="vn-atlas-filters";
  const select=(label,options)=>{const l=el("label",label),s=el("select");for(const [v,t] of options){const o=el("option",t);o.value=v;s.append(o);}l.append(s);controls.append(l);return s;};
  const medium=select("Medium",[["all","Alle medier"],...[...new Set(d.rows.map(a=>a.medium))].sort().map(x=>[x,x])]);
  const genre=select("Sjanger",[["all","Alle sjangre"],...[...new Set(d.rows.map(a=>a.genre))].sort().map(x=>[x,x])]);
  const labels={v2_reviewed:"V2 gjennomgått",legacy_only:"Tidligere metode",sample_only:"Kildeprøve",registered_only:"Kun registrert"};
  const phase=select("Analysestatus",[["all","Alle statuser"],...Object.entries(labels)]);
  const list=el("div"),count=el("p");count.setAttribute("role","status");
  function draw(){list.replaceChildren();const rows=d.rows.filter(a=>(medium.value==="all"||a.medium===medium.value)&&(genre.value==="all"||a.genre===genre.value)&&(phase.value==="all"||a.status===phase.value));count.textContent=rows.length+" artikler i utvalget.";
   for(const a of rows){const item=el("details"),link=el("a","Originalartikkel");link.href=a.url;link.target="_blank";link.rel="noopener noreferrer";item.append(el("summary",a.medium+" · "+a.title),el("p",a.genre+" · "+(a.author||"Ingen signert avsender registrert")+" · "+(a.date||"Dato ikke registrert")),el("p",labels[a.status]+" · tidligere tekstblokker: "+a.legacyBlocks+" · kildeprøver: "+a.samples+" · tilgang: "+a.access),el("p",a.role||"Avsenderrolle ikke dokumentert i utvalgsregisteret."),link);if(a.v2)item.append(el("p","V2: "+a.v2.reviewed+"/"+a.v2.positions+" gjennomgått · "+a.v2.unresolved+" uavklart."));list.append(item);}
  }
  for(const s of [medium,genre,phase])s.addEventListener("change",draw);panel.append(controls,count,list);draw();
 }catch(e){status.textContent="Artikkelgrunnlaget kunne ikke verifiseres. Ingen erstatningstall vises.";}
}
