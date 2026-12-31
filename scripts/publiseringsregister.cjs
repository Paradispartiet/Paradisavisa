"use strict";
// Bare ferdig godkjent offentlig materiale. Ingen lesing eller skriving av utkastkø.
const fs=require("node:fs"),path=require("node:path");
const {kontrollerArtikkelkvalitet}=require("./artikkelkvalitet.cjs");
const {finnLenkerTilUtkast}=require("./redaksjonelle-sperrer.cjs");
const feeds=["Nyhetshjul.json","Nyhetshjul2.json","Kulturhjul.json","Sportshjul.json","kommentarer.json","Forskningshjul.json","Psykohjul.json"];
const keys=(o,allowed)=>o&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).every(k=>allowed.includes(k));
const date=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const str=s=>typeof s==="string"&&s.trim().length>0;
const publicPath=s=>typeof s==="string"&&/^artikler\/[a-z0-9-]+\.html$/.test(s);
const publicImage=s=>typeof s==="string"&&/^Bilder\/Artikler\/[a-z0-9-]+\.(svg|webp|jpe?g|png)$/.test(s);
const plain=s=>String(s).replace(/<[^>]+>/g,"").replace(/&amp;/g,"&").trim();
const equal=(a,b)=>a===b;
function validerPublisertPost(a,root){
 const errors=[],need=(cond,msg)=>{if(!cond)errors.push(msg)};
 if(!keys(a,["id","tittel","kategori","geografi","status","faktasjekk","godkjent","publisert","kvalitetskontroll","publisert_url","artikkel","bilde","publisert_dato","strom","ingress"]))return ["Ukjent eller intern oppføring i offentlig register"];
 need(/^[a-z0-9-]+$/.test(a.id||"")&&str(a.tittel)&&str(a.kategori)&&str(a.ingress),"Ufullstendig offentlig metadata");
 need(a.status==="publisert"&&a.publisert===true&&a.godkjent===true&&a.faktasjekk==="godkjent","Krever individuell godkjenning og faktasjekk");
 need(publicPath(a.artikkel)&&a.artikkel===a.publisert_url&&publicImage(a.bilde),"Ugyldig offentlig filbane");
 need(date(a.publisert_dato)&&feeds.includes(a.strom)&&["innenriks","utenriks"].includes(a.geografi),"Ugyldig dato, strøm eller geografi");
 const psycho=/^psyko(?:seksjonen)?\s*(?:[·/]|$)/i.test(String(a.kategori||"").trim());
 need(psycho===(a.strom==="Psykohjul.json"),"Psyko-kategori og Psykohjul må samsvare");
 const q=a.kvalitetskontroll;
 need(keys(q,["versjon","bilder","statistikk"])&&q.versjon===1&&Array.isArray(q.bilder)&&q.bilder.every(b=>keys(b,["src","rolle","type","funksjon","opphav","sha256"])&&publicImage(b.src))&&keys(q.statistikk,["status","anker","begrunnelse","kilder","undersokt"])&&(!q.statistikk.undersokt||Array.isArray(q.statistikk.undersokt)&&q.statistikk.undersokt.every(x=>keys(x,["kilde","resultat"]))),"Kvalitetskortet må bare inneholde offentlige felter");
 // Ingen interne filbaner, heller ikke skjult i fritekst.
 need(!/(?:^|[\s/"'])utkast\//i.test(JSON.stringify(a)),"Utkastreferanse i offentlig register");
 if(errors.length)return errors;
 try{
  const r=fs.realpathSync(root),p=fs.realpathSync(path.join(root,a.artikkel));
  if(!p.startsWith(r+path.sep))return ["Artikkel ligger utenfor nettstedet"];
  const html=fs.readFileSync(p,"utf8");
  need(html.includes("<main")&&html.includes("</html>")&&html.includes('name="robots" content="index, follow"'),"Ufullstendig eller ikke-indekserbar offentlig HTML");
  const h1=[...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  need(h1.length===1&&plain(h1[0]?.[1])===a.tittel,"H1 stemmer ikke med offentlig tittel");
  need(html.includes("Objektivt sett, fra vår synsvinkel.")&&html.includes("Kilder og dokumentasjon"),"Motto eller kildeliste mangler");
  need(html.includes('property="article:published_time" content="'+a.publisert_dato+'"')&&html.includes('datetime="'+a.publisert_dato+'"'),"Publiseringsdato stemmer ikke");
  const base="https://paradispartiet.github.io/Paradisavisa/";
  need(html.includes('rel="canonical" href="'+base+a.artikkel+'"')&&html.includes('property="og:image" content="'+base+a.bilde+'"')&&html.includes('name="twitter:image" content="'+base+a.bilde+'"'),"Canonical eller delingsbilde stemmer ikke");
  need(!/REDAKSJONELT UTKAST|ARKIVERT UTKAST|<strong>(?:Før publisering|Kildesjekk[^<]*):<\/strong>/i.test(html)&&!finnLenkerTilUtkast(html,a.artikkel).length,"Interne notater eller utkastlenker i offentlig artikkel");
  errors.push(...kontrollerArtikkelkvalitet(a,html,root,true,true));
 }catch(e){errors.push("Offentlig artikkelfil kunne ikke kontrolleres: "+e.message)}
 return errors;
}
function validerPubliseringsregister(reg,root,legacyArticles=[],legacyUrls=[]){
 if(!keys(reg,["versjon","artikler"])||reg.versjon!==1||!Array.isArray(reg.artikler))return ["Ugyldig offentlig publiseringsregister"];
 const ids=new Set(legacyArticles.map(x=>x.id)),urls=new Set([...legacyUrls,...legacyArticles.map(x=>x.publisert_url).filter(Boolean)]),errors=[];
 for(const a of reg.artikler){
  if(!a||typeof a!=="object"){errors.push("Ugyldig registerpost");continue}
  if(ids.has(a.id)||urls.has(a.publisert_url))errors.push("Duplisert ID eller URL: "+a.id);
  ids.add(a.id);urls.add(a.publisert_url);
  errors.push(...validerPublisertPost(a,root).map(e=>(a.id||"ukjent")+": "+e));
 }
 return errors;
}
function validerRegisterstrom(reg,strommer){
 const errors=[];
 for(const a of reg.artikler||[]){
  if(!a||typeof a!=="object")continue;
  const matches=Object.entries(strommer).flatMap(([name,list])=>(Array.isArray(list)?list:[]).filter(x=>x?.url===a.publisert_url).map(x=>[name,x]));
  if(matches.length!==1){errors.push("Forventet nøyaktig én offentlig strømoppføring: "+a.id);continue}
  const [name,item]=matches[0];
  if(name!==a.strom||!equal(item.title,a.tittel)||!equal(item.excerpt,a.ingress)||!equal(item.image,a.bilde)||!equal(item.date,a.publisert_dato)||(name.startsWith("Nyhetshjul")&&!equal(item.geografi,a.geografi)))errors.push("Offentlig strøm og register er ikke samordnet: "+a.id);
 }
 return errors;
}
module.exports={feeds,validerPublisertPost,validerPubliseringsregister,validerRegisterstrom};
