const {chromium}=require("playwright");
const assert=require("node:assert/strict"),{createServer}=require("node:http"),{readFile}=require("node:fs/promises"),path=require("node:path");
const root=path.resolve(__dirname,".."),types={".html":"text/html; charset=utf-8",".css":"text/css",".mjs":"text/javascript"};
const draft=(id,format)=>({id,format,workingTitle:id,category:"Test",godkjent:false,publisert:false,faktasjekk:"kreves",sourceChecklist:[{url:"https://example.org/source",checked:false,independent:null,title:null,publisher:null,date:null}],writing:format==="notis"?{text:""}:{title:"",lead:"",paragraphs:[]}});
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
   assert.match(await page.locator("#room-results").textContent(),/2 av 2/);
   await page.locator("#room-plan-date").fill("2026-12-20");
   await page.locator("#room-deadline").fill("2026-12-19");
   assert.match(await page.locator("[data-plan=overdue]").textContent(),/1Frist passert/);
   await page.locator("[data-plan=overdue]").click();assert.equal(await page.locator("#room-list button").count(),1);
   await page.locator("[data-plan=unscheduled]").click();assert.equal(await page.locator("#room-list button").first().getAttribute("data-draft-id"),"test-notis");
   await page.locator("[data-plan=all]").click();
   await page.locator("#room-deadline").fill("2026-12-20");
   assert.match(await page.locator("[data-plan=today]").textContent(),/1Frist på plandato/);

   await page.locator("#room-priority").selectOption("low");
   assert.equal(await page.locator("#room-list button").first().getAttribute("data-draft-id"),"test-notis");
   await page.locator("#room-priority").selectOption("high");
   assert.equal(await page.locator("#room-list button").first().getAttribute("data-draft-id"),"test-artikkel");
   await page.locator("#room-priority-filter").selectOption("normal");
   assert.match(await page.locator("#room-results").textContent(),/1 av 2/);
   assert.match(await page.locator("#room-list").textContent(),/utenfor gjeldende filter/);
   await page.locator("#room-priority-filter").selectOption("all");
   await page.locator("#room-query").fill("notis");assert.equal(await page.locator("#room-list button").count(),1);
   await page.locator("#room-query").fill("");
   await page.locator("#write-title").fill("Testoverskrift");await page.locator("#write-lead").fill("Testingress");await page.locator("#write-paragraphs").fill("Første avsnitt\n\nAndre avsnitt");
   assert.match(await page.locator("[data-stage=sources]").textContent(),/1Kildekontroll/);
   await page.locator("#source-0-checked").click();assert.equal(await page.locator("#source-0-checked").isChecked(),false);
   await page.locator("#source-0-title").fill("Kildetittel");await page.locator("#source-0-publisher").fill("Utgiver");await page.locator("#source-0-date").fill("2026-12-19");
   await page.locator("#source-0-independent").selectOption("yes");await page.locator("#source-0-checked").check();
   for(const key of ["sourceDates","claimVerification","duplicateReview","replyReview"])await page.locator("#review-"+key).check();
   assert.match(await page.locator("#review-summary").textContent(),/Klarsjekk fullført/);
   await page.locator("#room-queue").click();
   assert.equal(await page.locator("#room-list button").count(),1);
   await page.locator("#write-title").fill("Revidert");assert.equal(await page.locator("#room-list button").count(),0);assert.equal(await page.locator("#review-claimVerification").isChecked(),false);
   await page.locator("#write-title").fill("Testoverskrift");
   for(const key of ["sourceDates","claimVerification","duplicateReview","replyReview"])await page.locator("#review-"+key).check();
   await page.locator("[data-stage=all]").click();
   const planDownload=page.waitForEvent("download");await page.locator("#room-plan-export").click();const agenda=await readFile(await (await planDownload).path(),"utf8");assert.match(agenda,/PRIVAT REDAKSJONSPLAN – 2026-12-20/);assert.match(agenda,/Til redaktørens vurdering \(1\)/);
   const manuscriptDownload=page.waitForEvent("download");await page.locator("#room-manuscript").click();const manuscript=await readFile(await (await manuscriptDownload).path(),"utf8");assert.match(manuscript,/IKKE GODKJENT \/ IKKE PUBLISERT/);assert.match(manuscript,/Kildetittel/);
   await page.getByRole("button",{name:"test-notis"}).click();await page.locator("#write-text").fill("Testnotis");
   await page.locator("[data-draft-id=test-artikkel]").click();assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const download=page.waitForEvent("download");await page.locator("#room-export").click();const saved=JSON.parse(await readFile(await (await download).path(),"utf8"));
   assert.equal(saved.drafts[0].writing.title,"Testoverskrift");assert.deepEqual(saved.drafts[0].writing.paragraphs,["Første avsnitt","Andre avsnitt"]);assert.equal(saved.drafts[1].writing.text,"Testnotis");assert(saved.drafts.every(d=>!d.publisert&&!d.godkjent));assert.equal(saved.drafts[0].sourceChecklist[0].checked,true);assert.equal(saved.drafts[0].editorialChecks.claimVerification,true);assert.equal(saved.drafts[0].priority,"high");assert.equal(saved.drafts[0].deadline,"2026-12-20");
   const bad=structuredClone(saved);bad.drafts[0].publisert=true;
   await page.locator("#room-import").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bad))});
   await page.waitForFunction(()=>document.querySelector("#room-status").textContent.includes("Import avvist"));assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   await page.reload();await page.waitForFunction(()=>document.querySelector("#room-status").textContent.includes("Ingen arbeidsfil"));assert.equal(await page.locator("#room-export").isDisabled(),true);
   await page.locator("#room-import").setInputFiles({name:"saved.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(saved))});
   assert.equal(await page.locator("#write-title").inputValue(),"Testoverskrift");
   assert.match(await page.locator("#review-summary").textContent(),/Klarsjekk fullført/);
   assert.equal(await page.locator("#room-priority").inputValue(),"high");assert.equal(await page.locator("#room-deadline").inputValue(),"2026-12-20");
   await page.reload();
   const sourcePlan={schema:"aha.journalistlinje.case-plan.v1",title:"Boligsak",fieldIds:["bolig"],subfieldIds:["bolig-leiemarked"],caseTypeId:"trend",genre:"Nyhetsartikkel",rhythm:"Løpende sak",followUp:{action:"Kontroller neste måling",owner:"Boligredaksjonen",date:"2027-01-05",stop:"Etter evaluering"},nodes:[
    {id:"a1",title:"Utgangspunktet",parents:[],status:"planlagt",role:"forste",contribution:"Dokumenterer første måling"},
    {id:"a2",title:"Oppfølgingen",parents:["a1"],status:"planlagt",role:"oppfolging",contribution:"Sammenligner neste måling"}
   ]};
   await page.locator("#room-import").setInputFiles({name:"saksplan.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(sourcePlan))});
   assert.match(await page.locator("#room-results").textContent(),/2 av 2/);
   assert.match(await page.locator("#room-edit").textContent(),/Importert saksplan/);
   assert.match(await page.locator("#room-edit").textContent(),/bolig-leiemarked/);
   assert.equal(await page.locator("#write-title").inputValue(),"");
   assert.equal(await page.locator("#room-deadline").inputValue(),"");
   await page.locator("[data-draft-id=aha-plan-a2]").click();
   assert.match(await page.locator("#room-edit").textContent(),/Bygger på: a1/);
   await page.locator("#write-title").fill("Revidert oppfølging");
   const planFile=page.waitForEvent("download");await page.locator("#room-export").click();
   const planSaved=JSON.parse(await readFile(await (await planFile).path(),"utf8"));
   assert.equal(planSaved.drafts[1].writing.title,"Revidert oppfølging");
   assert.deepEqual(planSaved.drafts[0].sourceCasePlan,sourcePlan);
   assert.deepEqual(planSaved.drafts[1].researchPlan.parents,["a1"]);
   assert(planSaved.drafts.every(d=>!d.publisert&&!d.godkjent&&d.sourceChecklist.length===0));
   await page.reload();
   await page.locator("#room-import").setInputFiles({name:"arbeidsfil.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(planSaved))});
   await page.locator("[data-draft-id=aha-plan-a2]").click();
   assert.equal(await page.locator("#write-title").inputValue(),"Revidert oppfølging");
   assert.match(await page.locator("#room-edit").textContent(),/Sammenligner neste måling/);
   const cycle=structuredClone(sourcePlan);cycle.nodes[0].parents=["a2"];
   await page.locator("#room-import").setInputFiles({name:"sirkel.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(cycle))});
   await page.waitForFunction(()=>document.querySelector("#room-status").textContent.includes("Import avvist"));
   assert.equal(await page.locator("#write-title").inputValue(),"Revidert oppfølging");
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert.deepEqual(errors,[]);assert(requests.every(r=>r.method==="GET"&&r.url.startsWith(base)));console.log(name+": åpning, redigering, kildekontroll, klarsjekk, arbeidsoversikt, prioritet, dagsplan, frister, redaktørkø, manuseksport, gjenåpning, avvisning og lokal personvernkontroll OK");await ctx.close();
  }
 }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
