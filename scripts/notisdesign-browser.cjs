/* Fokusert nettlesertest av notisoversikt, filter, arkiv og detalj.
   Kjør: node --test scripts/notisdesign-browser.cjs
   CHROMIUM_PATH kan settes for lokal system-Chromium. */
"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const {chromium} = require("playwright");
const root = path.resolve(__dirname, "..");
const notes = JSON.parse(fs.readFileSync(path.join(root,"notiser.json"),"utf8"));
const archive = JSON.parse(fs.readFileSync(path.join(root,"arkiv/notiser-2025-10.json"),"utf8"));
const server = http.createServer((req,res) => {
  const destination = path.resolve(root, "." + decodeURIComponent(new URL(req.url, "http://localhost").pathname));
  if (!destination.startsWith(root + path.sep)) {res.writeHead(403);res.end();return;}
  const types = {".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".webp":"image/webp",".png":"image/png"};
  fs.readFile(destination,(error,contents) => {
    if (error) {res.writeHead(404);res.end();return;}
    res.writeHead(200,{"Content-Type":types[path.extname(destination)] || "application/octet-stream"});
    res.end(contents);
  });
});
const openServer = () => new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const waitLoaded = p => p.locator("#notis-verktøy:not([hidden])").waitFor();
const fixtureDate = "2026-12-26";
const fresh = [
  {id:"test-notis-a",category:"Samfunn",geografi:"innenriks",date:fixtureDate,title:"Kontrollert testnotis A",text:"Testtekst for fersk innenriksnotis med to kilder.",url:"https://example.org/a",sources:[{name:"Kilde A",url:"https://example.org/a"},{name:"Kilde B",url:"https://example.org/b"}],furtherReading:[{name:"Fordypning",url:"https://example.org/mer"}]},
  {id:"test-notis-b",category:"Kultur",geografi:"utenriks",date:fixtureDate,title:"Kontrollert testnotis B",text:"Testtekst for fersk utenriksnotis.",url:"https://example.org/kultur"},
  {id:"test-notis-c",category:"Samfunn",geografi:"innenriks",date:fixtureDate,title:"Kontrollert testnotis C",text:"Testtekst for innenriksnotis.",url:"https://example.org/c"},
  {id:"test-notis-d",category:"Samfunn",geografi:"innenriks",date:fixtureDate,title:"Kontrollert testnotis D",text:"Testtekst for innenriksnotis.",url:"https://example.org/d"},
];
const madeOld = n => ({...n,date:"2026-12-18"});
const original = {id:"test-arkivnotis",category:"Historie",geografi:"innenriks",date:"2025-10-24",title:"Historisk testnotis",text:"Tidligere publisert testtekst.",url:"https://example.org/arkiv"};
const future = {...fresh[0],id:"test-fremtid",date:"2026-12-28"};
const noOverflow = p => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2);

test("Notisdesign: ekte DOM på mobil, iPad og PC; ferskhet, kilde, søk og arkiv", {timeout:120000}, async t => {
  await openServer();
  let browser;
  try {
    browser = await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:["--no-sandbox"]});
    const base = "http://127.0.0.1:"+server.address().port;
    for (const size of [{width:390,height:844},{width:820,height:1180},{width:1440,height:1000}]) {
      await t.test(size.width+" px", async () => {
        const page = await browser.newPage({viewport:size,timezoneId:"Europe/Oslo"});
        try {
          // Produksjonsdata med fast testdato. Notisene skal være arkiv, ikke ferske.
          const latest = [...notes,...archive].map(n=>Date.parse(n.date)).filter(Number.isFinite).reduce((a,b)=>Math.max(a,b),Date.parse("2025-10-24"));
          await page.clock.setFixedTime(new Date(latest + 20*86400000));
          await page.goto(base+"/notiser.html");
          await waitLoaded(page);
          assert.equal(await page.locator("#notisgrid .notis-rute, #utenriks-notisgrid .notis-rute").count(),0);
          assert.equal(await page.locator("#notis-arkivutvalg-grid .notis-rute").count(),3);
          assert.equal(await page.locator("#notis-arkivutvalg-grid .notis-arkivmerke").count(),3);
          assert.equal(await page.locator("#eldre-notiser").evaluate(el=>el.open),false);
          assert.equal(await page.locator("#eldre-notiser .notis-rute").count(),[...notes,...archive].filter(n=>["innenriks","utenriks"].includes(n.geografi)).length);
          assert.ok(await noOverflow(page));
          if (process.env.NOTIS_SCREENSHOTS) {
            await page.screenshot({path:path.join(process.env.NOTIS_SCREENSHOTS,"notiser-arkiv-"+size.width+".png"),fullPage:false});
          }
          // Arkivlenken åpner arkivet, ikke bare ruller til en lukket kontroll.
          await page.locator("#notis-arkivlenke").click();
          assert.equal(await page.locator("#eldre-notiser").evaluate(el=>el.open),true);
          await page.locator("#eldre-notiser summary").click();
          await page.clock.setFixedTime(new Date("2026-12-26T12:00:00+01:00"));
          // Bruk fersk strøm, eksplisitte historiske oppføringer og en fremtidig oppføring.
          await page.route("**/notiser.json",r=>r.fulfill({json:[...fresh,future]}));
          await page.route("**/arkiv/notiser-2025-10.json",r=>r.fulfill({json:[original,...fresh.map(madeOld).map(n=>({...n,id:n.id+"-arkiv"}))]}));
          await page.goto(base+"/notiser.html");
          await waitLoaded(page);
          assert.equal(await page.locator("#notisgrid .notis-rute").count(),3);
          assert.equal(await page.locator("#utenriks-notisgrid .notis-rute").count(),1);
          assert.equal(await page.locator("#notis-arkivutvalg").isVisible(),false);
          assert.equal(await page.locator("#eldre-notiser .notis-rute").count(),5);
          assert.equal(await page.locator("a[href*='test-fremtid']").count(),0);
          const columns = await page.locator("#notisgrid").evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(" ").length);
          assert.equal(columns,size.width<=700?1:size.width<=1000?2:3);
          assert.ok(await noOverflow(page));
          if (process.env.NOTIS_SCREENSHOTS) {
            await page.screenshot({path:path.join(process.env.NOTIS_SCREENSHOTS,"notiser-ferske-"+size.width+".png"),fullPage:false});
          }
          await page.locator("#notis-kategorifilter").selectOption("Kultur");
          assert.equal(await page.locator("#notisgrid .notis-rute").count(),0);
          assert.equal(await page.locator("#utenriks-notisgrid .notis-rute").count(),1);
          assert.equal(await page.locator("#eldre-notiser .notis-rute").count(),1);
          assert.equal(await page.locator("#eldre-notiser").evaluate(el=>el.open),true);
          await page.locator("#notis-kategorifilter").selectOption("");
          await page.locator("#notis-sok").fill("Historisk testnotis");
          assert.equal(await page.locator("#eldre-notiser .notis-rute").count(),1);
          assert.equal(await page.locator("#notisgrid .notis-rute, #utenriks-notisgrid .notis-rute").count(),0);
          assert.match(await page.locator("#notis-sokeresultat").textContent(),/0 aktuelle treff · 1 arkivtreff/);
          await page.locator("#notis-sok").fill("<ingen treff>");
          assert.equal(await page.locator("#eldre-notiser").isVisible(),false);
          await page.locator("#notis-sok").fill("");
          assert.equal(await page.locator("#notisgrid .notis-rute").count(),3);
          assert.equal(await page.locator("#eldre-notiser").evaluate(el=>el.open),false);
          await page.locator("#notisgrid .notis-korttittel a").first().click();
          await page.locator("#notis-detalj h1").waitFor();
          assert.equal(await page.locator("#notis-detalj h1").textContent(),fresh[0].title);
          assert.equal(await page.locator(".notis-detalj-kilder h2").allTextContents().then(x=>x.join("|")),"Kilder|Les mer");
          assert.equal(await page.locator(".notis-detalj-kilder a").count(),3);
          assert.equal(await page.locator(".notis-detalj-arkiv").count(),0);
          assert.ok(await noOverflow(page));
          if (process.env.NOTIS_SCREENSHOTS) {
            await page.screenshot({path:path.join(process.env.NOTIS_SCREENSHOTS,"notiser-detalj-"+size.width+".png"),fullPage:true});
          }
          await page.goto(base+"/notiser.html?id=test-arkivnotis");
          await page.locator(".notis-detalj-arkiv").waitFor();
          assert.match(await page.locator(".notis-detalj-arkiv").textContent(),/^Utdatert notis:/);
          await page.goto(base+"/notiser.html?id=test-fremtid");
          await page.locator("#notis-detalj h1").waitFor();
          assert.equal(await page.locator("#notis-detalj h1").textContent(),"Notisen ble ikke funnet");
          await page.goto(base+"/notiser.html?id=ukjent");
          await page.locator("#notis-detalj h1").waitFor();
          assert.equal(await page.locator("#notis-detalj h1").textContent(),"Notisen ble ikke funnet");
        
          await page.goto(base+"/artikler/2026-12-27-litteraturaaret-2026.html");
          await page.locator("#book-search").waitFor();
          assert.equal(await page.locator(".book-source:visible").count(),5);
          await page.locator("#book-search").fill("Kjærstad");
          assert.equal(await page.locator(".book-source:visible").count(),2);
          await page.locator("#book-search").fill("");
          await page.locator("#book-type").selectOption("Internasjonalt");
          assert.equal(await page.locator(".book-source:visible").count(),2);
          await page.locator("#book-type").selectOption("");
          assert.equal(await page.locator("#book-count").textContent(),"5 av 5 kilder vises.");
          const images=await page.locator("article figure img").evaluateAll(imgs=>imgs.map(i=>({loaded:i.complete&&i.naturalWidth>0})));
          assert.equal(images.length,2);assert.ok(images.every(i=>i.loaded));
          assert.ok(await noOverflow(page));
          if(process.env.NOTIS_SCREENSHOTS)await page.screenshot({path:path.join(process.env.NOTIS_SCREENSHOTS,"litteraturaaret-"+size.width+".png"),fullPage:true});
        } finally {await page.close();}
      });
    }
  } finally {if(browser) await browser.close();await new Promise(resolve=>server.close(resolve));}
});
