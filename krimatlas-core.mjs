export const MIN = 1827, MAX = 2026;
export function validateData(data) {
  if (data.schemaVersion !== 1 || !Array.isArray(data.events)) throw Error('Ukjent atlasformat');
  const ids = new Set();
  for (const e of data.events) {
    if (!e.id || ids.has(e.id)) throw Error('Ugyldig hendelses-ID');
    ids.add(e.id);
    if (!Number.isInteger(e.year) || e.year < MIN || e.year > MAX || (e.endYear ?? e.year) < e.year) throw Error('Ugyldig hendelsesår');
    for (const k of ['title','summary','category','status','date']) if (!e[k]) throw Error('Mangler '+k);
    if (!e.legal?.note || !e.legal.asOf || !e.reviewedAt || !Array.isArray(e.timeline)) throw Error('Mangler saksdokumentasjon');
    const p=e.location;
    if (!p?.label || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || p.lat<59.7 || p.lat>60.2 || p.lng<10.3 || p.lng>11.1 || !p.note) throw Error('Ugyldig Oslo-punkt');
    if (!e.sources?.length || e.sources.some(s=>!s.title || new URL(s.url).protocol!=='https:')) throw Error('Ugyldig kilde');
  }
  return data;
}
export function parseState(search, events=[]) {
  const p=new URLSearchParams(search);
  const year=(key,fallback)=> /^\d{4}$/.test(p.get(key)||'') ? Math.min(MAX,Math.max(MIN,Number(p.get(key)))) : fallback;
  let from=year('from',MIN),to=year('to',MAX); if(from>to)[from,to]=[to,from];
  const option=(key)=>events.some(e=>e[key]===p.get(key))?p.get(key):'';
  return {from,to,category:option('category'),status:option('status'),query:(p.get('query')||'').slice(0,200),event:events.some(e=>e.id===p.get('event'))?p.get('event'):''};
}
export function filterEvents(events,s) {
  const words=(s.query||'').toLocaleLowerCase('nb').trim().split(/\s+/).filter(Boolean);
  return events.filter(e=>e.year<=s.to && (e.endYear??e.year)>=s.from && (!s.category||s.category===e.category) && (!s.status||s.status===e.status) && words.every(w=>[e.title,e.summary,e.location.label,e.year,e.endYear,...(e.tags||[])].join(' ').toLocaleLowerCase('nb').includes(w))).sort((a,b)=>a.year-b.year || a.id.localeCompare(b.id));
}
export function stateQuery(s) {
  const p=new URLSearchParams();
  for(const k of ['from','to','category','status','query','event']) if(s[k] && !(k==='from'&&s[k]===MIN) && !(k==='to'&&s[k]===MAX))p.set(k,s[k]);
  return p.toString();
}
export function groupLocations(events){const groups=new Map();for(const e of events){const key=`${e.location.lat},${e.location.lng}`;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e);}return [...groups.values()];}
