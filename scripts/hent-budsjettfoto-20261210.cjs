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
    await candidates.nth(actions[0].i).click({timeout:15000});
    // The public format dialog contains three independent checkboxes.
    const medium=page.getByText(/Medium\s*\(JPG\)\s*\(1920\s*x\s*1281\)/i).filter({visible:true});
    await medium.waitFor({state:"visible",timeout:10000});
    if(await medium.count()!==1)throw Error("No unique medium format label");
    let dialog=medium;
    for(let i=0;i<8;i++){
      const t=await dialog.innerText().catch(()=> "");
      if(t.includes("Velg formater")&&t.includes("Beskjær")&&await dialog.locator('input[type="checkbox"]').count()===3)break;
      dialog=dialog.locator("..");
    }
    const boxes=dialog.locator('input[type="checkbox"]');
    if(await boxes.count()!==3)throw Error("Cannot isolate format dialog");
    const labels=await boxes.evaluateAll(es=>es.map(el=>({checked:el.checked,label:[...el.labels||[]].map(l=>l.textContent.trim()).join(" ")||el.parentElement.textContent.trim()})));
    result.formats=labels;
    const mi=labels.findIndex(x=>/Medium\s*\(JPG\).*1920\s*x\s*1281/i.test(x.label));
    if(mi<0||!labels.some(x=>/^Original/i.test(x.label))||!labels.some(x=>/^Liten/i.test(x.label)))throw Error("Format labels not verified");
    // The native inputs are hidden. Click their visible associated labels.
    for(const i of [mi,...[0,1,2].filter(i=>i!==mi)]){
      if(await boxes.nth(i).isChecked()===(i===mi))continue;
      const id=await boxes.nth(i).getAttribute("id");
      if(!id||!/^[A-Za-z0-9_-]+$/.test(id))throw Error("Unexpected checkbox id");
      const label=dialog.locator('label[for="'+id+'"]').filter({visible:true});
      if(await label.count()===1){
        await label.click({timeout:7000});
      }else{
        const exactLabel=dialog.getByText(labels[i].label,{exact:true}).filter({visible:true});
        if(await exactLabel.count()!==1)throw Error("No unique visible format label");
        await exactLabel.click({timeout:7000});
      }
      if(await boxes.nth(i).isChecked()!==(i===mi))throw Error("Visible label did not change format selection: "+labels[i].label);
    }
    for(let i=0;i<3;i++)if(await boxes.nth(i).isChecked()!==(i===mi))throw Error("Unexpected format selection");
    const download=dialog.getByText("Last ned",{exact:true}).filter({visible:true});
    if(await download.count()!==1)throw Error("No unique final download control");
    const evt=page.waitForEvent("download",{timeout:45000}).catch(()=>null);
    await download.click({timeout:7000});
    const file=await evt;
    if(!file)throw Error("Final public download did not complete");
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
