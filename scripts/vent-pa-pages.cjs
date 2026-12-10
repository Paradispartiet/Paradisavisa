"use strict";
const PAGE_PATH = "dynamic/pages/pages-build-deployment";
const PAGE_NAME = "pages build and deployment";
const WAIT_MS = 70 * 60 * 1000;
const INTERVAL_MS = 30 * 1000;
function decide(runs,sha){
  const matches=runs.filter(r=>r.head_sha===sha&&r.head_branch==="main"&&(r.path===PAGE_PATH||r.name===PAGE_NAME));
  matches.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)||b.id-a.id);
  const run=matches[0];
  if(!run)return {state:"waiting",reason:"Ingen Pages-jobb registrert for denne commit ennå"};
  if(run.status!=="completed")return {state:"waiting",reason:"Pages-jobb "+run.id+": "+run.status};
  if(run.conclusion==="success")return {state:"ready",reason:"Pages-jobb "+run.id+" bestått"};
  return {state:"failed",reason:"Pages-jobb "+run.id+" avsluttet med "+run.conclusion};
}
async function waitForPages({getRuns,sha,now=Date.now,sleep=ms=>new Promise(r=>setTimeout(r,ms)),limit=WAIT_MS,interval=INTERVAL_MS,log=console.log}){
  const end=now()+limit;
  while(true){
    const result=decide(await getRuns(),sha);
    log(result.reason);
    if(result.state==="ready")return;
    if(result.state==="failed")throw Error(result.reason);
    if(now()>=end)throw Error("Pages-utrulling ikke fullført innen kontrollens tidsgrense; offentlig paritet er ikke verifisert");
    await sleep(Math.min(interval,Math.max(0,end-now())));
  }
}
async function main(){
  const repo=process.env.GITHUB_REPOSITORY,sha=process.env.GITHUB_SHA,token=process.env.GH_TOKEN;
  if(!repo||! /^[\w.-]+\/[\w.-]+$/.test(repo)||!sha||! /^[a-f0-9]{40}$/.test(sha)||!token)throw Error("Manglende GitHub-kontekst");
  const url=new URL("https://api.github.com/repos/"+repo+"/actions/runs");
  url.searchParams.set("head_sha",sha);
  url.searchParams.set("per_page","100");
  await waitForPages({sha,getRuns:async()=>{
    const response=await fetch(url,{headers:{Authorization:"Bearer "+token,Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"},signal:AbortSignal.timeout(20000)});
    if(!response.ok)throw Error("Kunne ikke kontrollere Pages-jobb: HTTP "+response.status);
    const data=await response.json();
    if(!Array.isArray(data.workflow_runs))throw Error("Ugyldig Actions-svar");
    return data.workflow_runs;
  }});
}
module.exports={decide,waitForPages};
if(require.main===module)main().catch(e=>{console.error(e.message);process.exitCode=1;});
