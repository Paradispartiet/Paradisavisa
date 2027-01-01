export function filterEvents(events,{category='',query='',from=1800,to=Infinity}={}){
const q=query.trim().toLocaleLowerCase('nb-NO');
return events.filter(e=>Number(e.date.slice(0,4))>=Number(from)&&Number(e.date.slice(0,4))<=Number(to)&&(!category||e.category===category||e.tags?.includes(category))&&(!q||[e.title,e.place,e.summary].join(' ').toLocaleLowerCase('nb-NO').includes(q))).sort((a,b)=>a.date.localeCompare(b.date));
}
export function casualtyText(e){
const count=n=>Number.isInteger(n)&&n>=0?n:'ikke registrert';
const text=['Omkomne: '+(e.casualtyConflict?.field==='killed'?'uavklart – kildeavvik':count(e.killed)), 'Skadde totalt: '+count(e.injured)];
if(Number.isInteger(e.seriouslyInjured))text.push('Alvorlig skadde: '+e.seriouslyInjured+' (delmengde av skadde, ikke et tillegg)');
if(Number.isInteger(e.hospitalTreated))text.push('Sykehuspasienter i kildemeldingen: '+e.hospitalTreated+' (ikke lik samlet skadetall)');
return text.join(' · ');
}
export function rate(series){
if(!series || series.coverage!=='complete'||!series.source||!series.period||!series.population||!series.unit||!Number.isInteger(series.count)||series.count<0||!Number.isFinite(series.exposure)||series.exposure<=0)return null;
return series.count/series.exposure*100000;
}
