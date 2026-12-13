"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {createMatcher}=require("../klisjemeter/ahaKlisjebibliotek.js");
const {measure,safeHttps}=require("../klisjemeter/measure.js");
const registerPath=path.join(__dirname,"../klisjemeter/register.json");
const readRegister=()=>{const b=fs.readFileSync(registerPath);return {data:JSON.parse(b),blob:crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex")};};
function run(input){
 const fail=()=>{throw Error("Ugyldig måleinput.");};
 if(!input||typeof input!=="object"||!safeHttps(input.url)||typeof input.medium!=="string"||!input.medium.trim()||input.medium.length>120||!["Leder","Kommentar"].includes(input.genre))fail();
 const {data,blob}=readRegister(),matcher=createMatcher(data.entries);
 const fields={};
 for(const k of ["editorial","quotes","headline"]){
  const parts=input[k];
  if(!Array.isArray(parts)||parts.length>500||parts.some(p=>typeof p!=="string"||!p.trim()||/[\r\n]/u.test(p))||parts.reduce((n,p)=>n+p.length,0)>50000)fail();
  if((k==="editorial"&&!parts.length)||(k==="headline"&&parts.length!==1))fail();
  const results=parts.map(p=>measure(p,matcher));
  fields[k]={words:results.reduce((n,r)=>n+r.words,0),segments:parts.length,candidates:results.flatMap((r,i)=>r.hits.map(h=>({entry_id:h.entry_id,segment:i+1})))};
 }
 if(!fields.editorial.words)fail();
 const u=new URL(safeHttps(input.url));u.hash="";
 return {register_revision:data.revision,register_blob:blob,method:"local-engine-manual-segments-v1",article:{url:u.href,medium:input.medium.trim(),genre:input.genre,status:"candidate_measurement",confirmed_editorial:null,...fields}};
}
if(require.main===module){try{const input=fs.readFileSync(0);if(input.length>700000)throw Error("Måleinput for stor.");process.stdout.write(JSON.stringify(run(JSON.parse(input.toString("utf8"))),null,2)+"\n");}catch{process.stderr.write("Måling avvist: ugyldig input eller register.\n");process.exitCode=1;}}
module.exports={run};
