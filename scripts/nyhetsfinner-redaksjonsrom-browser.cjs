const {chromium}=require("playwright");
const assert=require("node:assert/strict"),{createServer}=require("node:http"),{readFile}=require("node:fs/promises"),path=require("node:path");
const root=path.resolve(__dirname,".."),types={".html":"text/html; charset=utf-8",".css":"text/css",".mjs":"text/javascript"};
const draft=(id,format)=>({id,format,workingTitle:id,category:"Test",godkjent:false,publisert:false,faktasjekk:"kreves",writing:format==="notis"?{text:""}:{title:"",lead:"",paragraphs:[]}});
const packet={schema:"paradisavisa.nyhetsfinner.privat-utkast.v1",publicationChanges:0,drafts:[draft("test-artikkel","nyhet"),draft("test-notis","notis")]};
(async()=>{
 const server=createServer(async(req,res)=>{try{const f=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!f.startsWith(root+path.sep))throw Error();res.writeHead(200,{"Content-Type":types[path.extname(f)]||"application/octet-stream"});res.end(await readFile(f));}catch{res.end();}});
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch();const base="http://127.0.0.1:"+server.address().port;
  for(const [name,width,height] of [["mobil",390,844],["ipad",820,1180],["pc",1440,900]]){
   const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true}),page=await ctx.newPage(),errors=[],requests=[];
   page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push({url:r.url(),method:r.method()}));
   await page.goto(base+"/nyhetsfinner-redaksjonsrom.html");
   await page.locator("#room-import").setInputFiles({name:"test.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(packet))});
   await page.locator("#write-title").fill("Testoverskrift");await page.locator("#write-lead").fill("Testingress");await page.locator("#write-paragraphs").fill("Første avsnitt\n\nAndre avsnitt");
   await page.getByRole("button",{name:"test-notis"}).click();await page.locator("#write-text").fill("Testnotis");
   await page.getByRole("button",{name:"test-artikkel"}).click();assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const download=page.waitForEvent("download");await page.locator("#room-export").click();const saved=JSON.parse(await readFile(await (await download).path(),"utf8"));
   assert.equal(saved.drafts[0].writing.title,"Testoverskrift");assert.deepEqual(saved.drafts[0].writing.paragraphs,["Første avsnitt","Andre avsnitt"]);assert.equal(saved.drafts[1].writing.text,"Testnotis");assert(saved.drafts.every(d=>!d.publisert&&!d.godkjent));
   const bad=structuredClone(saved);bad.drafts[0].publisert=true;
   await page.locator("#room-import").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bad))});
   await page.waitForFunction(()=>document.querySelector("#room-status").textContent.includes("Import avvist"));assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   await page.reload();await page.waitForFunction(()=>document.querySelector("#room-status").textContent.includes("Ingen arbeidsfil"));assert.equal(await page.locator("#room-export").isDisabled(),true);
   await page.locator("#room-import").setInputFiles({name:"saved.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(saved))});
   assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   assert.deepEqual(errors,[]);assert(requests.every(r=>r.method==="GET"&&r.url.startsWith(base)));console.log(name+": åpning, redigering, eksport, gjenåpning, avvisning og lokal personvernkontroll OK");await ctx.close();
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
