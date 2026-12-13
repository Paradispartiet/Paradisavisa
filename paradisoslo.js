"use strict";
(function(root){
function filterNews(items,category=""){return items.filter(e=>!category||e.category===category).slice().sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id))}
function safeLink(s){try{const u=new URL(s);return u.protocol==="https:"?u.href:null}catch{return null}}
if(typeof module!=="undefined")module.exports={filterNews,safeLink};
if(!root.document)return;const d=root.document,m=d.querySelector("[data-oslo-nyheter]");if(!m)return;
const status=m.querySelector("[data-news-status]"),list=m.querySelector("[data-news-list]"),select=m.querySelector("[data-news-category]");
const el=(tag,text,cls)=>{const n=d.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
fetch("data/paradisoslo-nyheter.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("HTTP "+r.status);return r.json()}).then(data=>{
for(const c of [...new Set(data.items.map(e=>e.category))].sort()){const o=el("option",c);o.value=c;select.append(o)}
function render(){const items=filterNews(data.items,select.value);list.replaceChildren();status.textContent=items.length+" kildetips · sist kontrollert "+data.checked;
for(const e of items){const card=el("article",undefined,"kalender-kort");card.append(el("p",e.category+" · "+e.district,"kalender-meta"),el("h3",e.title),el("p",e.summary),el("p",e.date+" · "+e.source));const url=safeLink(e.url);if(url){const a=el("a","Les hos "+e.source);a.href=url;card.append(a)}list.append(card)}if(!items.length)list.append(el("p","Ingen registrerte tips i denne kategorien."))}
select.addEventListener("change",render);render()
}).catch(()=>{status.textContent="Nyhetsoversikten kunne ikke lastes. Se kildelenkene nedenfor."});
})(typeof globalThis!=="undefined"?globalThis:this);
