"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const {filterEvents}=require("../kulturkalender.js");
const {filterNews}=require("../paradisoslo.js");
const data=require("../data/kulturkalender.json");
const news=require("../data/paradisoslo-nyheter.json");
const root=path.resolve(__dirname,"..");
const mime={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".json":"application/json",".webp":"image/webp",".jpg":"image/jpeg"};
const server=http.createServer((req,res)=>{
  const p=path.resolve(root,"."+new URL(req.url,"http://localhost").pathname);
  if(!p.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(p,(err,body)=>{if(err){res.writeHead(404);return res.end()}res.writeHead(200,{"Content-Type":mime[path.extname(p)]||"application/octet-stream"});res.end(body)});
});
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port;
  const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
  try{
    for(const [label,viewport] of [["mobil",{width:390,height:844}],["ipad",{width:834,height:1194}],["pc",{width:1366,height:900}]]){
      const context=await browser.newContext({viewport,serviceWorkers:"block"});
      const page=await context.newPage();const errors=[];
      page.on("pageerror",e=>errors.push(e.message));
      await page.clock.setFixedTime(new Date("2026-12-13T12:00:00Z"));
      for(const file of ["kulturkalender.html","paradisoslo.html"]){
        const response=await page.goto(base+"/"+file);
        assert.ok(response.ok(),file);
        const mount=page.locator("[data-kalender]");
        await mount.locator('select[name="district"] option[value="Gamle Oslo"]').waitFor({state:"attached"});
        const cards=mount.locator("[data-events] article");
        const mapToggle=mount.locator("[data-map-toggle]");await mapToggle.click();const mapPanel=mount.locator("[data-map-panel]");assert.ok(await mapPanel.isVisible());const mapVenue=mapPanel.locator("[data-map-list] button").first();await mapVenue.waitFor();const mapName=await mapVenue.getAttribute("data-map-venue");await mapVenue.click();assert.equal(await mount.locator('select[name="venue"]').inputValue(),mapName);assert.ok(await mount.locator("[data-arena-profile]").isVisible());assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",venue:mapName,city:file==="paradisoslo.html"?"Oslo":""}).map(e=>e.title));await mount.locator("[data-reset]").click();await page.route("https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/**",route=>route.abort());await mapPanel.locator("[data-map-load]").click();await mapPanel.locator("[data-map-error]").waitFor({state:"visible"});assert.equal(await mapPanel.locator("[data-map-canvas]").isVisible(),false);assert.ok(await mapPanel.locator("[data-map-load]").isEnabled());assert.equal(await mapPanel.locator("[data-map-load]").textContent(),"Prøv kartet igjen");assert.ok(await mapPanel.locator("[data-map-list] button").first().isVisible());await page.unroute("https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/**");await mapToggle.click();assert.equal(await mapPanel.isVisible(),false);const mainMenu=page.locator(".lokal-hovedmeny");await mainMenu.locator("summary").click();assert.ok(await mainMenu.locator('a[href="nyhetsfinner.html"]').isVisible());await mainMenu.locator("summary").click();

        const arenaSelect=mount.locator('select[name="venue"]');await arenaSelect.selectOption("Norsk Teknisk Museum");const photoProfile=mount.locator("[data-arena-profile]"),photo=photoProfile.locator(".arena-foto img");await photo.waitFor({state:"visible"});await photo.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const img=document.querySelector(".arena-foto img");return img&&img.complete&&img.naturalWidth>0});assert.equal(await photo.getAttribute("src"),"assets/kulturarenaer/teknisk.jpg");assert.match(await photoProfile.locator(".arena-foto figcaption").innerText(),/Trond Strandsberg/);assert.equal(await photoProfile.locator('.arena-foto a[href="https://creativecommons.org/licenses/by-sa/3.0/"]').count(),1);assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",venue:"Norsk Teknisk Museum",city:file==="paradisoslo.html"?"Oslo":""}).map(e=>e.title));const photoBounds=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(photoBounds.width<=photoBounds.viewport+4);await page.screenshot({path:"/tmp/paradisoslo-v27-arena-"+label+"-"+file+".png",fullPage:false});
        // Verify actual new photographs, same-building labels and accurately scoped credits.
        for(const [name,id] of [["Rockefeller","rockefeller"],["John Dee","john-dee"],["Cosmopolite","cosmopolite"],["Torshovteatret","cosmopolite"],["Riksscena","riksscena"]]){
          await arenaSelect.selectOption(name);await photo.waitFor({state:"visible"});await photo.scrollIntoViewIfNeeded();await page.waitForFunction(()=>{const img=document.querySelector(".arena-foto img");return img&&img.complete&&img.naturalWidth>0});
          assert.equal(await photo.getAttribute("src"),"assets/kulturarenaer/"+id+".jpg");assert.equal(await photoProfile.locator("h3").textContent(),name);
          if(id==="rockefeller"){assert.match(await photoProfile.locator("figcaption").innerText(),/Torggata Bad/);assert.equal(await photoProfile.locator('a[href="https://creativecommons.org/licenses/by-sa/3.0/no/"]').count(),1)}
          assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",venue:name,city:file==="paradisoslo.html"?"Oslo":""}).map(e=>e.title));
        }
        await page.route("**/assets/kulturarenaer/**",route=>route.abort());await arenaSelect.selectOption("Nasjonalmuseet");await photoProfile.locator(".arena-foto img").scrollIntoViewIfNeeded({timeout:1000}).catch(()=>{});await photoProfile.locator(".arena-foto").waitFor({state:"detached"});assert.ok(await photoProfile.locator(".arena-tall").isVisible());await page.unroute("**/assets/kulturarenaer/**");await mount.locator("[data-reset]").click();
        // Event-specific artwork and artist photos retain their context in both views.
        await mount.locator('select[name="period"]').selectOption("all");
        await mount.locator('input[name="query"]').fill("Jul i Vinterland");
        const marketPhoto=cards.locator(".kalender-motivfoto").first();
        await marketPhoto.scrollIntoViewIfNeeded();await marketPhoto.locator("img").evaluate(img=>img.decode());
        assert.equal(await marketPhoto.locator("img").getAttribute("src"),"assets/kulturarrangementer/jul-i-vinterland.jpg");
        assert.match(await marketPhoto.locator("figcaption").innerText(),/2024.*\s.*Ssu/);
        assert.equal(await marketPhoto.locator('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]').count(),1);
        await mount.locator('button[data-view="list"]').click();assert.ok(await marketPhoto.isVisible());
        const motifBounds=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(motifBounds.width<=motifBounds.viewport+4);
        await marketPhoto.scrollIntoViewIfNeeded();await page.screenshot({path:"/tmp/paradisoslo-v29-list-"+label+"-"+file+".png",fullPage:false});
        await mount.locator('button[data-view="cards"]').click();await marketPhoto.scrollIntoViewIfNeeded();await page.screenshot({path:"/tmp/paradisoslo-v29-card-"+label+"-"+file+".png",fullPage:false});
        await mount.locator('input[name="query"]').fill("John Savio");assert.equal(await cards.locator(".kalender-motivfoto").count(),5);
        const savioPhoto=cards.locator(".kalender-motivfoto").first();await savioPhoto.scrollIntoViewIfNeeded();await savioPhoto.locator("img").evaluate(img=>img.decode());assert.match(await savioPhoto.locator("figcaption").innerText(),/selvportrett/);
        await page.route("**/assets/kulturarrangementer/tommy-tee.jpg",route=>route.abort());await mount.locator('input[name="query"]').fill("Tommy Tee");
        await cards.locator(".kalender-motivfoto img").scrollIntoViewIfNeeded({timeout:1000}).catch(()=>{});await cards.locator(".kalender-motivfoto").waitFor({state:"detached"});assert.deepEqual(await cards.locator("h3").allTextContents(),["Tommy Tee"]);assert.equal(await cards.locator(".kalender-arenafoto").count(),1);await page.unroute("**/assets/kulturarrangementer/tommy-tee.jpg");
        await mount.locator('input[name="query"]').fill("Museumsmandag");assert.equal(await cards.locator(".kalender-motivfoto").count(),0);assert.equal(await cards.locator(".kalender-bildeflate").count(),await cards.count());
        await mount.locator("[data-reset]").click();
        const weekend=mount.locator('button[data-period="weekend"]');await weekend.click();assert.equal(await weekend.getAttribute("aria-pressed"),"true");const weekendEvents=filterEvents(data.events,{today:"2026-12-13",period:"weekend",city:file==="paradisoslo.html"?"Oslo":""});assert.deepEqual(await cards.locator("h3").allTextContents(),weekendEvents.map(e=>e.title));const listButton=mount.locator('button[data-view="list"]');await listButton.click();assert.equal(await listButton.getAttribute("aria-pressed"),"true");assert.equal(await mount.locator("[data-events]").getAttribute("data-view"),"list");assert.equal(await cards.count(),weekendEvents.length);const listBounds=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));assert.ok(listBounds.width<=listBounds.viewport+4);await mount.locator('button[data-view="cards"]').click();await mount.locator('button[data-reset]').click();assert.equal(await mount.locator('select[name="period"]').inputValue(),"7");

        const categoryButton=mount.locator("[data-discovery-categories] button").first();await categoryButton.waitFor();const selectedCategory=await categoryButton.getAttribute("data-discovery-value");await categoryButton.click();assert.equal(await mount.locator('select[name="category"]').inputValue(),selectedCategory);assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",category:selectedCategory,city:file==="paradisoslo.html"?"Oslo":""}).map(e=>e.title));
        await mount.locator(".kalender-arenaer summary").click();const venueButton=mount.locator("[data-discovery-venues] button").first();const selectedVenue=await venueButton.getAttribute("data-discovery-value");await venueButton.click();assert.equal(await mount.locator('select[name="venue"]').inputValue(),selectedVenue);assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",venue:selectedVenue,city:file==="paradisoslo.html"?"Oslo":""}).map(e=>e.title));const profile=mount.locator("[data-arena-profile]");assert.ok(await profile.isVisible());assert.equal(await profile.locator("h3").textContent(),selectedVenue);const fullVenue=filterEvents(data.events,{today:"2026-12-13",period:"all",venue:selectedVenue,city:file==="paradisoslo.html"?"Oslo":""});assert.equal(await profile.locator(".arena-tall strong").first().textContent(),String(fullVenue.length));await profile.locator(".arena-alle").click();assert.equal(await cards.count(),fullVenue.length);await profile.locator(".arena-tilbake").click();assert.equal(await profile.isVisible(),false);await mount.locator('select[name="venue"]').selectOption("");
        const today=mount.locator('button[data-period="1"]');
        await today.click();
        assert.equal(await today.getAttribute("aria-pressed"),"true");
        assert.equal(await mount.locator('select[name="period"]').inputValue(),"1");
        const free=mount.locator('button[data-free]');
        await free.click();
        assert.equal(await mount.locator('select[name="priceFilter"]').inputValue(),"free");
        await free.click();
        assert.equal(await mount.locator('select[name="priceFilter"]').inputValue(),"");
        assert.equal(await page.locator(".lokal-nav [aria-current=page]").count(),1);
        await page.screenshot({path:"/tmp/paradisoslo-v2-"+label+"-"+file+".png",fullPage:false});
        
        await mount.locator('select[name="period"]').selectOption("all");
        await mount.locator('select[name="district"]').selectOption("Gamle Oslo");
        await mount.locator('select[name="category"]').selectOption("Fotball og idrett");
        const expected=filterEvents(data.events,{today:"2026-12-13",period:"all",district:"Gamle Oslo",category:"Fotball og idrett"});
        assert.ok(expected.length>0);
        assert.deepEqual(await cards.locator("h3").allTextContents(),expected.map(e=>e.title),label+" "+file+" filter");
        assert.deepEqual(await mount.locator(".kalender-dag time").evaluateAll(nodes=>nodes.map(n=>n.dateTime)),[...new Set(expected.map(e=>e.date))],label+" "+file+" dagsinndeling");
        assert.equal(await cards.locator(".kalender-dato time").count(),expected.length);
        const populated=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
        assert.ok(populated.width<=populated.viewport+4,label+" "+file+" overløp med arrangementer");
        await page.evaluate(()=>scrollTo(0,0));
        assert.equal(await cards.locator(".kalender-bildeflate").count(),await cards.count());
        await page.screenshot({path:"/tmp/paradisoslo-v2-populated-"+label+"-"+file+".png",fullPage:false});
        await mount.locator('select[name="district"]').selectOption("");
        await mount.locator('select[name="category"]').selectOption("");
        await mount.locator('input[name="query"]').fill("Museumsmandag");
        assert.equal(await cards.count(),8,label+" "+file+" Museumsmandag");
        assert.deepEqual(await cards.locator(".kalender-pris").allTextContents(),Array(8).fill("Voksen fra 220 kr"));
        await mount.locator('select[name="priceFilter"]').selectOption("free");
        assert.equal(await cards.count(),0,label+" "+file+" betalt museumsinngang ikke gratis");
        await mount.locator('select[name="priceFilter"]').selectOption("");
        await mount.locator('input[name="query"]').fill("Høstsonaten");
        assert.ok((await cards.locator(".kalender-pris").allTextContents()).includes("Pris ikke oppgitt"));
        await mount.locator('input[name="query"]').fill("zzzz-ingen-treff");
        assert.equal(await cards.count(),0);
        assert.match(await mount.locator("[data-events]").innerText(),/Ingen registrerte arrangementer/);
        const bounds=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
        assert.ok(bounds.width<=bounds.viewport+4,label+" "+file+" horisontalt overløp");
        if(file==="paradisoslo.html"){
          const districtGrid=page.locator("[data-bydel-grid]");await districtGrid.locator("button").first().waitFor();assert.equal(await districtGrid.locator("button").count(),16);const bjerke=districtGrid.locator('button[data-district-name="Bjerke"]');await bjerke.click();const districtProfile=page.locator("[data-bydel-profile]");assert.ok(await districtProfile.isVisible());assert.equal(await districtProfile.locator("h3").textContent(),"Bjerke");await districtProfile.getByRole("button",{name:"Se kulturprogram"}).click();assert.equal(await mount.locator('select[name="district"]').inputValue(),"Bjerke");assert.deepEqual(await cards.locator("h3").allTextContents(),filterEvents(data.events,{today:"2026-12-13",period:"7",district:"Bjerke",city:"Oslo"}).map(e=>e.title));await districtProfile.getByRole("button",{name:"Se lokale nyhetstips"}).click();assert.equal(await page.locator("[data-news-district]").inputValue(),"Bjerke");await districtProfile.locator(".bydel-lukk").click();assert.equal(await districtProfile.isVisible(),false);

          const n=page.locator("[data-oslo-nyheter]");
          await n.locator('[data-news-district] option[value="Søndre Nordstrand"]').waitFor({state:"attached"});
          await n.locator("[data-news-district]").selectOption("Søndre Nordstrand");
          await n.locator("[data-news-category]").selectOption("Barn og fritid");
          await n.locator("[data-news-query]").fill("juleferie");
          const expectedNews=filterNews(news.items,"Barn og fritid","Søndre Nordstrand","juleferie");
          assert.ok(expectedNews.length>0);
          assert.deepEqual(await n.locator("[data-news-list] h3").allTextContents(),expectedNews.map(e=>e.title));
          await n.locator("[data-news-query]").fill("zzzz-ingen-treff");
          assert.equal(await n.locator("[data-news-list] article").count(),0);
        }
      }
      assert.deepEqual(errors,[],label+" JavaScript-feil");
      await context.close();
      console.log(label+": begge kalenderflater, kombinerte filtre og lokalnyheter bestått");
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
