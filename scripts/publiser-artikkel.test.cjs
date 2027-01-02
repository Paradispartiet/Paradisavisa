"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const os=require("node:os");
const path=require("node:path");
const {spawnSync}=require("node:child_process");

const root=path.resolve(__dirname,"..");
const publicationDate="2026-11-03";
const filename="artikler/"+publicationDate+"-faktatest.html";
const imageFile="Bilder/Artikler/"+publicationDate+"-faktatest.svg";
const sourceFile="utkast/2026-10-30/faktatest.html";
const metadataFile="utkast/artikler.json";
const feedFile="Nyhetshjul.json";

function fixture(options={}) {
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),"paradisavisa-publish-test-"));
  const write=(relative,text)=>{
    const absolute=path.join(folder,relative);
    fs.mkdirSync(path.dirname(absolute),{recursive:true});
    fs.writeFileSync(absolute,text);
  };
  const article={
    id:"faktatest",
    tittel:"En fiktiv artikkel for regresjonstest",
    kategori:options.kategori||"Samfunn",
    geografi:options.geografi===undefined?"innenriks":options.geografi,
    status:options.approved===false?"utkast":"godkjent",
    faktasjekk:options.approved===false?"kreves":"godkjent",
    godkjent:options.approved!==false,
    publisert:false,
    artikkel:sourceFile,
    bilde:"utkast/2026-10-30/bilder/faktatest."+(options.webp?"webp":"svg")
  };
  const mainSrc="bilder/faktatest."+(options.webp?"webp":"svg");
  const secondSrc="bilder/sekundar.webp";
  const imagePlan=[
    {src:mainSrc,rolle:"hovedbilde",type:"illustrasjon",funksjon:"Viser artikkelens hovedtema",opphav:"Testmotiv"},
    {src:secondSrc,rolle:"mellombilde",type:"illustrasjon",funksjon:"Viser selvstendig sammenheng",opphav:"Testmotiv"}
  ];
  article.kvalitetskontroll={versjon:1,bilder:options.oneImage?imagePlan.slice(0,1):imagePlan,statistikk:{
    status:"dokumentert",anker:"statistikk-fakta",begrunnelse:"Testgrunnlaget demonstrerer omfang og metode.",kilder:["https://example.org/rapport"]
  }};
  if(options.noQuality)delete article.kvalitetskontroll;
  if(options.noStatistics)delete article.kvalitetskontroll.statistikk;
  if(options.noData)article.kvalitetskontroll.statistikk={status:"ikke_funnet",anker:"statistikk-fakta",begrunnelse:"Det ble ikke funnet tall som svarer til spørsmålet.",undersokt:options.noSearch?[]:[{kilde:"https://example.org/rapport",resultat:"Rapporten har ingen relevante numeriske data."}]};
  const another={...article,id:"annen-sak",tittel:"En annen sak i redaksjonell kø",status:"utkast",faktasjekk:"kreves",godkjent:false,artikkel:"utkast/2026-10-30/annen-sak.html",bilde:"utkast/2026-10-30/bilder/annen-sak.svg"};
  write("scripts/publiser-artikkel.cjs",fs.readFileSync(path.join(root,"scripts/publiser-artikkel.cjs"),"utf8"));
  write("scripts/artikkelkvalitet.cjs",fs.readFileSync(path.join(root,"scripts/artikkelkvalitet.cjs"),"utf8"));
  write("scripts/redaksjonelle-sperrer.cjs",fs.readFileSync(path.join(root,"scripts/redaksjonelle-sperrer.cjs"),"utf8"));
  for(const name of ["header.html","artikkel-header.css","artikkel-header.js"])
    write(name,fs.readFileSync(path.join(root,name),"utf8"));
  write(metadataFile,JSON.stringify({arbeidsflyt:"fortlopende",artikler:[article,another]},null,2));
  write(feedFile,"[]");
  write("Nyhetshjul2.json","[]");
  write("Kulturhjul.json","[]");
  write("Psykohjul.json","[]");
  const webp=Buffer.from("UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoCAAIAAgA0JaACdLoB+AADsAD+8MQL/yC5YXXI1/8gP+QH/ID/+PIAAAA=","base64");
  const second=Buffer.from("UklGRjgAAABXRUJQVlA4ICwAAACQAQCdASoCAAIAAgA0JaACdLoAA5gA/vmTb/+QH/+QH/+QH/8gP+IXeyAwAA==","base64");
  if(options.webp)write(article.bilde,options.invalid?Buffer.from("invalid"):webp);
  else write(article.bilde,'<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  if(!options.oneImage&&!options.missing)write("utkast/2026-10-30/bilder/sekundar.webp",options.duplicate?webp:second);
  write(sourceFile,[
    '<!doctype html><html lang="no"><head>',
    '<meta name="robots" content="noindex, nofollow">',
    '<meta name="description" content="En prøve-ingress">',
    '<link rel="stylesheet" href="../../styles.css">',
    '<link rel="stylesheet" href="../2026-10-28/redaksjon.css">',
    '</head><body>',
    '<a href="../../index.html">Forside</a>',
    '<p class="utkast-etikett">REDAKSJONELT UTKAST – IKKE PUBLISERT</p>',
    '<p class="utkast-kategori">Samfunn · Utkast</p>',
    '<main><h1>Fiktiv sak</h1><figure><img src="'+mainSrc+'" alt="Rød illustrasjon"><figcaption>Hovedmotiv av saken</figcaption></figure>',
    options.oneImage?"":'<figure><img src="'+secondSrc+'" alt="Blå illustrasjon"><figcaption>Et alternativt motiv</figcaption></figure>',
    options.noData?'<section id="statistikk-fakta"><p>Rapporten gir ingen tall for spørsmålet, men beskriver kvalitative sammenhenger.</p></section>':'<section id="statistikk-fakta"><p>'+ (options.noNumbers?"Ingen tall er dokumentert":"12 deltakere inngår i undersøkelsen")+'. <a href="'+(options.wrongSource?"https://example.org/annet":"https://example.org/rapport")+'">Kilden</a>.</p></section>',
    '</main>',
    '<aside><h2>Kilder og dokumentasjon</h2>',
    '<ul><li><a href="https://example.org/rapport">Offentlig kilde</a></li></ul>',
    '<p><strong>Kildesjekk 1. november 2026:</strong> Internt notat</p>',
    '<p><strong>Før publisering:</strong> Siste kontroll</p></aside>',
    options.extraHtml||"",
    '</body></html>'
  ].join("\n"));
  return {
    folder,
    write,
    run:(publish)=>spawnSync(process.execPath,[
      path.join(folder,"scripts/publiser-artikkel.cjs"),"faktatest",publicationDate,
      ...(publish?["--publiser"]:[])
    ],{cwd:folder,encoding:"utf8"}),
    exists:relative=>fs.existsSync(path.join(folder,relative)),
    read:relative=>fs.readFileSync(path.join(folder,relative),"utf8"),
    json:relative=>JSON.parse(fs.readFileSync(path.join(folder,relative),"utf8")),
    cleanup:()=>fs.rmSync(folder,{recursive:true,force:true})
  };
}

test("forhåndsvisning endrer ingen filer eller metadata",()=>{
  const f=fixture();
  try {
    const previous=f.read(metadataFile);
    const result=f.run(false);
    assert.equal(result.status,0,result.stderr);
    assert.match(result.stdout,/FORHÅNDSVISNING/);
    assert.equal(f.exists(filename),false);
    assert.equal(f.exists(imageFile),false);
    assert.equal(f.read(metadataFile),previous);
    assert.deepEqual(f.json(feedFile),[]);
  } finally { f.cleanup(); }
});

test("simulert publisering endrer bare godkjent artikkel og riktig nyhetsstrøm",()=>{
  const f=fixture();
  try {
    const result=f.run(true);
    assert.equal(result.status,0,result.stderr);
    const html=f.read(filename);
    assert.match(html,/content="index, follow"/);
    assert.doesNotMatch(html,/REDAKSJONELT UTKAST/);
    assert.doesNotMatch(html,/Kildesjekk 1\. november/);
    assert.doesNotMatch(html,/Før publisering/);
    assert.match(html,/Kilder og dokumentasjon/);
    assert.equal((html.match(/class="avisa-article-fallback"/g)||[]).length,1);
    assert.match(html,/<details class="pa-menu">/);
    assert.match(html,/<nav aria-label="Hovedmeny">/);
    assert.ok(html.includes('href="../artikkel-header.css"'));
    assert.ok(html.includes('src="../artikkel-header.js"'));
    for(const [,href] of f.read("header.html").matchAll(/<a\s+href="([^"]+)"/g))
      assert.ok(html.includes('href="../'+href+'"'),"Mangler "+href);
    assert.match(html,/href="\.\.\/styles\.css"/);
    assert.match(html,/src="\.\.\/Bilder\/Artikler\/2026-11-03-faktatest\.svg"/);
    assert.equal(f.exists(imageFile),true);
    const queue=f.json(metadataFile).artikler;
    assert.equal(queue[0].status,"publisert");
    assert.equal(queue[0].godkjent,true);
    assert.equal(queue[0].publisert,true);
    assert.equal(queue[0].publisert_url,filename);
    assert.equal(queue[0].publisert_dato,publicationDate);
    assert.equal(queue[1].status,"utkast");
    assert.equal(queue[1].publisert,false);
    const feed=f.json(feedFile);
    assert.equal(feed.length,1);
    assert.equal(feed[0].url,filename);
    assert.equal(feed[0].image,imageFile);
    assert.equal(feed[0].geografi,"innenriks");
  } finally { f.cleanup(); }
});

for(const link of [
  "annen-sak.html",
  "../2026-10-28/cyberrisiko.html",
  "/utkast/2026-10-30/annen-sak.html",
  "https://example.org/utkast/2026-10-30/annen-sak.html"
]){
  test("simulert publisering avvises ved utkastlenke: "+link,()=>{
    const f=fixture({extraHtml:'<a href="'+link+'">Utkast</a>'});
    try {
      const before=f.read(metadataFile);
      const result=f.run(true);
      assert.notEqual(result.status,0);
      assert.match(result.stderr,/lenker til upubliserte artikler/);
      assert.equal(f.exists(filename),false);
      assert.equal(f.exists(imageFile),false);
      assert.equal(f.read(metadataFile),before);
      assert.deepEqual(f.json(feedFile),[]);
    } finally { f.cleanup(); }
  });
}

test("godkjent nyhet uten Innenriks/Utenriks blir ikke publisert",()=>{
  const f=fixture({geografi:null});
  try {
    const result=f.run(true);
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/geografi: innenriks eller utenriks/);
    assert.deepEqual(f.json(feedFile),[]);
    assert.equal(f.exists(filename),false);
    assert.equal(f.json(metadataFile).artikler[0].publisert,false);
  } finally { f.cleanup(); }
});

test("simulert publisering avviser ukontrollert utkast",()=>{
  const f=fixture({approved:false});
  try {
    const result=f.run(true);
    assert.notEqual(result.status,0);
    assert.match(result.stderr,/individuell kildekontroll/);
    assert.equal(f.exists(filename),false);
    assert.deepEqual(f.json(feedFile),[]);
  } finally { f.cleanup(); }
});

test("WebP og mellombilder kopieres byteidentisk til riktig featurestrøm",()=>{
 const f=fixture({webp:true,secondary:true,kategori:"Feature · Vitenskap"});
 try{
  const before=f.read(metadataFile);
  assert.equal(f.run(false).status,0);
  assert.equal(f.read(metadataFile),before);
  assert.equal(f.exists(filename),false);
  const result=f.run(true);
  assert.equal(result.status,0,result.stderr);
  const main="Bilder/Artikler/"+publicationDate+"-faktatest.webp";
  const second="Bilder/Artikler/"+publicationDate+"-faktatest-illustrasjon-1.webp";
  assert.deepEqual(fs.readFileSync(path.join(f.folder,main)),fs.readFileSync(path.join(f.folder,"utkast/2026-10-30/bilder/faktatest.webp")));
  assert.deepEqual(fs.readFileSync(path.join(f.folder,second)),fs.readFileSync(path.join(f.folder,"utkast/2026-10-30/bilder/sekundar.webp")));
  assert.ok(f.read(filename).includes('src="../'+main+'"'));
  assert.ok(f.read(filename).includes('src="../'+second+'"'));
  assert.deepEqual(f.json(feedFile),[]);
  assert.equal(f.json("Nyhetshjul2.json")[0].image,main);
  assert.equal(f.json("Nyhetshjul2.json")[0].geografi,"innenriks");
 }finally{f.cleanup();}
});
for(const options of [{webp:true,invalid:true},{webp:true,secondary:true,missing:true}]){
 test("Ugyldig eller manglende illustrasjon stanser publisering uten filendringer: "+JSON.stringify(options),()=>{
  const f=fixture(options);
  try{
   const before=f.read(metadataFile);
   assert.notEqual(f.run(true).status,0);
   assert.equal(f.read(metadataFile),before);
   assert.equal(f.exists(filename),false);
   assert.deepEqual(f.json(feedFile),[]);
  }finally{f.cleanup();}
 });
}

test("Intern returlenke til dybdesakenes oversikt fjernes, ikke publiseres",()=>{
 const f=fixture({extraHtml:'<p><a href="index.html">Tilbake til de fem dybdesakene</a></p>'});
 try{
  const result=f.run(true);
  assert.equal(result.status,0,result.stderr);
  assert.doesNotMatch(f.read(filename),/Tilbake til de fem dybdesakene/);
  assert.doesNotMatch(f.read(filename),/href="index\.html"/);
  assert.doesNotMatch(f.read(sourceFile),/Tilbake til de fem dybdesakene/);
  assert.ok(f.read(sourceFile).includes('href="../../'+filename+'"'));
  assert.match(f.read(sourceFile),/content="noindex, nofollow"/);
 }finally{f.cleanup();}
});
test("Andre lenker til intern oversikt skal fortsatt stoppes",()=>{
 const f=fixture({extraHtml:'<a href="index.html">Se upubliserte saker</a>'});
 try{
  const before=f.read(metadataFile);
  const result=f.run(true);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/lenker til upubliserte artikler/);
  assert.equal(f.read(metadataFile),before);
  assert.equal(f.exists(filename),false);
 }finally{f.cleanup();}
});

 test("Manglende felles meny stopper publisering uten filendringer",()=>{
 const f=fixture();
 try{
  f.write("header.html","<nav></nav>");
  const before=f.read(metadataFile),draft=f.read(sourceFile);
  const result=f.run(true);
  assert.notEqual(result.status,0);
  assert.match(result.stderr,/Felles hovedmeny mangler/);
  assert.equal(f.read(metadataFile),before);
  assert.equal(f.read(sourceFile),draft);
  assert.equal(f.exists(filename),false);
  assert.deepEqual(f.json(feedFile),[]);
 }finally{f.cleanup();}
});


test("Språkartikkel: publiser nyere artikkelmal med riktig kulturstrøm, meny og footer",()=>{
 const f=fixture({webp:true,secondary:true,kategori:"Kultur · Språk · Begrepskritikk"});
 try{
  f.write(sourceFile,[
   '<!doctype html><html lang="nb"><head>',
   '<meta name="robots" content="noindex, nofollow">',
   '<meta name="description" content="En språkartikkel">',
   '<link rel="icon" href="../../favicon.PNG"><link rel="stylesheet" href="../../styles.css"><link rel="stylesheet" href="../../artikkel.css?v=20261111b">',
   '</head><body><header class="av-artikkel-topp"><a href="../../index.html">PARADISAVISA</a></header>',
   '<main><article class="av-artikkel"><p class="av-kategori">REDAKSJONELT UTKAST · KULTUR / SPRÅK / BEGREPSKRITIKK</p>',
   '<h1>Språkprøve</h1><p class="av-byline">Paradisavisa · Begrepskritikk · Ikke publisert</p>',
   '<figure><img src="bilder/faktatest.webp" alt="Symbolsk hovedbilde"><figcaption>Symbolsk illustrasjon</figcaption></figure>',
   '<figure><img src="bilder/sekundar.webp" alt="Annen scene"><figcaption>Supplerende illustrasjon</figcaption></figure>',
   '<section id="statistikk-fakta"><p>12 deltakere i undersøkelsen. <a href="https://example.org/rapport">Rapport</a></p></section>',
   '<section><h2>Kilder og dokumentasjon</h2><a href="https://example.org/rapport">Kilde</a></section></article></main>',
   '<footer class="av-artikkel-footer"><a href="../../sprak.html">Til språkseksjonen</a> · <a href="../index.html">Til artikkelkøen</a></footer>',
   '</body></html>'
  ].join("\n"));
  const before=f.read(metadataFile),draft=f.read(sourceFile);
  const preview=f.run(false);
  assert.equal(preview.status,0,preview.stderr);
  assert.equal(f.read(metadataFile),before);
  assert.equal(f.read(sourceFile),draft);
  assert.equal(f.exists(filename),false);
  const result=f.run(true);
  assert.equal(result.status,0,result.stderr);
  const html=f.read(filename);
  assert.doesNotMatch(html,/REDAKSJONELT UTKAST|Ikke publisert|Til artikkelkøen|av-artikkel-topp/);
  assert.match(html,/class="av-kategori">KULTUR \/ SPRÅK/);
  assert.match(html,/<time datetime="2026-11-03">Publisert/);
  for(const link of ["../favicon.PNG","../styles.css","../artikkel.css?v=20261111b","../sprak.html"])
   assert.ok(html.includes('href="'+link+'"'),link);
  assert.equal((html.match(/class="avisa-article-fallback"/g)||[]).length,1);
  assert.ok(html.includes("Symbolsk illustrasjon"));
  assert.ok(html.includes("https://example.org/rapport"));
  assert.ok(html.includes("faktatest-illustrasjon-1.webp"));
  assert.equal(f.json("Kulturhjul.json")[0].url,filename);
  assert.equal(f.json("Kulturhjul.json")[0].seksjon,"sprak");
  assert.deepEqual(f.json(feedFile),[]);
  assert.match(f.read(sourceFile),/noindex, nofollow/);
  assert.ok(f.read(sourceFile).includes('href="../../'+filename+'"'));
  assert.doesNotMatch(f.read(sourceFile),/Til artikkelkøen/);
 }finally{f.cleanup();}
});

test("Kultur uten språkmerking får ikke språkseksjon",()=>{
 const f=fixture({kategori:"Kultur · Film"});
 try{
  const result=f.run(true);
  assert.equal(result.status,0,result.stderr);
  assert.equal(f.json("Kulturhjul.json")[0].seksjon,undefined);
 }finally{f.cleanup();}
});

for(const [label,options,error] of [
 ["ett bilde",{oneImage:true},/minst to selvstendige bilder/],
 ["identiske bildefiler",{webp:true,duplicate:true},/identisk filinnhold/],
 ["manglende arbeidskort",{noQuality:true},/Mangler kvalitetskontroll/],
 ["manglende statistikkvurdering",{noStatistics:true},/statistikkvurdering/],
 ["ingen synlige tall",{noNumbers:true},/synlige tall/],
 ["kilde uten kobling",{wrongSource:true},/registrerte direkte kilder/],
 ["ingen dokumentert leting",{noData:true,noSearch:true},/dokumentert søk/]
])test("Kvalitetsport avviser "+label+" uten filendring",()=>{
 const f=fixture(options);
 try{
  const before=f.read(metadataFile);
  for(const publish of [false,true]){
   const result=f.run(publish);
   assert.notEqual(result.status,0);
   assert.match(result.stderr,error);
   assert.equal(f.read(metadataFile),before);
   assert.equal(f.exists(filename),false);
   assert.deepEqual(f.json(feedFile),[]);
  }
 }finally{f.cleanup()}
});
test("Dokumentert fravær av statistikk tillates uten oppdiktede tall",()=>{
 const f=fixture({noData:true});
 try{const r=f.run(true);assert.equal(r.status,0,r.stderr);assert.ok(f.exists(filename))}finally{f.cleanup()}
});
test("Offentlig artikkel kontrolleres med originale bilders filidentitet",()=>{
 const f=fixture({webp:true});
 try{
  const r=f.run(true);assert.equal(r.status,0,r.stderr);
  const {kontrollerArtikkelkvalitet}=require("./artikkelkvalitet.cjs");
  const a=f.json(metadataFile).artikler[0];
  assert.deepEqual(kontrollerArtikkelkvalitet(a,f.read(filename),f.folder,true),[]);
  f.write("Bilder/Artikler/"+publicationDate+"-faktatest-illustrasjon-1.webp","falskt bilde");
  assert.match(kontrollerArtikkelkvalitet(a,f.read(filename),f.folder,true).join("; "),/Bilde må vises/);
 }finally{f.cleanup()}
});
test("Historisk unntak gjelder bare dokumentert identitet, nye strømoppføringer krever registrert publisering",()=>{
 const {erHistorisk,kontrollerNyStrompost}=require("./artikkelkvalitet.cjs");
 const old={id:"old",status:"publisert",publisert_url:"artikler/old.html",publisert_dato:"2026-12-01"};
 const legacy={publiserte:[{id:old.id,url:old.publisert_url,dato:old.publisert_dato}],stromurl:[old.publisert_url]};
 assert.equal(erHistorisk(legacy,old),true);
 assert.equal(erHistorisk(legacy,{...old,id:"new"}),false);
 assert.equal(erHistorisk(legacy,{...old,status:"godkjent"}),false);
 assert.deepEqual(kontrollerNyStrompost(legacy,[],{url:old.publisert_url}),[]);
 assert.equal(kontrollerNyStrompost(legacy,[],{url:"artikler/new.html"}).length,1);
 const fresh={...old,id:"new",publisert_url:"artikler/new.html",publisert:true,godkjent:true,faktasjekk:"godkjent",kvalitetskontroll:{versjon:1}};
 assert.deepEqual(kontrollerNyStrompost(legacy,[fresh],{url:fresh.publisert_url}),[]);
 assert.equal(kontrollerNyStrompost(legacy,[{...fresh,godkjent:false}],{url:fresh.publisert_url}).length,1);
});

 test("Psyko-kommentar går til egen strøm, ikke kommentarhjulet",()=>{
 const f=fixture({kategori:"Psyko · Kommentar"});
 try{
  const result=f.run(true);
  assert.equal(result.status,0,result.stderr);
  assert.equal(f.json("Psykohjul.json")[0].url,filename);
  assert.deepEqual(f.json(feedFile),[]);
 }finally{f.cleanup();}
});

test("Separat offentlig register: Psyko krever godkjenning, to bilder, riktig kategori og egen strøm",()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),"paradisavisa-psyko-register-"));
 const crypto=require("node:crypto");
 const write=(p,value)=>{const dst=path.join(folder,p);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,value)};
 const read=p=>fs.readFileSync(path.join(folder,p),"utf8");
 const json=p=>JSON.parse(read(p));
 const run=(apply=false)=>spawnSync(process.execPath,[path.join(folder,"scripts/registrer-publisert.cjs"),path.join(folder,"post.json"),...(apply?["--publiser"]:[])],{encoding:"utf8",cwd:folder});
 try {
  for(const name of ["registrer-publisert.cjs","publiseringsregister.cjs","artikkelkvalitet.cjs","redaksjonelle-sperrer.cjs"])
   write("scripts/"+name,fs.readFileSync(path.join(root,"scripts",name),"utf8"));
  const date="2026-12-31",url="artikler/qa-psyko.html",image="Bilder/Artikler/qa-psyko-1.svg",second="Bilder/Artikler/qa-psyko-2.svg",base="https://paradispartiet.github.io/Paradisavisa/";
  const title="Syntetisk Psyko-test",intro="Syntetisk test av publiseringsregisteret.";
  const svg1='<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>';
  const svg2='<svg xmlns="http://www.w3.org/2000/svg"><circle r="5"/></svg>';
  write(image,svg1);write(second,svg2);
  const hash=value=>crypto.createHash("sha256").update(value).digest("hex");
  const source="https://example.org/rapport";
  write(url,'<!doctype html><html><head><meta name="robots" content="index, follow"><meta property="article:published_time" content="'+date+'"><link rel="canonical" href="'+base+url+'"><meta property="og:image" content="'+base+image+'"><meta name="twitter:image" content="'+base+image+'"></head><body><p>Objektivt sett, fra vår synsvinkel.</p><main><article><h1>'+title+'</h1><time datetime="'+date+'">'+date+'</time><figure><img src="../'+image+'" alt="Første testmotiv"><figcaption>Første testbildetekst.</figcaption></figure><section id="omfang"><p>12 simulerte deltakere i en fiktiv test. <a href="'+source+'">Syntetisk kilde</a>.</p></section><figure><img src="../'+second+'" alt="Andre testmotiv"><figcaption>Andre testbildetekst.</figcaption></figure><h2>Kilder og dokumentasjon</h2></article></main></body></html>');
  const a={id:"qa-psyko",tittel:title,kategori:"Psyko · Kommentar",geografi:"innenriks",status:"publisert",faktasjekk:"godkjent",godkjent:true,publisert:true,publisert_url:url,artikkel:url,bilde:image,publisert_dato:date,strom:"Psykohjul.json",ingress:intro,kvalitetskontroll:{versjon:1,bilder:[
   {src:image,rolle:"hovedbilde",type:"illustrasjon",funksjon:"Første motiv i testmaterialet",opphav:"Syntetisk test",sha256:hash(svg1)},
   {src:second,rolle:"mellombilde",type:"illustrasjon",funksjon:"Andre uavhengige testmotiv",opphav:"Syntetisk test",sha256:hash(svg2)}
  ],statistikk:{status:"dokumentert",anker:"omfang",begrunnelse:"Syntetiske tall i isolert regresjonstest.",kilder:[source]}}};
  write("redaksjon/publisert.json",'{"versjon":1,"artikler":[]}');
  write("redaksjon/artikkelstandard-historikk.json",'{"stromurl":[]}');
  write("Psykohjul.json","[]");write("Nyhetshjul.json","[]");
  const original=read("redaksjon/publisert.json");
  for(const invalid of [{...a,godkjent:false},{...a,kategori:"Nyhet"},{...a,strom:"Nyhetshjul.json"},{...a,kvalitetskontroll:{...a.kvalitetskontroll,bilder:a.kvalitetskontroll.bilder.slice(0,1)}}]){
   write("post.json",JSON.stringify(invalid));assert.notEqual(run(true).status,0);assert.equal(read("redaksjon/publisert.json"),original);assert.deepEqual(json("Psykohjul.json"),[]);assert.deepEqual(json("Nyhetshjul.json"),[]);
  }
  write("post.json",JSON.stringify(a));const preview=run();assert.equal(preview.status,0,preview.stderr);assert.equal(read("redaksjon/publisert.json"),original);assert.deepEqual(json("Psykohjul.json"),[]);
  const actual=run(true);assert.equal(actual.status,0,actual.stderr);
  assert.equal(json("Psykohjul.json")[0].url,url);assert.equal(json("Psykohjul.json")[0].geografi,undefined);
  assert.equal(json("redaksjon/publisert.json").artikler[0].strom,"Psykohjul.json");assert.deepEqual(json("Nyhetshjul.json"),[]);
  assert.notEqual(run(true).status,0);assert.equal(json("Psykohjul.json").length,1);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
});

test("Flytting fra Forskning til Psyko krever godkjenning og bevarer URL, dato og forskningsidentitet",()=>{
 const folder=fs.mkdtempSync(path.join(os.tmpdir(),"paradisavisa-psyko-register-"));
 const crypto=require("node:crypto");
 const write=(p,value)=>{const dst=path.join(folder,p);fs.mkdirSync(path.dirname(dst),{recursive:true});fs.writeFileSync(dst,value)};
 const read=p=>fs.readFileSync(path.join(folder,p),"utf8");
 const json=p=>JSON.parse(read(p));
 const run=(apply=false)=>spawnSync(process.execPath,[path.join(folder,"scripts/flytt-forskning-til-psyko.cjs"),path.join(folder,"post.json"),...(apply?["--oppdater"]:[])],{encoding:"utf8",cwd:folder});
 try {
  for(const name of ["flytt-forskning-til-psyko.cjs","publiseringsregister.cjs","artikkelkvalitet.cjs","redaksjonelle-sperrer.cjs"])
   write("scripts/"+name,fs.readFileSync(path.join(root,"scripts",name),"utf8"));
  const date="2026-12-31",url="artikler/qa-psyko.html",image="Bilder/Artikler/qa-psyko-1.svg",second="Bilder/Artikler/qa-psyko-2.svg",base="https://paradispartiet.github.io/Paradisavisa/";
  const title="Syntetisk Psyko-test",intro="Syntetisk test av publiseringsregisteret.";
  const svg1='<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>';
  const svg2='<svg xmlns="http://www.w3.org/2000/svg"><circle r="5"/></svg>';
  write(image,svg1);write(second,svg2);
  const hash=value=>crypto.createHash("sha256").update(value).digest("hex");
  const source="https://example.org/rapport";
  write(url,'<!doctype html><html><head><meta name="robots" content="index, follow"><meta property="article:published_time" content="'+date+'"><link rel="canonical" href="'+base+url+'"><meta property="og:image" content="'+base+image+'"><meta name="twitter:image" content="'+base+image+'"></head><body><p>Objektivt sett, fra vår synsvinkel.</p><main><article><p class="av-kategori">Psyko · Kommentar</p><h1>'+title+'</h1><time datetime="'+date+'">'+date+'</time><figure><img src="../'+image+'" alt="Første testmotiv"><figcaption>Første testbildetekst.</figcaption></figure><section id="omfang"><p>12 simulerte deltakere i en fiktiv test. <a href="'+source+'">Syntetisk kilde</a>.</p></section><figure><img src="../'+second+'" alt="Andre testmotiv"><figcaption>Andre testbildetekst.</figcaption></figure><h2>Kilder og dokumentasjon</h2></article></main></body></html>');
  const a={id:"qa-psyko",tittel:title,kategori:"Psyko · Kommentar",geografi:"innenriks",status:"publisert",faktasjekk:"godkjent",godkjent:true,publisert:true,publisert_url:url,artikkel:url,bilde:image,publisert_dato:date,strom:"Psykohjul.json",ingress:intro,kvalitetskontroll:{versjon:1,bilder:[
   {src:image,rolle:"hovedbilde",type:"illustrasjon",funksjon:"Første motiv i testmaterialet",opphav:"Syntetisk test",sha256:hash(svg1)},
   {src:second,rolle:"mellombilde",type:"illustrasjon",funksjon:"Andre uavhengige testmotiv",opphav:"Syntetisk test",sha256:hash(svg2)}
  ],statistikk:{status:"dokumentert",anker:"omfang",begrunnelse:"Syntetiske tall i isolert regresjonstest.",kilder:[source]}}};
  write("redaksjon/publisert.json",'{"versjon":1,"artikler":[]}');
  write("redaksjon/artikkelstandard-historikk.json",'{"stromurl":[]}');
  write("Psykohjul.json","[]");write("Nyhetshjul.json","[]");

  for(const name of ["Nyhetshjul2.json","Kulturhjul.json","Sportshjul.json","kommentarer.json"])write(name,"[]");
  const old={title,excerpt:intro,image,url,date,forskningstype:"essay",forskningsid:"qa-001"};
  const other={title:"Annen offentlig sak",url:"artikler/annen.html"};
  write("Forskningshjul.json",JSON.stringify([old,other]));
  const originals=Object.fromEntries(["redaksjon/publisert.json","Forskningshjul.json","Psykohjul.json"].map(name=>[name,read(name)]));
  const unchanged=()=>{for(const [name,contents] of Object.entries(originals))assert.equal(read(name),contents)};
  for(const invalid of [{...a,godkjent:false},{...a,publisert_dato:"2026-12-30"},{...a,tittel:"Ny tittel"},{...a,kategori:"Forskning · Essay"},{...a,kvalitetskontroll:{...a.kvalitetskontroll,bilder:a.kvalitetskontroll.bilder.slice(0,1)}}]){
   write("post.json",JSON.stringify(invalid));assert.notEqual(run(true).status,0);unchanged();
  }
  write("post.json",JSON.stringify(a));
  write("Nyhetshjul.json",JSON.stringify([old]));
  assert.notEqual(run(true).status,0);unchanged();
  write("Nyhetshjul.json","[]");
  const before=read(url);write(url,before.replace('Psyko · Kommentar','Forskning · Essay'));
  assert.notEqual(run(true).status,0);unchanged();
  write(url,before);
  const preview=run();assert.equal(preview.status,0,preview.stderr);unchanged();
  const actual=run(true);assert.equal(actual.status,0,actual.stderr);
  assert.deepEqual(json("Forskningshjul.json"),[other]);
  assert.deepEqual(json("Psykohjul.json"),[old]);
  assert.deepEqual(json("redaksjon/publisert.json").artikler,[a]);
  assert.equal(read(url),before);
  assert.notEqual(run(true).status,0);
 }finally{fs.rmSync(folder,{recursive:true,force:true});}
});
