import {filterEvents} from './ulykkesatlas-core.mjs';
const form=document.querySelector('#ua-filters'), list=document.querySelector('#ua-events'), status=document.querySelector('#ua-status');
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
try{
const response=await fetch('data/ulykkesatlas.json');if(!response.ok)throw Error('HTTP '+response.status);
const data=await response.json();if(!Array.isArray(data.events))throw Error('Ugyldig register');
function render(){
const rows=filterEvents(data.events,Object.fromEntries(new FormData(form)));
list.replaceChildren();document.querySelector('#ua-map').hidden=true;document.querySelector('#ua-map-frame').replaceChildren();
status.textContent=rows.length+' hendelser i utvalget. '+(rows.length?'':'Ingen registrerte hendelser passer filtrene. Dette betyr ikke at ingen ulykker har skjedd.');
for(const e of rows){
const card=el('article');card.className='ua-card';
card.append(el('p',e.date+' · '+e.category),el('h3',e.title),el('p',e.place),el('p',e.summary),el('p',e.followup),el('p','Omkomne og skadde: ikke registrert. Kilde kontrollert '+e.reviewedAt+'.'));
const link=el('a',e.source.title);link.href=e.source.url;card.append(link);
const p=el('p'),button=el('button','Vis området på kartet');button.type='button';button.addEventListener('click',()=>{
const panel=document.querySelector('#ua-map');panel.hidden=false;
document.querySelector('#ua-map-note').textContent=e.place+'. '+e.locationPrecision+' Kartet lastes fra OpenStreetMap.';
const frame=el('iframe');frame.title='Omtrentlig område: '+e.place;frame.loading='lazy';frame.referrerPolicy='no-referrer';
const url=new URL('https://www.openstreetmap.org/export/embed.html');url.searchParams.set('bbox',[e.lng-.025,e.lat-.012,e.lng+.025,e.lat+.012].join(','));url.searchParams.set('layer','mapnik');url.searchParams.set('marker',e.lat+','+e.lng);frame.src=url.href;
document.querySelector('#ua-map-frame').replaceChildren(frame);panel.scrollIntoView({behavior:'smooth',block:'start'});
});p.append(button);card.append(p);list.append(card);
}}
form.hidden=false;form.addEventListener('input',render);form.addEventListener('reset',()=>setTimeout(render,0));render();
}catch{status.textContent='Det interaktive registeret kunne ikke lastes. Les hendelsene og kildene nedenfor.';}
