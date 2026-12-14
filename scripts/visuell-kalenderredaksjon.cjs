"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),http=require("node:http");
const {chromium}=require("playwright");
const {propose,fingerprint}=require("./godkjenn-kalenderimport.cjs");
const {sourceChanges}=require("./kalender-kildeendringer.cjs");
const {proposeUpdates}=require("./godkjenn-kalenderoppdateringer.cjs");
const {validateHistory}=require("./kalender-historikk.cjs");
const root=path.resolve(__dirname,".."),today="2026-12-14";
const old={id:"locl:browser-old",title:"Testkonsert",venue:"Testscene",city:"Oslo",date:"2026-12-15",time:"18:00",category:"Musikk",source:"Locl",url:"https://locl.no/event/browser-old",status:"planlagt",price:null,district:"Frogner",timeNote:"Kontroller dørene"};
const fresh={...old,time:"19:00",status:"avlyst",priceFrom:250};
const incoming={...old,id:"locl:browser-new",title:"Ny testkonsert",url:"https://locl.no/event/browser-new",priceFrom:200};
delete incoming.timeNote;
const register={categories:["Musikk"],events:[old]},history={version:1,entries:[]};
const batch={events:[incoming]},report=sourceChanges(register,{checked:today,generatedAt:"2026-12-14T09:00:00Z",events:[fresh],rejected:[]});
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".mjs":"text/javascript"};
const server=http.createServer((req,res)=>{const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end()}fs.readFile(p,(err,body)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(body)})});
const file=(name,value)=>({name,mimeType:"application/json",buffer:Buffer.from(JSON.stringify(value))});
async function download(page,id){const pending=page.waitForEvent("download");await page.locator(id).click();const d=await pending;const stream=await d.createReadStream();const chunks=[];for await(const c of stream)chunks.push(c);return JSON.parse(Buffer.concat(chunks).toString("utf8"))}
async function run(){
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
 try{for(const [name,viewport] of [["mobil",{width:390,height:844}],["ipad",{width:834,height:1194}],["pc",{width:1366,height:900}]]){
  const context=await browser.newContext({viewport,acceptDownloads:true});const page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));await page.clock.setFixedTime(new Date("2026-12-14T09:00:00Z"));
  await page.goto("http://127.0.0.1:"+server.address().port+"/redaksjon/kalender-redaksjon.html");
  await page.locator("#batch").setInputFiles(file("candidates.json",batch));await page.locator("#report").setInputFiles(file("source-changes.json",report));await page.locator("#load").click();
  await page.locator(".review-case").nth(1).waitFor();assert.equal(await page.locator(".review-case").count(),2);
  assert.equal(await page.locator("#new-export").isDisabled(),true);assert.equal(await page.locator("#update-export").isDisabled(),true);
  const n=page.locator(".review-case").filter({has:page.getByRole("heading",{name:incoming.title,exact:true})});
  const u=page.locator(".review-case").filter({has:page.getByRole("heading",{name:old.title,exact:true})});
  assert.match(await u.locator("table").innerText(),/18:00\s+19:00/);
  async function fill(c){await c.locator('[name="district"]').selectOption("Frogner");await c.locator('[name="organizerUrl"]').fill("https://example.org/program");await c.locator('[name="reviewer"]').fill("Testredaksjon")}
  await fill(n);await n.getByRole("button",{name:"Godkjenn sak",exact:true}).click();assert.equal(await page.locator("#new-export").isDisabled(),true);
  await n.locator('input[type="checkbox"]').check();await n.getByRole("button",{name:"Godkjenn sak",exact:true}).click();assert.equal(await page.locator("#new-export").isEnabled(),true);
  await n.locator('[name="reviewer"]').fill("Ny kontrollør");assert.equal(await n.locator('input[type="checkbox"]').isChecked(),false);assert.equal(await page.locator("#new-export").isDisabled(),true);
  await n.locator('input[type="checkbox"]').check();await n.getByRole("button",{name:"Godkjenn sak",exact:true}).click();
  await fill(u);await u.locator('input[type="checkbox"]').check();await u.getByRole("button",{name:"Godkjenn sak",exact:true}).click();assert.equal(await page.locator("#update-export").isDisabled(),true);
  await u.locator('select:not([name])').selectOption("remove");await u.locator('input[type="checkbox"]').check();await u.getByRole("button",{name:"Godkjenn sak",exact:true}).click();
  await page.locator("#filter").selectOption("update");assert.equal(await page.locator(".review-case").count(),1);await page.locator("#filter").selectOption("");assert.equal(await page.locator(".review-case").count(),2);
  const na=await download(page,"#new-export"),ua=await download(page,"#update-export");assert.equal(na.length,1);assert.equal(na[0].candidateHash,fingerprint(incoming));assert.equal(ua.length,1);assert.equal(ua[0].previousHash,fingerprint(old));
  const added=propose(register,batch,na,{today});const changed=proposeUpdates(added.register,report,ua,history,{today});assert.equal(changed.register.events.length,2);assert.equal(changed.register.events[0].status,"avlyst");assert.equal(changed.register.events[0].timeNote,undefined);assert.equal(validateHistory(changed.register,changed.history,{baseRegister:register,baseHistory:history}).historyEntries,1);
  await n.getByRole("button",{name:"Trekk tilbake godkjenning"}).click();assert.equal(await page.locator("#new-export").isDisabled(),true);
  const width=await page.evaluate(()=>({document:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(width.document<=width.viewport+4,name+" horizontal overflow");
  await page.locator("#report").setInputFiles(file("tampered.json",{...report,changes:[{...report.changes[0],changes:[{field:"time",before:"18:00",after:"20:00"}]}]}));await page.locator("#load").click();await page.waitForFunction(()=>document.getElementById("load").disabled===false);assert.match(await page.locator("#status").innerText(),/Endringsbeskrivelsen/);assert.equal(await page.locator("#update-export").isDisabled(),true);
  assert.deepEqual(errors,[]);await context.close();console.log(name+": import, approval, download, server validation and history passed");
 }}finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
