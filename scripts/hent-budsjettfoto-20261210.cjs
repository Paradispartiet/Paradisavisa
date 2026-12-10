"use strict";
// Use the public, visible archive UI, not private or guessed download endpoints.
const {chromium}=require("playwright");
const fs=require("node:fs"),path=require("node:path");
const out=path.resolve("qa-budsjettfoto");
const origin="https://mediearkiv.stortinget.no/1516303/Search/?c=68593";
const codes=["STT-23981","STT-23982"];
fs.mkdirSync(out,{recursive:true});
async function main(){
 const browser=await chromium.launch({headless:true});
 const records=[];
 try{
  const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});
  const page=await context.newPage();
  for(const code of codes){
   const result={code,success:false};
   try{
    await page.goto(origin,{waitUntil:"domcontentloaded",timeout:45000});
    if(!page.url().startsWith("https://mediearkiv.stortinget.no/"))throw Error("Unexpected origin");
    const exact=page.getByText(code,{exact:true});
    await exact.first().waitFor({state:"attached",timeout:12000});
    let target;
    for(const loc of await exact.all()){
      let candidate=loc;
      for(let depth=0;depth<9;depth++){
       const t=await candidate.textContent().catch(()=> "");
       if(t&&t.includes(code)&&[...new Set(t.match(/STT-\d{5}/g)||[])].every(other=>other===code)&&t.includes("Last ned fil")){
        target=candidate;break;
       }
       candidate=candidate.locator("..");
      }
      if(target)break;
    }
    if(!target)throw Error("Could not isolate exact image record");
    // Archive repeats labels inside controls. Select only actual clickable elements
    // in the isolated record, and record diagnostic metadata if none is unique.
    await target.scrollIntoViewIfNeeded({timeout:7000});
    await target.hover({timeout:7000}).catch(()=>null);
    const candidates=target.locator('button, a, [role="button"], [title], [aria-label]');
    const details=await candidates.evaluateAll(elements=>elements.map((el,i)=>({i,tag:el.tagName,role:el.getAttribute("role"),title:el.getAttribute("title"),aria:el.getAttribute("aria-label"),text:(el.innerText||"").trim().slice(0,100),visible:!!(el.getBoundingClientRect().width&&el.getBoundingClientRect().height&&getComputedStyle(el).visibility!=="hidden")})));
    const actions=details.filter(x=>x.visible&&(/^(Last ned fil)(?:\s+Last ned fil)?$/i.test(x.text)||x.title==="Last ned fil"||x.aria==="Last ned fil")&&(x.tag==="A"||x.tag==="BUTTON"||x.role==="button"));
    result.controls=details.filter(x=>/Last ned|download/i.test([x.title,x.aria,x.text].join(" "))).slice(0,20);
    if(actions.length!==1)throw Error("No unique visible clickable download control: "+actions.length);
    await candidates.nth(actions[0].i).click({timeout:7000});
    const medium=page.getByText(/Medium\s*\(JPG\).*1920\s*x\s*1281/i).filter({visible:true});
    if(await medium.count()!==1)throw Error("No unique medium download option");
    const evt=page.waitForEvent("download",{timeout:15000}).catch(()=>null);
    await medium.click({timeout:7000});
    let file=await Promise.race([evt,new Promise(r=>setTimeout(()=>r(null),2000))]);
    if(!file){
      const dialog=page.getByRole("dialog").filter({visible:true});
      if(await dialog.count()===1){
       const btn=dialog.getByRole("button",{name:/^(Last ned|Last ned fil)$/i});
       if(await btn.count()===1)await btn.click({timeout:5000});
      }
      file=await evt;
    }
    if(!file)throw Error("Public medium download did not complete");
    await file.saveAs(path.join(out,code+".jpg"));
    result.success=true;
   }catch(error){result.error=String(error.message).slice(0,500);await page.screenshot({path:path.join(out,code+"-diagnose.png")}).catch(()=>null);}
   records.push(result);
   if(result.success)break;
  }
 }finally{
  await browser.close();
  fs.writeFileSync(path.join(out,"download-report.json"),JSON.stringify(records,null,2)+"\n");
 }
 if(!records.some(r=>r.success))process.exitCode=1;
}
main().catch(e=>{console.error(String(e.message).slice(0,500));process.exitCode=1;});
