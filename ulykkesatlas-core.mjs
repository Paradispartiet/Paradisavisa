export function filterEvents(events,{category='',query='',from=1800,to=2026}={}){
const q=query.trim().toLocaleLowerCase('nb-NO');
return events.filter(e=>Number(e.date.slice(0,4))>=Number(from)&&Number(e.date.slice(0,4))<=Number(to)&&(!category||e.category===category)&&(!q||[e.title,e.place,e.summary].join(' ').toLocaleLowerCase('nb-NO').includes(q))).sort((a,b)=>a.date.localeCompare(b.date));
}
export function rate(series){
if(!series || series.coverage!=='complete'||!series.source||!series.period||!series.population||!series.unit||!Number.isInteger(series.count)||series.count<0||!Number.isFinite(series.exposure)||series.exposure<=0)return null;
return series.count/series.exposure*100000;
}
