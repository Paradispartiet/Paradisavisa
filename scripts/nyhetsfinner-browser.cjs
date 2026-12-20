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
  browser=await chromium.launch({headless:true,executablePath:process.env.NYHETSFINDER_CHROMIUM||undefined});
  const base="http://127.0.0.1:"+server.address().port;
  const data=JSON.parse(await readFile(path.join(root,"redaksjon/nyhetsfinner-kandidater.json"),"utf8"));
  const articles=JSON.parse(await readFile(path.join(root,"utkast/artikler.json"),"utf8"));
  const notes=JSON.parse(await readFile(path.join(root,"notiser.json"),"utf8"));
  const ids=new Set([...articles.artikler,...notes].map(r=>r.id));
  const eligible=data.candidates.find(r=>r.kind!=="mulig oppdatering"&&r.sources.length&&!ids.has(r.id));
  const blocked=data.candidates.find(r=>r.kind==="mulig oppdatering"||!r.sources.length||ids.has(r.id));
  assert.ok(eligible&&blocked,"Testregisteret må ha én klar og én sperret sak");
  await mkdir(path.join(root,"qa-screenshots"),{recursive:true});
  for(const [name,width,height] of [["mobil",390,844],["ipad",820,1180],["pc",1440,900]]){
   const ctx=await browser.newContext({viewport:{width,height},acceptDownloads:true});const page=await ctx.newPage();const errors=[],requests=[];page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>requests.push({method:r.method(),url:r.url()}));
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
   // Browser draft workflow: test only with public candidate data and synthetic selections.
   await page.locator("#category").selectOption("");
   await page.locator("#work-filter").click();
   await page.getByRole("button",{name:"Nullstill valg"}).click();
   await page.locator("#filter").selectOption("");
   assert.equal(await page.locator("#draft-check").isDisabled(),true);
   const pick=id=>page.locator(`article[data-candidate-id="${id}"]`).getByRole("button",{name:"Velg til hovedavisa"});
   await pick(eligible.id).click();await pick(blocked.id).click();
   assert.equal(await page.locator("#draft-export").isDisabled(),true);
   await page.locator("#draft-check").click();
   await page.waitForFunction(()=>document.querySelector("#draft-status").textContent.includes("1 utkast klargjort · 1 til ny vurdering"));
   assert.match(await page.locator("#draft-result").textContent(),/Klare arbeidsutkast/);
   assert.match(await page.locator("#draft-result").textContent(),/Krever oppfølging/);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"Ingen horisontal overflow i utkastpanelet: "+name);
   const draftDownload=page.waitForEvent("download");
   await page.locator("#draft-export").click();
   const draft=JSON.parse(await readFile(await (await draftDownload).path(),"utf8"));
   assert.equal(draft.drafts.length,1);assert.equal(draft.drafts[0].id,eligible.id);
   assert.equal(draft.drafts[0].godkjent,false);assert.equal(draft.drafts[0].publisert,false);assert.equal(draft.publicationChanges,0);
   assert.deepEqual(draft.blocked.map(x=>x.id),[blocked.id]);
   await page.locator(`article[data-candidate-id="${blocked.id}"]`).getByRole("button",{name:"Nullstill valg"}).click();
   assert.equal(await page.locator("#draft-export").isDisabled(),true);
   assert.equal(await page.locator("#draft-result").isHidden(),true);
   // Missing public register must fail closed, never reuse the prior packet.
   await page.route("**/notiser.json",route=>route.fulfill({status:503,body:"offline"}));
   await page.locator("#draft-check").click();
   await page.waitForFunction(()=>document.querySelector("#draft-status").textContent.includes("Kontrollen kunne ikke fullføres"));
   assert.equal(await page.locator("#draft-export").isDisabled(),true);await page.unroute("**/notiser.json");
   // A changed candidate is blocked rather than imported from the stale screen.
   await page.route("**/redaksjon/nyhetsfinner-kandidater.json",route=>route.fulfill({json:{...data,candidates:data.candidates.map(r=>r.id===eligible.id?{...r,title:r.title+" (endret i test)"}:r)}}));
   await page.locator("#draft-check").click();
   await page.waitForFunction(()=>document.querySelector("#draft-status").textContent.includes("0 utkast klargjort · 1 til ny vurdering"));
   assert.match(await page.locator("#draft-result").textContent(),/kandidat endret/);
   await page.unroute("**/redaksjon/nyhetsfinner-kandidater.json");
   // An older asynchronous response cannot restore an invalidated selection.
   let release,started;
   const waiting=new Promise(resolve=>{started=resolve;});
   const delayed=new Promise(resolve=>{release=resolve;});
   await page.route("**/notiser.json",async route=>{started();await delayed;await route.continue();});
   await page.locator("#draft-check").click();await waiting;
   await page.locator(`article[data-candidate-id="${eligible.id}"]`).getByRole("button",{name:"Nullstill valg"}).click();
   const arrived=page.waitForResponse(r=>r.url().endsWith("/notiser.json"));release();await arrived;await page.waitForLoadState("networkidle");await page.unroute("**/notiser.json");
   assert.equal(await page.locator("#draft-export").isDisabled(),true);
   assert.equal(await page.locator("#draft-result").isHidden(),true);
   assert.equal(await page.locator("#draft-check").isDisabled(),true);
   assert(requests.every(r=>r.method==="GET"&&!r.url.includes("?")),"Ingen utvalg sendes til serveren");
   assert.deepEqual(errors,[]);console.log(name+": visning, utvalg, eksport/import, gjenlasting, filtre, privat utkast, sperrer, nettfeil og utdatert respons OK");await ctx.close();
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
