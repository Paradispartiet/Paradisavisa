"use strict";
const assert=require("node:assert/strict"),path=require("node:path");
const {validerPubliseringsregister,validerPublisertPost,validerRegisterstrom}=require("./publiseringsregister.cjs");
const root=path.resolve(__dirname,".."),reg=require("../redaksjon/publisert.json"),feed=require("../Nyhetshjul.json"),legacy=require("../redaksjon/artikkelstandard-historikk.json");
const copy=x=>JSON.parse(JSON.stringify(x));let n=0;
function test(fn){fn();n++}
test(()=>assert.deepEqual(validerPubliseringsregister(reg,root,[],legacy.stromurl),[]));
const first=reg.artikler[0];
const mutate=fn=>{const a=copy(first);fn(a);return validerPublisertPost(a,root)};
for(const fn of [a=>a.godkjent=false,a=>a.faktasjekk="venter",a=>a.status="utkast",a=>a.publisert=false,a=>a.notater="internt",a=>a.artikkel="utkast/2026-12-21/sak.html",a=>a.kvalitetskontroll.bilder[0].sha256="0".repeat(64),a=>a.kvalitetskontroll.bilder[0].src="Bilder/Artikler/ikke-funnet.webp",a=>a.kvalitetskontroll.bilder.pop(),a=>a.kvalitetskontroll.statistikk.anker="ikke-funnet",a=>a.kvalitetskontroll.statistikk.kilder=["https://example.com/falsk"],a=>a.publisert_dato="2026-02-30",a=>a.tittel="Feil tittel",a=>a.bilde="Bilder/Artikler/feil.webp"])
 test(()=>assert.ok(mutate(fn).length));
test(()=>assert.ok(validerPubliseringsregister({versjon:1,artikler:[first,first]},root).length));
test(()=>assert.ok(validerPubliseringsregister(reg,root,[{id:first.id}]).length));
test(()=>assert.deepEqual(validerRegisterstrom(reg,{"Nyhetshjul.json":feed}),[]));
test(()=>assert.ok(validerRegisterstrom(reg,{"Nyhetshjul.json":feed.filter(x=>x.url!==first.publisert_url)}).length));
test(()=>assert.ok(validerRegisterstrom(reg,{"Nyhetshjul.json":[...feed,feed.find(x=>x.url===first.publisert_url)]}).length));
test(()=>{const f=copy(feed);f.find(x=>x.url===first.publisert_url).date="2026-01-01";assert.ok(validerRegisterstrom(reg,{"Nyhetshjul.json":f}).length)});
console.log("OK: "+n+"/"+n+" publiseringsregistertester");
