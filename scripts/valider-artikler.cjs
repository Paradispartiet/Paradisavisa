/* Paradisavisa: teknisk kontroll av løpende artikkelkø.
   Kjør: node scripts/valider-artikler.cjs
   Dette er IKKE en automatisk faktasjekk eller publiseringsgodkjenning. */
"use strict";
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const {finnLenkerTilUtkast}=require("./redaksjonelle-sperrer.cjs");
const {kontrollerArtikkelkvalitet,erHistorisk,kontrollerNyStrompost}=require("./artikkelkvalitet.cjs");
const legacy=JSON.parse(fs.readFileSync(path.join(root,"redaksjon/artikkelstandard-historikk.json"),"utf8"));
const {validerPubliseringsregister,validerRegisterstrom}=require("./publiseringsregister.cjs");
const errors=[];
let inspected=0;
function read(relative) {
  const filename=path.resolve(root,relative);
  if(!filename.startsWith(root+path.sep)){
    errors.push("Ulovlig filbane: "+relative);return "";
  }
  if(!fs.existsSync(filename)){
    errors.push("Mangler: "+relative);return "";
  }
  return fs.readFileSync(filename,"utf8");
}
function expect(ok,description){if(!ok)errors.push(description);}
const home=read("index.html");
expect(home.includes("Objektivt sett, fra vår synsvinkel."),"Motto mangler på forsiden");
expect(home.includes('class="tittellinje avis-topp avis-masthead"'),"Klassisk avisoverskrift mangler");
expect(home.includes('aria-controls="avis-hovedmeny"'),"Menyknappen mangler");
expect(/href="avisdesign\.css\?v=\d+"/.test(home),"Forsiden mangler redaksjonelt designsystem");
expect(home.includes('class="avis-ledergrid"'),"Forsiden mangler definert hovedsak");

/* Menyboksene må ha samme lenker og gruppeinndeling. */
const menuMarkup=html=>html.match(/<nav id="avis-hovedmeny"[\s\S]*?<\/nav>/)?.[0]||"";
const homeMenu=menuMarkup(home);
expect(!!homeMenu&&homeMenu===menuMarkup(read("header.html")),"Forside og felles header har ulikt menyinnhold");
const groups=[...homeMenu.matchAll(/class="avis-menygruppe-tittel">([^<]+)</g)].map(m=>m[1]);
expect(groups.length===6,"Menyboks mangler tematiske grupper");
const menuLinks=[...homeMenu.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>m[1]);
expect(menuLinks.length===new Set(menuLinks).size,"Menyboks har dupliserte lenker");
for(const required of ["nyhetsfinner.html","nyhetsstats.html","medieobservatorium.html","konfliktatlas.html","samfunnsatlas.html","kunstatlas.html","verdiatlas.html","sportsstatistikk.html","ideologimeter.html","verdiprofil.html","verdikonflikter.html","paradisoslo.html","kulturkalender.html","nyheter.html","kultur.html","sport.html","notiser.html","paradisradio.html","skriv-innlegg.html","kontakt.html","sprak.html","psyko.html","forskning.html","index.html#forskningshjul","index.html#nyhetshjul","index.html#utenrikshjul","index.html#nyhetshjul2","index.html#sportshjul","index.html#kulturhjul","index.html#kommentarer","index.html#debatt"]){
  expect(menuLinks.includes(required),"Menyboks mangler "+required);
}
for(const target of menuLinks){
  const [file,fragment]=target.split("#");
  const markup=read(file);
  if(fragment)expect(markup.includes('id="'+fragment+'"'),"Menylenke mangler anker: "+target);
}

const design=read("avisdesign.css");
expect(design.includes("grid-row:1/span 2"),"Hovedsaken mangler stor layout på PC");
expect(design.includes("grid-template-columns:minmax(0,1fr)"),"Mobiloppsettet mangler enkeltkolonne");
const sport=read("sport.html");
const notiser=read("notiser.html");
expect(!sport.includes('class="sport-banner"'),"Sportssiden skal ikke bruke ekstra gul tittelbjelke");
expect(sport.includes('class="arkiv-hoved sport-arkiv-hoved"'),"Sport mangler felles avisside-layout");
expect(notiser.includes('class="arkiv-hoved notis-arkiv-hoved"'),"Notisarkivet mangler avisside-layout");
expect(design.includes(".notiser-side .notisgrid"),"Notisarkivet mangler lesbart grid");


const css=read("styles.css");
expect(css.includes("--yellow: #FFD600")&&css.includes("--bg: #000"),"Svart/gul fargeprofil er endret");
try{new Function(read("script.js"))}catch(e){errors.push("Ugyldig JavaScript: "+e.message)}
const queuePage=read("utkast/index.html");
expect(queuePage.includes('name="robots" content="noindex, nofollow"'),"Artikkelkøen må være noindex");
expect(queuePage.includes("fortløpende"),"Løpende publiseringsmodell mangler i køvisningen");
expect(!queuePage.includes("Utgaver til gjennomgang"),"Gammelt utgavesystem vises fremdeles");
let catalog;
try{catalog=JSON.parse(read("utkast/artikler.json"))}catch(e){errors.push("Ugyldig artikkelkø: "+e.message);catalog={}}
expect(catalog.arbeidsflyt==="fortlopende","Arbeidsflyt må være fortlopende");
expect(Array.isArray(catalog.artikler)&&catalog.artikler.length>0,"Artikkelkø er tom");
const ids=new Set(),articleFiles=new Set(),allowed=new Set(["utkast","arkivert","godkjent","publisert"]);
for(const article of catalog.artikler||[]){
  const slug=String(article.id||"");
  expect(/^[a-z0-9-]+$/.test(slug),"Ugyldig artikkel-ID: "+slug);
  expect(!ids.has(slug),"Duplisert artikkel-ID: "+slug);
  ids.add(slug);
  expect(typeof article.tittel==="string"&&article.tittel.length>9,"Mangler tittel: "+slug);
  expect(typeof article.kategori==="string"&&article.kategori.length>1,"Mangler kategori: "+slug);
  expect(allowed.has(article.status),"Ukjent arbeidsstatus for "+slug);
  const htmlPath=article.artikkel;
  const imagePath=article.bilde;
  if(typeof htmlPath!=="string"||!/^utkast\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.html$/.test(htmlPath)){
    errors.push("Ugyldig artikkelbane: "+slug);continue;
  }
  expect(!articleFiles.has(htmlPath),"Artikkelen finnes to ganger i køen: "+htmlPath);
  articleFiles.add(htmlPath);
  const html=read(htmlPath);
  expect(html.includes('<main')&&html.includes("</html>"),"Ufullstendig HTML: "+htmlPath);
  expect((html.match(/<h1\b/g)||[]).length===1,"Artikkelen må ha én h1: "+htmlPath);
  expect(html.includes("Kilder og dokumentasjon"),"Kildeliste mangler: "+htmlPath);
  expect(html.includes("Objektivt sett, fra vår synsvinkel."),"Motto mangler: "+htmlPath);
  expect(/<meta[^>]*name="robots"[^>]*noindex/.test(html),"Utkast må være noindex: "+htmlPath);
  const upubliserteLenker=finnLenkerTilUtkast(html,htmlPath);
  if(upubliserteLenker.length) {
    if(article.godkjent||article.publisert){
      errors.push("Godkjent artikkel lenker til upublisert utkast: "+htmlPath+" "+upubliserteLenker.join(", "));
    } else {
      console.warn("ADVARSEL: Utkast lenker til annet utkast: "+htmlPath+" "+upubliserteLenker.join(", "));
    }
  }
  if(article.status==="utkast"||article.status==="arkivert") {
    expect(article.godkjent===false&&article.publisert===false&&article.faktasjekk!=="godkjent",
      "Utkast/arkiv kan ikke være godkjent eller publisert: "+htmlPath);
  }
  if(article.status==="godkjent") {
    expect(article.godkjent===true&&article.faktasjekk==="godkjent"&&article.publisert===false,
      "Godkjent-status krever individuell kontroll og ingen publisering: "+htmlPath);
  }
  if((article.status==="godkjent"||article.status==="publisert")&&!erHistorisk(legacy,article)){
    for(const error of kontrollerArtikkelkvalitet(article,html,root))errors.push("Artikkelstandard: "+slug+" "+error);
  }
  if(article.status==="publisert") {
    expect(article.publisert===true,"Publisert-status krever publisert=true: "+htmlPath);
  }
  expect(article.godkjent===false||article.godkjent===true,"Godkjenningsstatus mangler: "+htmlPath);
  expect(article.publisert===false||article.publisert===true,"Publiseringsstatus mangler: "+htmlPath);
  if(!article.godkjent) {
    expect(article.publisert===false,"Ikke-godkjent artikkel kan ikke publiseres: "+htmlPath);
    expect(/(?:REDAKSJONELT|ARKIVERT) UTKAST/.test(html),"Tydelig utkastmerking mangler: "+htmlPath);
  }
  if(article.publisert===true) {
    expect(article.status==="publisert"&&article.godkjent===true&&article.faktasjekk==="godkjent",
      "Publisert artikkel krever dokumentert individuell godkjenning: "+htmlPath);
    expect(typeof article.publisert_dato==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(article.publisert_dato),
      "Publisert artikkel mangler dato: "+htmlPath);
    expect(typeof article.publisert_url==="string"&&/^artikler\/[a-z0-9-]+\.html$/.test(article.publisert_url),
      "Publisert artikkel mangler gyldig offentlig filbane: "+htmlPath);
    if(typeof article.publisert_url==="string"&&/^artikler\/[a-z0-9-]+\.html$/.test(article.publisert_url)) {
      const publicHtml=read(article.publisert_url);
      if(!erHistorisk(legacy,article)){
        for(const error of kontrollerArtikkelkvalitet(article,publicHtml,root,true))errors.push("Offentlig artikkelstandard: "+slug+" "+error);
      }
      expect(publicHtml.includes('name="robots" content="index, follow"'),
        "Publisert artikkel må være tilgjengelig for søk: "+article.publisert_url);
      expect(!/<strong>(?:Før publisering|Kildesjekk[^<]*):<\/strong>/.test(publicHtml),
        "Interne kontrollnotater ligger i publisert artikkel: "+article.publisert_url);
    }
  }
  if(typeof imagePath!=="string"||!/^utkast\/\d{4}-\d{2}-\d{2}\/bilder\/[a-z0-9-]+\.(?:svg|jpg|jpeg|png|webp)$/.test(imagePath)){
    errors.push("Ugyldig bildebane: "+slug);
  }else{
    const filename=path.resolve(root,imagePath);
    if(!filename.startsWith(root+path.sep)||!fs.existsSync(filename)){
      errors.push("Mangler bildefil: "+imagePath);
    }else{
      const binary=fs.readFileSync(filename);
      const extension=path.extname(imagePath).toLowerCase();
      if(extension===".svg"){
        const svg=binary.toString("utf8").trim();
        expect(svg.startsWith("<svg")&&svg.endsWith("</svg>"),"Feil SVG: "+imagePath);
      }else if(extension===".jpg"||extension===".jpeg"){
        expect(binary.length>1000&&binary[0]===0xff&&binary[1]===0xd8&&
          binary[binary.length-2]===0xff&&binary[binary.length-1]===0xd9,
          "Ugyldig JPEG: "+imagePath);
      }else if(extension===".png"){
        expect(binary.length>1000&&binary.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex")),
          "Ugyldig PNG: "+imagePath);
      }else if(extension===".webp"){
        expect(binary.length>1000&&binary.toString("ascii",0,4)==="RIFF"&&
          binary.toString("ascii",8,12)==="WEBP","Ugyldig WebP: "+imagePath);
      }
    }
    const relative=imagePath.replace(/^utkast\/\d{4}-\d{2}-\d{2}\//,"");
    expect(html.includes('src="'+relative+'"'),"Artikkel mangler bilde: "+htmlPath);
  }
  if(/^Kultur\s*·\s*Språk(?:\s*·|$)/i.test(article.kategori||"")&&article.status==="utkast"){
    expect(html.includes('href="../../sprak.html"'),"Språkutkast mangler returlenke: "+htmlPath);
    expect(html.includes('class="av-kilder-samlet"'),"Språkutkast mangler samlet kildeliste: "+htmlPath);
    expect(html.includes("<figcaption>"),"Språkutkast mangler bildetekst: "+htmlPath);
    for(const img of html.matchAll(/<img\b[^>]*>/g)){
      const src=(img[0].match(/\bsrc="([^"]+)"/)||[])[1];
      const alt=(img[0].match(/\balt="([^"]+)"/)||[])[1];
      expect(typeof alt==="string"&&alt.trim().length>0,"Språkillustrasjon mangler alternativtekst: "+htmlPath);
      if(src){
        const resolved=path.resolve(root,path.dirname(htmlPath),src);
        expect(resolved.startsWith(root+path.sep)&&fs.existsSync(resolved),"Språkillustrasjon mangler: "+htmlPath+" "+src);
      }else errors.push("Språkillustrasjon mangler src: "+htmlPath);
    }
  }
  inspected++;
}
// Kontroller også de fem forhåndsvisningene før de har godkjente hovedbilder.
const batchDir="utkast/2026-12-03";
if(fs.existsSync(path.join(root,batchDir,"index.html"))){
  const overview=read(batchDir+"/index.html");
  expect(/<meta[^>]*name="robots"[^>]*noindex/.test(overview),"Dybdesakenes oversikt må være noindex");
  for(const slug of ["klima-regjeringsmakt","nobelkomiteen-uavhengighet","ki-kryptografi","kina-russland-nord-korea","israel-regjeringsdannelse"]){
    const filename=batchDir+"/"+slug+".html";
    const html=read(filename);
    expect(overview.includes('href="'+slug+'.html"'),"Forhåndsvisning mangler i oversikt: "+slug);
    expect((html.match(/<h1\b/g)||[]).length===1 && html.includes("</html>"),"Ufullstendig forhåndsvisning: "+slug);
    expect(/<meta[^>]*name="robots"[^>]*noindex/.test(html),"Forhåndsvisning må være noindex: "+slug);
    expect(html.includes("Kilder og dokumentasjon") && (html.match(/<a href="https:\/\//g)||[]).length>=3,"Kilder mangler i forhåndsvisning: "+slug);
    const entry=(catalog.artikler||[]).find(a=>a.artikkel===filename);
    if(entry?.publisert===true && entry.status==="publisert"){
      const publicPath=entry.publisert_url;
      expect(typeof publicPath==="string" &&
        /^artikler\/[a-z0-9-]+\.html$/.test(publicPath) &&
        html.includes('href="../../'+publicPath+'"') &&
        fs.existsSync(path.join(root,publicPath)),
        "Lenke til publisert artikkel mangler: "+slug);
      expect(!html.includes('href="index.html"'),"Publisert sak har intern returlenke: "+slug);
    }else{
      expect(html.includes('href="index.html"'),"Returlenke mangler: "+slug);
    }
    for(const match of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)){
      const imageFile=path.resolve(root,batchDir,match[1]);
      expect(imageFile.startsWith(root+path.sep)&&fs.existsSync(imageFile),"Illustrasjon mangler: "+slug+" "+match[1]);
    }
  }
  console.log("Kontrollert fem separate redaksjonelle forhåndsvisninger.");
}
expect(read("kultur.html").includes('href="sprak.html"'),"Kultur mangler inngang til Språk");
expect(read("sprak.html").includes('id="sprakartikler-grid"'),"Språk mangler offentlig artikkelgrid");
expect(home.includes('id="forskningshjul-grid"'),"Forskning mangler forsidegrid");
expect(read("forskning.html").includes('data-artikkelkategori="forskning"'),"Forskningsarkivet mangler grid");
const researchHome=home.slice(home.indexOf('id="forskningshjul"'),home.indexOf('id="kulturhjul"'));
expect(researchHome.includes('id="psyko"')&&researchHome.includes('id="sprak"'),"Psyko og Språk må ligge under Forskning");
expect(read("forskning.html").includes('href="psyko.html"')&&read("forskning.html").includes('href="sprak.html"'),"Forskning mangler underseksjoner");
expect(read("psyko.html").includes('data-artikkelkategori="psyko"'),"Psykoarkivet mangler grid");
expect(read("sprak.html").includes('href="forskning.html">Forskning</a> / Språk'),"Språk har feil overordnet seksjon");
// Nytt offentlig register; eksisterende utkastkø valideres som før.
let publicRegister={versjon:1,artikler:[]};
try{publicRegister=JSON.parse(read("redaksjon/publisert.json"))}catch(e){errors.push("Ugyldig offentlig register: "+e.message);}
errors.push(...validerPubliseringsregister(publicRegister,root,catalog.artikler||[],legacy.stromurl));
const publicArticles=Array.isArray(publicRegister?.artikler)?publicRegister.artikler.filter(x=>x&&typeof x==="object"):[];
const forskningsIder=new Set();
for(const a of publicArticles){
  const kategori=String(a.kategori||"").split(/[·/]/)[0].trim().toLowerCase();
  const seksjon=new Map([["feature","Nyhetshjul2.json"],["kommentar","kommentarer.json"],["forskning","Forskningshjul.json"],["psyko","Psykohjul.json"],["psykoseksjonen","Psykohjul.json"],["sport","Sportshjul.json"],["kultur","Kulturhjul.json"],["nyhet","Nyhetshjul.json"]]).get(kategori);
  if(seksjon)expect(a.strom===seksjon,"Feil seksjon for "+a.artikkel+" – forventet "+seksjon);
  if(a.strom==="Psykohjul.json")expect(["psyko","psykoseksjonen"].includes(kategori),"Feil kategori i Psyko: "+a.artikkel);
  if(a.strom==="Forskningshjul.json")expect(kategori==="forskning","Feil sjanger i forskning: "+a.artikkel);
  if(/^artikler\/[a-z0-9-]+\.html$/.test(a.artikkel)){
    const side=read(a.artikkel);
    const markup=side.replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,"");
    const tag=name=>markup.match(new RegExp("<"+name+"\\b[^>]*>","i"))?.[0]||"";
    const attr=(el,name)=>el.match(new RegExp("\\s"+name+"\\s*=\\s*([\"'])(.*?)\\1","i"))?.[2]||"";
    const hasClass=(el,name)=>attr(el,"class").split(/\s+/).includes(name);
    const css=[...markup.matchAll(/<link\b[^>]*>/gi)].some(([el])=>
      attr(el,"rel").toLowerCase().split(/\s+/).includes("stylesheet") &&
      /^(?:\.\.\/)?artikkel\.css(?:\?[^"']*)?$/.test(attr(el,"href")));
    expect(css&&hasClass(tag("html"),"av-artikkelside")&&hasClass(tag("article"),"av-artikkel"),"Mangler felles artikkelmal: "+a.artikkel);
    const white=/(?:^|[;{])\s*background(?:-color)?\s*:\s*(?:white\b|#fff(?:fff)?\b|rgb\(\s*255\s*[, ]\s*255\s*[, ]\s*255\s*\))/i;
    const inline=["html","body","main","article"].some(name=>white.test(attr(tag(name),"style")));
    const styles=[...markup.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)].map(m=>m[1]).join("\n").replace(/\/\*[\s\S]*?\*\//g,"");
    const override=[...styles.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(([,selector,rules])=>
      /(?:^|[\s,>])(?:html|body|main|article|\.av-artikkelside|\.av-artikkel)\s*(?:,|$)/i.test(selector)&&white.test(rules));
    expect(!inline&&!override,"Hvit bakgrunn overstyrer artikkelmal: "+a.artikkel);
    const label=[...markup.matchAll(/<p\b[^>]*>([^<]*)<\/p>/gi)].find(([el])=>hasClass(el,"av-kategori"))?.[1]?.trim()||"";
    if(kategori==="feature"||/^feature\b/i.test(label))
      expect(kategori==="feature"&&/^feature\b/i.test(label),"Feature må samsvare med synlig sjanger: "+a.artikkel);
  }
}
const allPublished=[...(catalog.artikler||[]),...publicArticles],strommer={};
for(const name of ["Nyhetshjul.json","Nyhetshjul2.json","Kulturhjul.json","Sportshjul.json","kommentarer.json","Forskningshjul.json","Psykohjul.json"]){
  const src=read(name);
  let feed=[];
  try{feed=JSON.parse(src)}catch(e){errors.push("Ugyldig JSON i "+name)}
  if(!Array.isArray(feed))errors.push("Nyhetsstrøm må være en liste: "+name);
  strommer[name]=feed;
  for(const item of Array.isArray(feed)?feed:[]){
    if(typeof item.url==="string"){
      for(const error of kontrollerNyStrompost(legacy,allPublished,item))errors.push(error);
    }
    if(name==="Forskningshjul.json"){
      expect(!forskningsIder.has(item.forskningsid),"Duplisert forsknings-ID: "+item.forskningsid);
      forskningsIder.add(item.forskningsid);
      const valid=typeof item.title==="string"&&item.title.trim()&&typeof item.excerpt==="string"&&item.excerpt.trim()&&
        /^artikler\/[a-z0-9-]+\.html$/.test(item.url||"")&&/^Bilder\/Artikler\/[a-zA-Z0-9_-]+\.(?:webp|png|jpe?g|svg|avif)$/.test(item.image||"")&&
        /^\d{4}-\d{2}-\d{2}$/.test(item.date||"")&&Number.isFinite(Date.parse(item.date))&&new Date(item.date).toISOString().slice(0,10)===item.date&&
        ["forskningsformidling","analyse","hypotese","egen-undersokelse"].includes(item.forskningstype)&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.forskningsid||"");
      expect(valid,"Ugyldige forskningsmetadata: "+(item.url||item.title));
      if(valid){
        const exists=fs.existsSync(path.join(root,item.url))&&fs.existsSync(path.join(root,item.image));
        expect(exists,"Forskningsartikkel eller bilde mangler: "+item.url);
        if(exists){
          const published=read(item.url);
          expect(!/REDAKSJONELT UTKAST|<meta[^>]*name="robots"[^>]*noindex/i.test(published),"Utkast i forskning: "+item.url);
          expect(new Set([...published.matchAll(/<img\b[^>]*?\s+src="([^"]+)"/gi)].map(m=>m[1])).size>=2,"Forskningsartikkel mangler to ulike bilder: "+item.url);
        }
      }
    }
    if(name==="Psykohjul.json"){
      expect(/^artikler\/[a-z0-9-]+\.html$/.test(item.url||"")&&typeof item.title==="string"&&!!item.title.trim()&&typeof item.excerpt==="string"&&!!item.excerpt.trim(),"Ugyldig Psyko-oppføring");
      expect(allPublished.filter(a=>a.publisert_url===item.url&&/^psyko(?:seksjonen)?\s*(?:[·/]|$)/i.test(a.kategori||"")&&a.godkjent===true&&a.publisert===true&&a.faktasjekk==="godkjent").length===1,"Psyko krever individuelt godkjent oppføring: "+item.url);
    }
    if(typeof item.url==="string"&&item.url.includes("utkast/"))
      errors.push("Utkast lekket til offentlig nyhetsstrøm: "+name+" "+item.url);
    if(["Nyhetshjul.json","Nyhetshjul2.json"].includes(name) &&
       !["innenriks","utenriks"].includes(item.geografi))
      errors.push("Nyhet mangler Innenriks/Utenriks-merking: "+name+" "+(item.url||item.title||"ukjent"));
  }
}
errors.push(...validerRegisterstrom({artikler:publicArticles},strommer));
if(errors.length){
  console.error(errors.map(e=>"FEIL: "+e).join("\n"));
  process.exitCode=1;
}else{
  console.log("OK: "+inspected+" individuelle artikler i løpende redaksjonell kø kontrollert.");
  console.log("Ingen utkast ligger i offentlig nyhetsstrøm. Faktasjekk utføres manuelt.");
}
