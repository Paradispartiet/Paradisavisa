"use strict";
// Etterkontroll av en allerede offentlig, hittil uregistrert forskningspost.
// Krever ferdig individuelt godkjent offentlig kvalitetskort og oppdatert HTML.
// Standard er prøvekjøring; ingen publisering eller nettverk.
const fs=require("node:fs"),path=require("node:path");
const {feeds,validerPubliseringsregister,validerRegisterstrom}=require("./publiseringsregister.cjs");
const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
try{
 const [file,flag,...rest]=process.argv.slice(2);
 if(!file||rest.length||flag&&flag!=="--oppdater")throw new Error("Bruk: node scripts/flytt-forskning-til-psyko.cjs <offentlig-godkjent-post.json> [--oppdater]");
 const a=JSON.parse(fs.readFileSync(file,"utf8"));
 if(!a||a.strom!=="Psykohjul.json"||!/^psyko(?:seksjonen)?\s*(?:[·/]|$)/i.test(a.kategori||""))throw new Error("Krever godkjent Psyko-oppføring");
 const reg=read("redaksjon/publisert.json"),legacy=read("redaksjon/artikkelstandard-historikk.json");
 const strommer=Object.fromEntries(feeds.map(name=>[name,read(name)]));
 if(Object.values(strommer).some(x=>!Array.isArray(x)))throw new Error("Ugyldig strøm");
 const matches=Object.entries(strommer).flatMap(([name,list])=>list.filter(x=>x.url===a.publisert_url).map(x=>[name,x]));
 if(matches.length!==1||matches[0][0]!=="Forskningshjul.json")throw new Error("Krever nøyaktig én eksisterende oppføring i Forskning, ingen duplikater");
 const old=matches[0][1];
 if(old.title!==a.tittel||old.excerpt!==a.ingress||old.image!==a.bilde||old.date!==a.publisert_dato)throw new Error("Opprinnelig tittel, ingress, hovedbilde og dato må bevares");
 if(reg.artikler.some(x=>x.id===a.id||x.publisert_url===a.publisert_url))throw new Error("Artikkelen er allerede registrert; bruk ordinær redaksjonell revisjon");
 const next={versjon:reg.versjon,artikler:[a,...reg.artikler]};
 const result={...strommer,"Forskningshjul.json":strommer["Forskningshjul.json"].filter(x=>x.url!==old.url),"Psykohjul.json":[...strommer["Psykohjul.json"],{...old}].sort((a,b)=>String(b.date).localeCompare(String(a.date)))};
 const errors=[...validerPubliseringsregister(next,root,[],legacy.stromurl),...validerRegisterstrom(next,result)];
 if(errors.length)throw new Error(errors.join("\n"));
 const html=fs.readFileSync(path.join(root,a.artikkel),"utf8");
 if(!/<p\b[^>]*class=["'][^"']*\bav-kategori\b[^"']*["'][^>]*>\s*Psyko(?:seksjonen)?\s*(?:[·/]|<)/i.test(html))throw new Error("Synlig Psyko-kategori mangler i offentlig HTML");
 console.log("Kontrollert flytting: "+old.title+" (samme URL og dato, opprinnelige forskningsmetadata bevart)");
 if(flag!=="--oppdater"){console.log("Prøvekjøring – ingen filer endret.");process.exit(0)}
 const write=(name,obj)=>fs.writeFileSync(path.join(root,name),JSON.stringify(obj,null,2)+"\n");
 write("redaksjon/publisert.json",next);write("Forskningshjul.json",result["Forskningshjul.json"]);write("Psykohjul.json",result["Psykohjul.json"]);
 console.log("Oppdatert tre lokale filer. Kontroller og commit samlet; full CI og redaksjonell godkjenning kreves før utgivelse.");
}catch(e){console.error(e.message);process.exitCode=1}
