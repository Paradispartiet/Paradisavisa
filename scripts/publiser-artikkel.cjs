/* Paradisavisa: klargjør kun EN godkjent artikkel i lokal arbeidskopi.
   node scripts/publiser-artikkel.cjs artikkel-id YYYY-MM-DD           (vis plan)
   node scripts/publiser-artikkel.cjs artikkel-id YYYY-MM-DD --publiser
   Ingen push eller merge; status og faktakontroll må være godkjent. */
"use strict";
const fs=require("node:fs"),path=require("node:path"),root=path.resolve(__dirname,"..");
const {finnLenkerTilUtkast,fjernInterneNotater}=require("./redaksjonelle-sperrer.cjs");
const {kontrollerArtikkelkvalitet}=require("./artikkelkvalitet.cjs");
const [id,date,flag]=process.argv.slice(2);
function stop(msg){console.error("Publisering avvist: "+msg);process.exit(1)}
function read(p){return fs.readFileSync(path.join(root,p),"utf8")}
function json(p){return JSON.parse(read(p))}
function write(p,src){const name=path.join(root,p);fs.mkdirSync(path.dirname(name),{recursive:true});fs.writeFileSync(name,src)}
function validDate(d){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d||""))return false;
 const t=new Date(d+"T12:00:00Z");
 return Number.isFinite(t.getTime())&&t.toISOString().slice(0,10)===d;
}
if(!/^[a-z0-9-]+$/.test(id||"")||!validDate(date)||![undefined,"--publiser"].includes(flag))
 stop("Bruk: node scripts/publiser-artikkel.cjs <id> <YYYY-MM-DD> [--publiser]");
const source="utkast/artikler.json",queue=json(source);
if(queue.arbeidsflyt!=="fortlopende"||!Array.isArray(queue.artikler))stop("Ugyldig artikkelkø");
const a=queue.artikler.find(x=>x.id===id);
if(!a)stop("Ukjent artikkel-ID");
if(a.publisert||a.status==="publisert")stop("Allerede publisert");
if(a.status!=="godkjent"||a.godkjent!==true||a.faktasjekk!=="godkjent")
 stop("Artikkelen krever individuell kildekontroll og eksplisitt redaksjonell godkjenning");
if(!/^utkast\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.html$/.test(a.artikkel)||
   !/^utkast\/\d{4}-\d{2}-\d{2}\/bilder\/[a-z0-9-]+\.(?:svg|webp|jpe?g|png)$/.test(a.bilde))
 stop("Ugyldig filbane");
// Fjern bare den eksakte interne navigasjonslinjen i dybdesakenes utkast.
// Alle øvrige lenker til upubliserte artikler skal fortsatt avvises.
const archivedDraft=read(a.artikkel);
const overviewLink='<p><a href="index.html">Tilbake til de fem dybdesakene</a></p>';
const sprakFooter='<footer class="av-artikkel-footer"><a href="../../sprak.html">Til språkseksjonen</a> · <a href="../index.html">Til artikkelkøen</a></footer>';
const publicSprakFooter='<footer class="av-artikkel-footer"><a href="../sprak.html">Til språkseksjonen</a></footer>';
const draft=archivedDraft.replace(overviewLink,"").replace(sprakFooter,publicSprakFooter);
if(!draft.includes("REDAKSJONELT UTKAST")||!draft.includes("Kilder og dokumentasjon"))
 stop("Utkastet mangler tydelig merking eller kilder");
function imageBytes(relative){
 const bytes=fs.readFileSync(path.join(root,relative));
 if(relative.endsWith(".svg")){
  const svg=bytes.toString("utf8").trim();
  if(!svg.startsWith("<svg")||!svg.endsWith("</svg>"))stop("Ugyldig SVG: "+relative);
 }else if(relative.endsWith(".webp")){
  if(bytes.length<20||bytes.toString("ascii",0,4)!=="RIFF"||
     bytes.toString("ascii",8,12)!=="WEBP"||bytes.readUInt32LE(4)+8!==bytes.length||
     !["VP8 ","VP8L","VP8X"].includes(bytes.toString("ascii",12,16)))
   stop("Ugyldig WebP: "+relative);
 }else if(/\.jpe?g$/.test(relative)){
  if(bytes.length<5||bytes[0]!==255||bytes[1]!==216||bytes.at(-2)!==255||bytes.at(-1)!==217)stop("Ugyldig JPEG: "+relative);
 }else if(relative.endsWith(".png")){
  if(bytes.length<=24||!bytes.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex")))stop("Ugyldig PNG: "+relative);
 }else stop("Ukjent bildeformat: "+relative);
 return bytes;
}
const upubliserteLenker=finnLenkerTilUtkast(draft,a.artikkel);
if(upubliserteLenker.length)
 stop("Utkastet lenker til upubliserte artikler: "+upubliserteLenker.join(", "));
const publicHtml="artikler/"+date+"-"+id+".html";
const publicImage="Bilder/Artikler/"+date+"-"+id+path.extname(a.bilde);
if(fs.existsSync(path.join(root,publicHtml))||fs.existsSync(path.join(root,publicImage)))
 stop("En av publiseringsfilene eksisterer allerede");
const category=String(a.kategori||"").toLocaleLowerCase("nb-NO");
const feed=/^psyko(?:seksjonen)?\b/.test(category)?"Psykohjul.json":
 /^forskning\b/.test(category)?"Forskningshjul.json":
 /^feature\b/.test(category)?"Nyhetshjul2.json":
 /kultur|film|musikk|scenekunst/.test(category)?"Kulturhjul.json":
 /sport|idrett/.test(category)?"Sportshjul.json":
 /kommentar|mening/.test(category)?"kommentarer.json":"Nyhetshjul.json";
if(feed==="Forskningshjul.json" && (!["forskningsformidling","analyse","hypotese","egen-undersokelse"].includes(a.forskningstype)|| !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(a.forskningsid||""))) stop("Forskningsartikkelen mangler sjanger eller forsknings-ID");
// Innenriks/Utenriks er redaksjonell merking, ikke gjetting fra overskriften.
if(["Nyhetshjul.json","Nyhetshjul2.json"].includes(feed) && !["innenriks","utenriks"].includes(a.geografi))
 stop("Nyhetsartikkelen må ha geografi: innenriks eller utenriks");
const articles=json(feed);
if(!Array.isArray(articles)||articles.some(x=>x.title===a.tittel||x.url===publicHtml))
 stop("Strømmen er ugyldig eller har allerede denne saken");
const excerpt=(draft.match(/<meta name="description" content="([^"]+)"/)||[])[1];
if(!excerpt)stop("Ingen ingress i utkastet");
const imageName=a.bilde.split("/").slice(-2).join("/");
const draftDir=path.posix.dirname(a.artikkel);
if(path.posix.dirname(a.bilde)!==draftDir+"/bilder")stop("Hovedbildet må ligge i artikkelens bildemappe");
const refs=[...draft.matchAll(/<img\b[^>]*?\s+src\s*=\s*(["'])(.*?)\1/gi)].map(m=>m[2]);
if(!refs.includes(imageName))stop("Bildebanen i utkastet stemmer ikke");
if(feed==="Forskningshjul.json" && new Set(refs).size<2)stop("Forskningsartikler krever minst to forskjellige illustrasjoner");
const images=new Map();
for(const src of [imageName,...refs]){
 if(images.has(src))continue;
 if(!/^bilder\/[a-z0-9-]+\.(?:svg|webp|jpe?g|png)$/.test(src))stop("Ugyldig illustrasjonsbane: "+src);
 const relative=draftDir+"/"+src;
 if(!fs.existsSync(path.join(root,relative)))stop("Mangler illustrasjon: "+relative);
 const destination=src===imageName?publicImage:"Bilder/Artikler/"+date+"-"+id+"-illustrasjon-"+images.size+path.extname(src);
 if(fs.existsSync(path.join(root,destination)))stop("En av publiseringsfilene eksisterer allerede");
 images.set(src,{destination,bytes:imageBytes(relative)});
}
const qualityErrors=kontrollerArtikkelkvalitet(a,draft,root);
if(qualityErrors.length)stop("Artikkelstandard: "+qualityErrors.join("; "));
const pretty=new Intl.DateTimeFormat("nb-NO",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
let html=draft.replace(/<meta name="robots" content="noindex\s*,\s*nofollow">/,
 '<meta name="robots" content="index, follow">\n<meta property="article:published_time" content="'+date+'">')
 .replaceAll('href="../../index.html"','href="../index.html"')
 .replaceAll('href="../../styles.css"','href="../styles.css"')
 .replaceAll('href="../../favicon.PNG"','href="../favicon.PNG"')
 .replaceAll('href="../../sprak.html"','href="../sprak.html"')
 .replaceAll('href="../../forskning.html"','href="../forskning.html"')
 .replaceAll('href="../../psyko.html"','href="../psyko.html"')
 .replace(/<p class="av-kategori">REDAKSJONELT UTKAST · ([^<]+)<\/p>/,
  (_,label)=>'<p class="av-kategori">'+label+'</p>')
 .replace(/<p class="av-byline">([^<]+) · Ikke publisert<\/p>/,
  (_,label)=>'<p class="av-byline">'+label+' · <time datetime="'+date+'">Publisert '+pretty+'</time></p>')
 .replaceAll('href="../2026-10-28/redaksjon.css"','href="../utkast/2026-10-28/redaksjon.css"')
 .replaceAll('href="redaksjon.css"','href="../utkast/2026-10-28/redaksjon.css"')
 .replace(/(<img\b[^>]*?\s+src\s*=\s*)(["'])(.*?)\2/gi,(_,prefix,quote,src)=>prefix+quote+"../"+images.get(src).destination+quote)
 .replaceAll('href="../../artikkel.css','href="../artikkel.css')
 .replace(/<p class="utkast-etikett">REDAKSJONELT UTKAST[^<]*<\/p>/,"")
 .replace(/<p class="utkast-kategori">([^<]*)<\/p>/,
  (_,label)=>'<p class="utkast-kategori">'+label.split("·")[0].trim()+' · <time datetime="'+date+'">Publisert '+pretty+'</time></p>')
 .replace(/<p><strong>Før (?:eventuell )?publisering:<\/strong>[\s\S]*?<\/p>/g,"")
 .replace(/<p[^>]*>Dette er et upublisert redaksjonelt utkast\.[\s\S]*?<\/p>/g,"")
 .replace(/\s*\| Paradisavisa – (?:intern forhåndsvisning|redaksjonelt utkast|utkast)/g," | Paradisavisa")
 .replace(/<p>Ingen originale intervjuer er gjennomført[^<]*<\/p>/g,"");
html=fjernInterneNotater(html);
// Bruk samme navigasjonskilde som resten av avisen, med meny også uten JS.
const nav=(read("header.html").match(/<nav\b[^>]*aria-label="Hovedmeny"[^>]*>([\s\S]*?)<\/nav>/)||[])[1];
if(!nav)stop("Felles hovedmeny mangler");
const links=[...nav.matchAll(/<a\s+href="([a-z0-9-]+\.html(?:#[a-z0-9-]+)?)">([^<]+)<\/a>/gi)];
if(links.length<10||links.length!==(nav.match(/<a\b/g)||[]).length)stop("Ugyldig felles hovedmeny");
if(!["artikkel-header.css","artikkel-header.js"].every(f=>fs.existsSync(path.join(root,f))))stop("Felles artikkelmeny mangler filer");
const fallback='<header class="avisa-article-fallback"><div class="pa-header-inner"><div class="pa-header-brand"><a href="../index.html">PARADISAVISA</a><p>Objektivt sett, fra vår synsvinkel.</p></div><div class="pa-header-actions"><a href="../index.html">Forsiden</a><details class="pa-menu"><summary>Meny</summary><nav aria-label="Hovedmeny">'+nav.replace(/href="/g,'href="../')+'</nav></details></div></div></header>';
if(/<header class="utkast-masthead">[\s\S]*?<\/header>/.test(html)){
 html=html.replace(/<header class="utkast-masthead">[\s\S]*?<\/header>/,fallback);
}else if(/<header class="av-artikkel-topp">[\s\S]*?<\/header>/.test(html)){
 html=html.replace(/<header class="av-artikkel-topp">[\s\S]*?<\/header>/,fallback);
}else{
 html=html.replace(/<body\b[^>]*>/i,m=>m+fallback);
}
html=html.replace("</head>",'<link rel="stylesheet" href="../artikkel-header.css"></head>')
 .replace("</body>",'<script defer src="../artikkel-header.js"></script></body>');
if((html.match(/class="avisa-article-fallback"/g)||[]).length!==1||
 !html.includes('<details class="pa-menu">')||
 !links.every(([,href])=>html.includes('href="../'+href+'"'))||
 !html.includes('href="../artikkel-header.css"')||!html.includes('src="../artikkel-header.js"'))
 stop("Publiseringskopien mangler felles artikkelmeny");
// Arkivert utkast skal ikke lenger lenke til oversikten over upubliserte saker.
const publishedDraft=archivedDraft.replace(overviewLink,'<p><a href="../../'+publicHtml+'">Les den publiserte artikkelen</a></p>')
 .replace(sprakFooter,'<footer class="av-artikkel-footer"><a href="../../sprak.html">Til språkseksjonen</a> · <a href="../../'+publicHtml+'">Les den publiserte artikkelen</a></footer>');
if(finnLenkerTilUtkast(publishedDraft,a.artikkel).length)stop("Arkivert utkast har intern utkastlenke");
if(/noindex\s*,\s*nofollow/.test(html)||html.includes("REDAKSJONELT UTKAST")||
   html.includes("Dette er et upublisert redaksjonelt utkast")||
   html.includes("Før eventuell publisering:")||
   html.includes("Før publisering:")||
   /<p class="av-byline">[^<]*Ikke publisert/.test(html)||
   html.includes('>Til artikkelkøen</a>')||finnLenkerTilUtkast(html,publicHtml).length>0||
   !html.includes('href="../styles.css"')||!html.includes('src="../'+publicImage+'"'))
 stop("Publiseringskopien bestod ikke grunnkontrollen");
const record={title:a.tittel,excerpt:excerpt.replaceAll("&quot;",'"').replaceAll("&amp;","&"),
 image:publicImage,url:publicHtml,date};
if(["Nyhetshjul.json","Nyhetshjul2.json"].includes(feed))record.geografi=a.geografi;
if(feed==="Forskningshjul.json"){record.forskningstype=a.forskningstype;record.forskningsid=a.forskningsid;}
if(feed==="Kulturhjul.json" && /^kultur\s*·\s*språk(?:\s*·|$)/.test(category))record.seksjon="sprak";
if(flag!=="--publiser"){
 console.log("FORHÅNDSVISNING – ingen filer er endret");
 console.log(JSON.stringify({artikkel:id,html:publicHtml,bilde:publicImage,illustrasjoner:[...images.values()].map(x=>x.destination),nyhetsstrom:feed,metadata:record},null,2));
 process.exit(0);
}
const copy=JSON.parse(JSON.stringify(queue));
const item=copy.artikler.find(x=>x.id===id);
item.status="publisert";item.publisert=true;item.publisert_dato=date;item.publisert_url=publicHtml;
for(const {destination,bytes} of images.values())write(destination,bytes);
write(publicHtml,html);
if(publishedDraft!==archivedDraft)write(a.artikkel,publishedDraft);
write(feed,JSON.stringify([record,...articles],null,2)+"\n");
write(source,JSON.stringify(copy,null,2)+"\n");
console.log("Klargjort ÉN godkjent artikkel lokalt: "+publicHtml);
console.log("Kontroller filene og commit/merge eksplisitt. Ingen automatisk publisering.");
