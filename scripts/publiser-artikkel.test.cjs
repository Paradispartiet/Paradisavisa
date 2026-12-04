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
  const another={...article,id:"annen-sak",tittel:"En annen sak i redaksjonell kø",status:"utkast",faktasjekk:"kreves",godkjent:false,artikkel:"utkast/2026-10-30/annen-sak.html",bilde:"utkast/2026-10-30/bilder/annen-sak.svg"};
  write("scripts/publiser-artikkel.cjs",fs.readFileSync(path.join(root,"scripts/publiser-artikkel.cjs"),"utf8"));
  write("scripts/redaksjonelle-sperrer.cjs",fs.readFileSync(path.join(root,"scripts/redaksjonelle-sperrer.cjs"),"utf8"));
  for(const name of ["header.html","artikkel-header.css","artikkel-header.js"])
    write(name,fs.readFileSync(path.join(root,name),"utf8"));
  write(metadataFile,JSON.stringify({arbeidsflyt:"fortlopende",artikler:[article,another]},null,2));
  write(feedFile,"[]");
  write("Nyhetshjul2.json","[]");
  write("Kulturhjul.json","[]");
  const webp=Buffer.from("UklGRhoAAABXRUJQVlA4TA4AAAAvAUAAAAcQEf0PRET/Aw==","base64");
  if(options.webp)write(article.bilde,options.invalid?Buffer.from("invalid"):webp);
  else write(article.bilde,'<svg xmlns="http://www.w3.org/2000/svg"></svg>');
  if(options.secondary&&!options.missing)write("utkast/2026-10-30/bilder/sekundar.webp",webp);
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
    '<h1>Fiktiv sak</h1><img src="bilder/faktatest.'+(options.webp?"webp":"svg")+'">',
    options.secondary?'<img src="bilder/sekundar.webp">':"",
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
   '<figure><img src="bilder/faktatest.webp"><figcaption>Symbolsk illustrasjon</figcaption></figure>',
   '<figure><img src="bilder/sekundar.webp"></figure>',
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
