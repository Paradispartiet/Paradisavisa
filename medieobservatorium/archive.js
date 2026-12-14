"use strict";
function makeArchive(groups){
 const method="manual-rubric-v1",genres=["Kommentar","Leder","Nyhet","Kronikk","Annet"],voices=["Redaksjonell tekst","Direkte sitat","Overskrift"];
 const clean=(v,max)=>{if(typeof v!=="string"||!v.trim()||v.length>max)throw Error("Ugyldig metadata.");return v.trim();};
 function normalize(row){
  if(!row||row.method!==method)throw Error("Ukjent målemetode.");
  const group=groups.find(g=>g.id===row.meter);if(!group)throw Error("Ukjent meter.");
  const title=clean(row.title,240),medium=clean(row.medium,120),author=clean(row.author,120);
  const url=new URL(clean(row.url,2000));if(url.protocol!=="https:"||url.username||url.password)throw Error("Krever HTTPS-originaladresse.");url.hash="";
  const date=clean(row.date,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)throw Error("Ugyldig publiseringsdato.");
  if(!genres.includes(row.genre)||!voices.includes(row.voice))throw Error("Ugyldig sjanger eller tekststemme.");
  if(!Array.isArray(row.levels)||row.levels.length!==group.criteria.length)throw Error("Alle kriterier må være vurdert.");
  const levels=group.criteria.map(([id])=>{const matches=row.levels.filter(r=>r&&r.id===id);if(matches.length!==1||!Number.isInteger(matches[0].level)||matches[0].level<0||matches[0].level>3)throw Error("Ugyldig kriterium.");return {id,level:matches[0].level};});
  return {method,meter:group.id,title,medium,author,url:url.href,date,genre:row.genre,voice:row.voice,levels,score:Math.round(100*levels.reduce((s,r)=>s+r.level,0)/(3*levels.length))};
 }
 function fromMeasurement(meta,result){
  if(!result||result.method!==method||result.score===null||result.reviewed!==result.total)throw Error("Full gjennomgang kreves.");
  return normalize({...meta,method,meter:result.id,levels:result.rows.map(r=>({id:r.id,level:r.level}))});
 }
 function key(row){return JSON.stringify([row.url,row.meter,row.voice,row.method]);}
 function merge(oldRows,newRows){
  if(!Array.isArray(oldRows)||!Array.isArray(newRows)||oldRows.length+newRows.length>10000)throw Error("Ugyldig eller for stort arkiv.");
  const map=new Map();for(const raw of [...oldRows,...newRows]){const row=normalize(raw),k=key(row);if(map.has(k)&&JSON.stringify(map.get(k))!==JSON.stringify(row))throw Error("Motstridende målinger for samme artikkel, meter og tekststemme. Eksisterende arkiv beholdes.");map.set(k,row);}
  return [...map.values()].sort((a,b)=>key(a).localeCompare(key(b)));
 }
 function exportArchive(rows){return JSON.stringify({kind:"medieobservatorium",schema:1,rows:merge([],rows)},null,2);}
 function importArchive(text,existing=[]){if(typeof text!=="string"||text.length>10000000)throw Error("For stor målefil.");const data=JSON.parse(text);if(!data||data.kind!=="medieobservatorium"||data.schema!==1)throw Error("Ukjent arkivformat.");return merge(existing,data.rows);}
 function summarize(rows,filter){
  const chosen=merge([],rows).filter(r=>r.meter===filter.meter&&r.genre===filter.genre&&r.voice===filter.voice&&r.date.slice(0,7)===filter.month);
  const by=new Map();for(const row of chosen){if(!by.has(row.medium))by.set(row.medium,[]);by.get(row.medium).push(row);}
  return [...by].sort(([a],[b])=>a.localeCompare(b,"nb")).map(([medium,rs])=>({medium,n:rs.length,mean:Math.round(rs.reduce((s,r)=>s+r.score,0)/rs.length*10)/10}));
 }
 return {normalize,fromMeasurement,merge,exportArchive,importArchive,summarize};
}
if(typeof module!=="undefined"&&module.exports)module.exports=makeArchive(require("./measure.js").groups);
else window.MedieArkiv=makeArchive(window.Medieobservatorium.groups);
