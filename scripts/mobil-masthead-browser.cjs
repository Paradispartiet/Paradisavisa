"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = {".html":"text/html", ".css":"text/css", ".js":"text/javascript", ".json":"application/json", ".webp":"image/webp", ".png":"image/png", ".jpg":"image/jpeg", ".svg":"image/svg+xml"};
const server = http.createServer((req,res) => {
  let file = path.resolve(root, "."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
  if (!file.startsWith(root+path.sep) && file!==root) {res.writeHead(403).end();return;}
  if (file===root) file=path.join(root,"index.html");
  if (process.env.MASTHEAD_BASELINE==="1" && path.basename(file)==="avisdesign.css") file=path.join(root,"avisdesign-before.css");
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404).end();return;}
  res.writeHead(200,{"Content-Type":mime[path.extname(file).toLowerCase()]||"application/octet-stream"});
  fs.createReadStream(file).pipe(res);
});

(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port+"/";
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  try {
    for(const width of [320,360,390,430,700,820,1440]){
      const mobile=width<=700;
      const p=await browser.newPage({viewport:{width,height:844},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});
      await p.route("**/*",route=>route.request().url().startsWith(base)?route.continue():route.abort());
      await p.goto(base,{waitUntil:"domcontentloaded"});
      await p.waitForSelector(".avis-masthead .nav-toggle:visible");
      await p.waitForFunction(()=>document.querySelector(".avis-masthead .nav-toggle").getAttribute("aria-expanded")==="false");
      const measures=async()=>p.evaluate(()=>{
        const nav=document.querySelector(".avis-kategorier"), header=document.querySelector(".avis-masthead"),menu=document.querySelector(".nav-toggle");
        return {navHeight:nav.getBoundingClientRect().height,headerHeight:header.getBoundingClientRect().height,navScrollWidth:nav.scrollWidth,navWidth:nav.clientWidth,scrollLeft:nav.scrollLeft,docWidth:document.documentElement.scrollWidth,viewport:innerWidth,menu:menu.getBoundingClientRect().toJSON(),links:[...nav.querySelectorAll("a")].map(a=>({href:a.getAttribute("href"),y:a.getBoundingClientRect().top,height:a.getBoundingClientRect().height}))};
      });
      const top=await measures();
      assert.deepEqual(top.links.map(x=>x.href),["#nyhetshjul","#utenrikshjul","#forskningshjul","#kulturhjul","paradisoslo.html","#sportshjul","#debatt"]);
      if(process.env.MASTHEAD_BASELINE==="1"){console.log("BASELINE",width,top.navHeight,top.headerHeight,top.docWidth);await p.close();continue;}
      assert.ok(top.docWidth<=width+1,"document overflow "+width);
      if(mobile){
        assert.ok(top.navHeight<=46,"rail too tall "+width+" "+top.navHeight);
        assert.ok(top.links.every(x=>x.height>=44 && Math.abs(x.y-top.links[0].y)<1),"row and touch targets "+width);
        assert.ok(top.menu.height>=44 && top.menu.right<=width,"menu target "+width);
        await p.locator(".nav-toggle").tap();
      } else await p.locator(".nav-toggle").click();
      await p.waitForSelector("#avis-hovedmeny:visible");
      assert.equal(await p.locator(".nav-toggle").getAttribute("aria-expanded"),"true");
      assert.ok(await p.locator("#avis-hovedmeny a[href='index.html#utenrikshjul']").isVisible());
      await p.keyboard.press("Escape");
      assert.equal(await p.locator(".nav-toggle").getAttribute("aria-expanded"),"false");
      if(mobile){
        const last=p.locator(".avis-kategorier a[href='#debatt']");
        await last.focus();
        if(top.navScrollWidth>top.navWidth+1)assert.ok((await measures()).scrollLeft>0,"last link focus scrolls rail "+width);
        await last.tap();
        await p.waitForFunction(()=>location.hash==="#debatt");
      }
      await p.evaluate(()=>window.scrollTo(0,300));
      await p.waitForFunction(()=>document.querySelector(".avis-masthead").classList.contains("avis-rullet"));
      const scrolled=await measures();
      if(mobile)assert.ok(scrolled.navHeight<=46&&scrolled.headerHeight<150,"sticky header too deep "+width+" "+scrolled.headerHeight);
      if(width===390||width===1440){fs.mkdirSync(path.join(root,"qa-screenshots"),{recursive:true});await p.screenshot({path:path.join(root,"qa-screenshots","mobil-masthead-"+width+".png")});}
      console.log("PASS",width,"nav",top.navHeight,"header",top.headerHeight,"scrolled",scrolled.headerHeight,"scrollable",top.navScrollWidth>top.navWidth);
      await p.close();
    }
  } finally {await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
