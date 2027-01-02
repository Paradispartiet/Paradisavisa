"use strict";
// Lokal klargjøring én offentlig artikkel om gangen; ingen nettverk eller utkastkø.
const fs=require("node:fs"),path=require("node:path");
const {validerPubliseringsregister,validerRegisterstrom}=require("./publiseringsregister.cjs");
const root=path.resolve(__dirname,".."),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));
try{
 const [file,flag,...rest]=process.argv.slice(2);
 if(!file||rest.length||flag&&flag!=="--publiser")throw new Error("Bruk: node scripts/registrer-publisert.cjs <offentlig-godkjent-post.json> [--publiser]");
 const a=JSON.parse(fs.readFileSync(file,"utf8"));
 if(!a||!["Nyhetshjul.json","Nyhetshjul2.json","Psykohjul.json"].includes(a.strom))throw new Error("Skriptet klargjør én godkjent nyhet eller Psyko-artikkel.");
 const reg=read("redaksjon/publisert.json"),legacy=read("redaksjon/artikkelstandard-historikk.json");
 const next={versjon:reg.versjon,artikler:[a,...reg.artikler]},feed=read(a.strom);
 if(feed.some(x=>x.url===a.publisert_url))throw new Error("URL finnes allerede i strømmen");
 const entry={title:a.tittel,excerpt:a.ingress,image:a.bilde,url:a.publisert_url,date:a.publisert_dato};
 if(a.strom.startsWith("Nyhetshjul"))entry.geografi=a.geografi;
 const nextFeed=[entry,...feed];
 const errors=[...validerPubliseringsregister(next,root,[],legacy.stromurl),...validerRegisterstrom({artikler:[a]},{[a.strom]:nextFeed})];
 if(errors.length)throw new Error(errors.join("\n"));
 console.log("Godkjent offentlig artikkel: "+a.tittel);
 console.log("Endrer bare redaksjon/publisert.json og "+a.strom+". Full CI må bestås før utgivelse.");
 if(flag!=="--publiser"){console.log("Prøvekjøring – ingen filer endret.");process.exit(0)}
 // Skriv bare disse to offentlige filene; kontroller og commit begge samlet i Git.
 const write=(name,obj)=>fs.writeFileSync(path.join(root,name),JSON.stringify(obj,null,2)+"\n");
 write("redaksjon/publisert.json",next);write(a.strom,nextFeed);
}catch(e){console.error(e.message);process.exitCode=1}
