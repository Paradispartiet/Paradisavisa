"use strict";
// Strukturell publiseringsport. Ingen automatisert sannhets- eller motivvurdering.
const fs=require("node:fs"), path=require("node:path"), crypto=require("node:crypto");
const strip=html=>html.replace(/<!--[\s\S]*?-->/g,"").replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,"");
const attr=(tag,key)=>new RegExp("(?:^|\\s)"+key+"\\s*=\\s*([\"'])(.*?)\\1","i").exec(tag)?.[2];
const plain=s=>String(s||"").replace(/<[^>]+>/g," ").replace(/&nbsp;|&#160;/gi," ").replace(/\s+/g," ").trim();
const meaningful=(s,n=12)=>typeof s==="string"&&s.trim().length>=n;
const hrefs=s=>[...s.matchAll(/<a\b[^>]*>/gi)].map(m=>attr(m[0],"href")).filter(Boolean).map(s=>s.replaceAll("&amp;","&"));
function directUrl(s){
 try{const u=new URL(s);return u.protocol==="https:"&&!!u.hostname&&(u.pathname!=="/"||!!u.search)&&!u.username&&!u.password}catch{return false}
}
const validSrc=s=>typeof s==="string"&&/^bilder\/[a-z0-9-]+\.(svg|webp|jpe?g|png)$/.test(s);
function body(html){const clean=strip(html);return clean.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]??clean.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]??""}
function sectionById(html,id){
 if(typeof id!=="string"||!/^[a-zA-Z0-9_-]+$/.test(id))return "";
 const tags=[...html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)].filter(m=>attr(m[0],"id")===id);
 if(tags.length!==1)return "";
 const m=tags[0],name=m[1];
 if(!/^(section|div|aside|p|table|details|li|figure)$/i.test(name)||/\shidden(?:\s|=|>)/i.test(m[0]))return "";
 const start=m.index+ m[0].length, rest=html.slice(start); let depth=1;
 for(const t of rest.matchAll(new RegExp("<(/?)"+name+"\\b[^>]*>","gi"))){
  depth+=t[1]?-1:1;
  if(!depth)return rest.slice(0,t.index);
 }
 return "";
}
function sourceLinks(html,block){
 const links=hrefs(block), all=new Set(links.filter(directUrl));
 for(const l of links.filter(x=>x.startsWith("#"))){
  for(const url of hrefs(sectionById(html,l.slice(1))))if(directUrl(url))all.add(url);
 }
 return all;
}
function figures(html){
 const result=[];
 for(const m of html.matchAll(/<figure\b([^>]*)>([\s\S]*?)<\/figure>/gi)){
  if(/(?:^|\s)hidden(?:\s|=|$)/i.test(m[1]))continue;
  const imgs=[...m[2].matchAll(/<img\b[^>]*>/gi)];
  const caption=plain(m[2].match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i)?.[1]);
  if(imgs.length===1)result.push({src:attr(imgs[0][0],"src"),alt:plain(attr(imgs[0][0],"alt")),caption});
 }
 return result;
}
function imageHash(root,relative){
 try{
  const base=fs.realpathSync(root), filename=fs.realpathSync(path.resolve(root,relative));
  if(!filename.startsWith(base+path.sep)||!fs.statSync(filename).isFile())return null;
  const bytes=fs.readFileSync(filename), ext=path.extname(relative);
  const valid=ext===".svg"?/^<svg\b[\s\S]*<\/svg>\s*$/.test(bytes.toString("utf8").trim()):
   ext===".webp"?bytes.length>=20&&bytes.toString("ascii",0,4)==="RIFF"&&bytes.toString("ascii",8,12)==="WEBP"&&bytes.readUInt32LE(4)+8===bytes.length&&["VP8 ","VP8L","VP8X"].includes(bytes.toString("ascii",12,16)):
   ext===".png"?bytes.length>24&&bytes.subarray(0,8).equals(Buffer.from("89504e470d0a1a0a","hex")):
   /\.jpe?g$/.test(ext)&&bytes.length>4&&bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217;
  return valid?crypto.createHash("sha256").update(bytes).digest("hex"):null;
 }catch{return null}
}
function kontrollerArtikkelkvalitet(article,html,root,publicMode=false,publicRegistry=false){
 const errors=[], fail=m=>errors.push(m), q=article.kvalitetskontroll, content=body(html);
 if(!content)fail("Mangler artikkelinnhold (article/main)");
 if(!q||q.versjon!==1)return [...errors,"Mangler kvalitetskontroll versjon 1"];
 if(!Array.isArray(q.bilder)||q.bilder.length<2)fail("Krever minst to selvstendige bilder");
 const images=Array.isArray(q.bilder)?q.bilder:[], actual=figures(content);
 if(typeof article.artikkel!=="string"||typeof article.bilde!=="string")return [...errors,"Ugyldige artikkel- eller bildebaner"];
 const dir=path.posix.dirname(article.artikkel), main=path.posix.basename(article.bilde);
 const seen=new Set(), hashes=new Set(), descriptions=new Set(), captions=new Set(), functions=new Set();
 if(images.filter(x=>x?.rolle==="hovedbilde").length!==1||!images.some(x=>x?.rolle==="mellombilde"))fail("Krever ett hovedbilde og minst ett mellombilde");
 for(const item of images){
  if(!item||!(publicRegistry ? typeof item.src==="string"&&/^Bilder\/Artikler\/[a-z0-9-]+\.(svg|webp|jpe?g|png)$/.test(item.src) : validSrc(item.src))||!["hovedbilde","mellombilde"].includes(item.rolle)||!["foto","illustrasjon"].includes(item.type)||!meaningful(item.funksjon)||!meaningful(item.opphav,3)){fail("Ufullstendig bildeplan");continue}
  if(item.rolle==="hovedbilde"&&item.src!==(publicRegistry?article.bilde:"bilder/"+main))fail("Hovedbilde stemmer ikke med artikkelkø");
  if(seen.has(item.src))fail("Samme bilde er registrert flere ganger");seen.add(item.src);
  if(functions.has(item.funksjon.trim().toLowerCase()))fail("Bildene må ha ulike journalistiske funksjoner");functions.add(item.funksjon.trim().toLowerCase());
  const hash=imageHash(root,publicRegistry?item.src:dir+"/"+item.src);
  if(publicRegistry&&(!/^[0-9a-f]{64}$/.test(item.sha256||"")||hash!==item.sha256))fail("Bilde avviker fra godkjent SHA-256: "+item.src);
  if(!hash)fail("Manglende eller ugyldig bildefil: "+item.src);
  else if(hashes.has(hash))fail("Bildene har identisk filinnhold");
  else hashes.add(hash);
  let matches=actual.filter(f=>f.src===item.src);
  if(publicRegistry)matches=actual.filter(f=>f.src==="../"+item.src);
  else if(publicMode)matches=actual.filter(f=>typeof f.src==="string"&&/^\.\.\/Bilder\/Artikler\/[a-z0-9-]+\.(svg|webp|jpe?g|png)$/.test(f.src)&&hash&&imageHash(root,f.src.slice(3))===hash);
  if(matches.length!==1||!meaningful(matches[0]?.alt,3)||!meaningful(matches[0]?.caption,3)){fail("Bilde må vises én gang i egen figure med alt-tekst og bildetekst: "+item.src);continue}
  const f=matches[0], alt=f.alt.toLowerCase(), cap=f.caption.toLowerCase();
  if(descriptions.has(alt)||captions.has(cap))fail("Bildene må ha ulike alt-tekster og bildetekster");
  descriptions.add(alt);captions.add(cap);
 }
 const s=q.statistikk, block=s?sectionById(content,s.anker):"";
 if(!s||!["dokumentert","ikke_funnet"].includes(s.status)||!meaningful(s.begrunnelse,20)||!block||!meaningful(plain(block),20)){
  fail("Mangler dokumentert statistikkvurdering og synlig tekst med angitt anker");return errors;
 }
 if(s.status==="dokumentert"){
  const visible=plain(block.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi,""));
  if(!/\d/.test(visible))fail("Statistikkdelen mangler synlige tall");
  const links=sourceLinks(content,block);
  if(!Array.isArray(s.kilder)||s.kilder.length<1||s.kilder.some(u=>!directUrl(u)||!links.has(u)))fail("Statistikkdelen mangler kobling til registrerte direkte kilder");
 }else{
  if(!Array.isArray(s.undersokt)||!s.undersokt.length||s.undersokt.some(x=>!directUrl(x?.kilde)||!meaningful(x?.resultat,20)))fail("Fravær av statistikk krever dokumentert søk og resultat");
 }
 return errors;
}
function erHistorisk(legacy,article){
 return article.status==="publisert"&&legacy.publiserte.some(x=>x.id===article.id&&x.url===article.publisert_url&&x.dato===article.publisert_dato);
}
function kontrollerNyStrompost(legacy,articleList,entry){
 if(legacy.stromurl.includes(entry.url))return [];
 const matches=articleList.filter(a=>a.publisert_url===entry.url&&a.status==="publisert"&&a.publisert===true&&a.godkjent===true&&a.faktasjekk==="godkjent"&&a.kvalitetskontroll?.versjon===1);
 return matches.length===1?[]:["Ny strømoppføring mangler publisert artikkel med kvalitetskontroll: "+entry.url];
}
module.exports={kontrollerArtikkelkvalitet,erHistorisk,kontrollerNyStrompost};

if(require.main===module){
 const root=path.resolve(__dirname,".."), id=process.argv[2];
 try{
  if(!/^[a-z0-9-]+$/.test(id||""))throw new Error("Bruk: node scripts/artikkelkvalitet.cjs <artikkel-id>");
  const publishedPath=path.join(root,"redaksjon/publisert.json");
  const publicArticle=fs.existsSync(publishedPath)?JSON.parse(fs.readFileSync(publishedPath,"utf8")).artikler.find(x=>x.id===id):null;
  const a=publicArticle||JSON.parse(fs.readFileSync(path.join(root,"utkast/artikler.json"),"utf8")).artikler.find(x=>x.id===id);
  if(!a||!(publicArticle?/^artikler\/[a-z0-9-]+\.html$/:/^utkast\/\d{4}-\d{2}-\d{2}\/[a-z0-9-]+\.html$/).test(a.artikkel))throw new Error("Artikkel ikke funnet eller ugyldig filbane");
  const errors=kontrollerArtikkelkvalitet(a,fs.readFileSync(path.join(root,a.artikkel),"utf8"),root,!!publicArticle,!!publicArticle);
  if(errors.length)throw new Error(errors.join("\n"));
  console.log("Artikkelstandard bestått: "+id+". Redaksjonell godkjenning er fortsatt separat.");
 }catch(error){console.error(error.message);process.exitCode=1}
}
