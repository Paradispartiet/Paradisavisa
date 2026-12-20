const {chromium}=require("playwright");
const assert=require("node:assert/strict");
const {createServer}=require("node:http");
const {readFile,mkdir}=require("node:fs/promises");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const types={".html":"text/html; charset=utf-8",".css":"text/css",".mjs":"text/javascript",".json":"application/json"};
(async()=>{
 const server=createServer(async(req,res)=>{
  try{const target=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);
   if(!target.startsWith(root+path.sep))throw Error("path");
   const file=await readFile(target);res.writeHead(200,{"Content-Type":types[path.extname(target)]||"application/octet-stream"});res.end(file);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,"127.0.0.1",r));let browser;
 try{
  browser=await chromium.launch({headless:true});
  const base="http://127.0.0.1:"+server.address().port;
  const data=JSON.parse(await readFile(path.join(root,"redaksjon/nyhetsfinner-kandidater.json"),"utf8"));
  await mkdir(path.join(root,"qa-screenshots"),{recursive:true});
  for(const [name,width,height] of [["mobil",390,844],["ipad",820,1180],["pc",1440,900]]){
   const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true});const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   await page.goto(base+"/nyhetsfinner.html");await page.waitForFunction(n=>document.querySelector("#total").textContent===String(n),data.candidates.length);
   assert.equal(await page.locator("#items article").count(),data.candidates.length);
   assert.equal(await page.locator("#chosen").textContent(),"0");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Ingen horisontal overflow: "+name);
   await page.screenshot({path:path.join(root,"qa-screenshots","nyhetsfinner-"+name+".png")});
   await page.locator("#items article").first().getByRole("button",{name:"Velg til hovedavisa"}).click();
   assert.equal(await page.locator("#chosen").textContent(),"1");
   await page.locator("#filter").selectOption("selected");assert.equal(await page.locator("#items article").count(),1);
   const downloaded=page.waitForEvent("download");await page.locator("#export").click();const download=await downloaded;
   const packet=JSON.parse(await readFile(await download.path(),"utf8"));
   assert.equal(packet.selected.length,1);assert.equal(packet.selected[0].publication,"ikke publisert");
   await page.locator("#work-filter").click();assert.equal(await page.locator("#items article").count(),1);
   const workDownload=page.waitForEvent("download");await page.locator("#work-export").click();const work=JSON.parse(await readFile(await (await workDownload).path(),"utf8"));
   assert.equal(work.tasks.length,1);assert.equal(work.tasks[0].candidate.id,packet.selected[0].id);assert.equal(work.tasks[0].godkjent,false);assert.equal(work.tasks[0].publisert,false);
   assert.deepEqual(work.tasks[0].candidate.sources,data.candidates.find(x=>x.id===packet.selected[0].id).sources);

   await page.reload();await page.waitForFunction(()=>document.querySelector("#chosen").textContent==="1");
   await page.locator("#filter").selectOption("selected");await page.getByRole("button",{name:"Nullstill valg"}).click();assert.equal(await page.locator("#chosen").textContent(),"0");
   page.once("dialog",d=>d.accept());await page.locator("#import").setInputFiles({name:"utvalg.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(packet))});
   await page.waitForFunction(()=>document.querySelector("#chosen").textContent==="1");
   await page.locator("#filter").selectOption("");await page.locator("#search").fill("qzqzqzqz");assert.equal(await page.locator("#items article").count(),0);
   await page.locator("#search").fill("");const category=data.candidates[0].category;await page.locator("#category").selectOption(category);
   assert.equal(await page.locator("#items article").count(),data.candidates.filter(r=>r.category===category).length);
   assert.deepEqual(errors,[]);console.log(name+": visning, utvalg, eksport/import, gjenlasting og filtre OK");await ctx.close();
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
