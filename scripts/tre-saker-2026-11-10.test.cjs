"use strict";
// Paradisavisa: teknisk integritet for fire ulike redaksjonsbilder.
// Bildekritikk og lisensvurdering krever fortsatt redaksjonell kontroll.
const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const cards=JSON.parse(read("Nyhetshjul.json"));
const cultureCards=JSON.parse(read("Kulturhjul.json"));
const cardsFor=item=>item.feed==="kultur"?cultureCards:cards;
const base="https://paradispartiet.github.io/Paradisavisa/";
const items=[
{article:"artikler/2026-11-10-massie-hegseth-riksrettsforslag.html",image:"Bilder/Artikler/2026-11-11-hegseth-massie-maktkonflikt.webp",sha:"51bad4a93b0eb71942a2c25fc356be1e5e25b172",sources:6,width:1280,height:720,modified:true},
{article:"artikler/2026-11-10-hvem-skal-fa-norges-strom.html",image:"Bilder/Artikler/2026-11-10-datasentre-kraftnett.webp",frontImage:"Bilder/Artikler/2026-12-08-stromkapasitet-forside.webp",frontSha:"4b978434943c75f2075af6d3372f2f5ea7113981",frontWidth:1672,frontHeight:941,sha:"b4a8b953d659da15043445a2b1cc5ca3beb9cd4f",sources:9},
{article:"artikler/2026-11-10-nationaltheatret-gamle-munch-toyen.html",image:"Bilder/Artikler/2026-11-11-gamle-munch-arkivfoto.webp",sha:"3106e3e9fe493691d859cd810a4edca8cf9639dd",sources:11,photo:true,modified:true,modifiedDate:"2026-11-12",feed:"kultur"},
{article:"artikler/2026-11-05-usa-valget-topartisystem-og-medier.html",image:"Bilder/Artikler/2026-11-05-usa-ludo-politisk-satire.jpg",sha:"df217d18d67963da2fdf9c6f07bdb02f09f12de2",mime:"image/jpeg"}
];
test("fire redaksjonsbilder er ulike og tilknyttede nyhets- og kulturkort har riktige lenker",()=>{
 const urls=[...cards,...cultureCards].map(c=>c.url);
 assert.equal(new Set(urls).size,urls.length);
 assert.equal(new Set(items.map(i=>i.image)).size,4);
 for(const item of items){
  const found=cardsFor(item).filter(c=>c.url===item.article);
  assert.equal(found.length,1);
  assert.equal(found[0].image,item.frontImage||item.image);
  if(item.frontImage){
   assert.notEqual(item.frontImage,item.image);
   const bytes=fs.readFileSync(path.join(root,item.frontImage));
   assert.equal(bytes.toString("ascii",0,4),"RIFF");
   assert.equal(bytes.toString("ascii",8,12),"WEBP");
   if(item.frontSha){
    const sha=crypto.createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
    assert.equal(sha,item.frontSha,"front image changed after editorial review");
    const chunk=bytes.toString("ascii",12,16);
    if(chunk==="VP8 "){
     assert.equal(bytes.readUInt16LE(26)&0x3fff,item.frontWidth);
     assert.equal(bytes.readUInt16LE(28)&0x3fff,item.frontHeight);
    }else if(chunk==="VP8X"){
     assert.equal(bytes.readUIntLE(24,3)+1,item.frontWidth);
     assert.equal(bytes.readUIntLE(27,3)+1,item.frontHeight);
    }else assert.fail("unexpected front WebP chunk "+chunk);
   }
  }
 }
});
for(const item of items){
 test("artikkel og bildemetadata: "+item.article,()=>{
  const html=read(item.article);
  const card=cardsFor(item).find(c=>c.url===item.article);
  const full=base+item.image;
  assert.ok(html.includes('src="../'+item.image+'"'));
  assert.ok(html.includes('property="og:image" content="'+full+'"'));
  assert.ok(html.includes('name="twitter:image" content="'+full+'"'));
  if(item.mime)assert.ok(html.includes('property="og:image:type" content="'+item.mime+'"'));
  assert.ok(html.includes('property="og:image:alt"'));
  assert.ok(html.includes('rel="canonical" href="'+base+item.article+'"'));
  assert.ok(html.includes('article:published_time" content="'+card.date+'"'));
  if(item.modified)assert.ok(html.includes('article:modified_time" content="'+(item.modifiedDate||"2026-11-11")+'"'));
  assert.equal((html.match(/<h1\b/g)||[]).length,1);
  assert.match(html,/<figcaption class="story-caption">[\s\S]*?<\/figcaption>/);
  assert.ok(!html.includes("Vurderingsbilde – ikke endelig godkjent"));
  assert.ok(!html.includes('name="robots" content="noindex'));
  if(item.photo){
   assert.match(html,/J\. P\. Fagerback/);
   assert.match(html,/fotografert i 2005/);
   assert.match(html,/Det faktiske Gamle Munch på Tøyen/);
   const license=read("Bilder/Artikler/2026-11-11-gamle-munch-arkivfoto-LISENS.md");
   assert.match(license,/BSD-3-Clause/);
   assert.match(license,/c01b527e1ec263ef76b7e36b371f7c4f5af3906f/);
  }
  if(item.svg){
   const svg=read(item.svg).trim();
   assert.ok(svg.startsWith("<svg")&&svg.endsWith("</svg>"));
   assert.match(svg,/<title/);
   assert.match(svg,/<desc/);
   assert.doesNotMatch(svg,/<image\b[^>]*href/i);
  }
  if(item.sources){
   const anchors=new Set([...html.matchAll(/id="k(\d+)"/g)].map(m=>m[1]));
   const citations=new Set([...html.matchAll(/href="#k(\d+)"/g)].map(m=>m[1]));
   assert.ok(anchors.size>=item.sources);
   for(const n of citations)assert.ok(anchors.has(n));
  }
 });
 test("Bildefil, dimensjoner og kontrollert Git-blob: "+item.image,()=>{
  const bytes=fs.readFileSync(path.join(root,item.image));
  assert.ok(bytes.length>20000&&bytes.length<900000);
  if(item.mime==="image/jpeg"){
   assert.equal(bytes[0],0xff);assert.equal(bytes[1],0xd8);
   assert.equal(bytes[bytes.length-2],0xff);assert.equal(bytes[bytes.length-1],0xd9);
   return;
  }
  assert.equal(bytes.toString("ascii",0,4),"RIFF");
  assert.equal(bytes.toString("ascii",8,12),"WEBP");
  const sha=crypto.createHash("sha1").update(Buffer.from("blob "+bytes.length+"\0")).update(bytes).digest("hex");
  assert.equal(sha,item.sha,"image changed after editorial review");
  const chunk=bytes.toString("ascii",12,16);
  if(chunk==="VP8 "){
   assert.equal(bytes.readUInt16LE(26)&0x3fff,item.width||1600);
   assert.equal(bytes.readUInt16LE(28)&0x3fff,item.height||900);
  }else if(chunk==="VP8X"){
   assert.equal(bytes.readUIntLE(24,3)+1,item.width||1600);
   assert.equal(bytes.readUIntLE(27,3)+1,item.height||900);
  }else assert.fail("unexpected WebP chunk "+chunk);
 });
}
test("kildebelagte resultater og lovforslag beholdes uforandret",()=>{
 const hegs=read(items[0].article),data=read(items[1].article);
 assert.match(hegs,/211(?:–|-)204|211 mot 204/i);
 assert.match(hegs,/H\. Res\. 1655/);
 assert.match(hegs,/Roll Call 317/);
 assert.match(hegs,/slapp Hegseth en direkte avstemning om anklagene/i);
 assert.match(hegs,/ikke at han er frikjent/i);
 assert.equal((hegs.match(/211 mot 204/g)||[]).length,1,"stemmetallet skal bare opptre én gang i artikkelen");
 const hegsCard=cards.find(c=>c.url===items[0].article);
 assert.doesNotMatch(hegsCard.title+" "+hegsCard.excerpt,/211(?:–|-)204|211 mot 204/i);
 assert.doesNotMatch(hegs.match(/<h1 class="story-title">[\s\S]*?<\/h1>/)?.[0]||"",/211/i);
 assert.doesNotMatch(hegs.match(/<p class="story-ingress">[\s\S]*?<\/p>/)?.[0]||"",/211/i);
 assert.match(data,/forslaget er ikke vedtatt|ikke vedtatte regler/i);
 assert.match(data,/over 1 MW|over én megawatt/i);
});
