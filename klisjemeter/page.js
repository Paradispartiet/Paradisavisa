(function(){
"use strict";
const $=id=>document.getElementById(id);
const node=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;return el;};
let matcher,byId,revision,result,confirmed=new Set();
const format=n=>n===null?"—":n.toLocaleString("nb-NO",{maximumFractionDigits:2});
function clear(){result=null;confirmed.clear();$("km-result").hidden=true;$("km-marked").replaceChildren();$("km-review").replaceChildren();}
function update(){const s=window.Klisjemeter.summarize(result,confirmed);$("km-confirmed").textContent=s.count+" bekreftet · "+s.unique+" unike · "+format(s.density)+" per 100 ord";}
function run(){
 clear();const input=$("km-text").value;
 result=window.Klisjemeter.measure(input,matcher);
 const target=$("km-marked"),list=$("km-review");let end=0;
 result.hits.forEach((h,i)=>{
  target.append(document.createTextNode(input.slice(end,h.start)));
  const mark=node("mark",h.text);mark.id="km-hit-"+i;target.append(mark);end=h.end;
  const e=byId.get(h.entry_id), item=node("li",""),label=node("label",""),check=document.createElement("input");
  check.type="checkbox";check.addEventListener("change",()=>{if(check.checked)confirmed.add(i);else confirmed.delete(i);mark.classList.toggle("km-confirmed",check.checked);update();});
  label.append(check,document.createTextNode(" Bekreft klisjé i denne konteksten"));
  const link=node("a",h.text);link.href="#"+mark.id;
  item.append(link,node("p",e.expression+" · "+e.id+" · "+e.category+" · "+e.source_count+" registrerte kilder"),node("p",e.critical_analysis||""),label);
  if(h.alternatives.length)item.append(node("p","Overlappende kandidater: "+h.alternatives.map(id=>byId.get(id)?.expression||id).join("; ")));
  list.append(item);
 });
 target.append(document.createTextNode(input.slice(end)));
 $("km-count").textContent=result.hits.length+" kandidattreff · "+new Set(result.hits.map(h=>h.entry_id)).size+" unike · "+result.words+" ord · "+format(result.density)+" treff per 100 ord";
 $("km-review-note").textContent=result.hits.length?"Vurder hvert treff i kontekst. Bekreft bare reelle klisjeer.":"Ingen registrerte uttrykk funnet.";
 update();$("km-result").hidden=false;
}
$("km-run").addEventListener("click",run);
$("km-text").addEventListener("input",clear);
$("km-clear").addEventListener("click",()=>{$("km-text").value="";clear();$("km-text").focus();});
fetch("klisjemeter/register.json",{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{
 if(!Array.isArray(data.entries)||!data.entries.length||!data.revision)throw Error();
 byId=new Map(data.entries.map(e=>[e.id,e]));matcher=window.AHAKlisjebibliotek.createMatcher(data.entries);revision=data.revision;
 $("km-status").textContent=data.entries.length+" uttrykk · "+data.entries.reduce((n,e)=>n+e.variants.length,0)+" varianter · AHA "+revision.slice(0,12)+" · faglige utkast";
 $("km-run").disabled=false;
}).catch(()=>{$("km-status").textContent="Registeret kunne ikke lastes. Last siden på nytt for å prøve igjen.";});
})();
