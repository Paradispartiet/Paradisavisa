"use strict";
const fs=require("node:fs"),path=require("node:path");
const {publicEvents}=require("../kulturkalender.js");
// Public integration projection. Never use the raw editorial register as a public feed.
function exportPublicCalendar(register){
 if(register?.version!==1||typeof register.coverage!=="string"||typeof register.checked!=="string"||!Array.isArray(register.categories)||!Array.isArray(register.events))throw Error("Invalid calendar register");
 const ids=new Set();
 for(const e of register.events){if(typeof e?.id!=="string"||!e.id||ids.has(e.id))throw Error("Invalid or duplicate calendar ID");ids.add(e.id)}
 return {version:register.version,coverage:register.coverage,checked:register.checked,categories:[...register.categories],events:publicEvents(register.events).map(({publicationStatus,publicationNote,...event})=>event)};
}
module.exports={exportPublicCalendar};
if(require.main===module){
 try{
  const args=process.argv.slice(2),mode=args[0];
  const input=path.resolve(__dirname,"../data/kulturkalender.json");
  const snapshot=path.resolve(__dirname,"../data/kulturkalender-offentlig.json");
  const generate=file=>JSON.stringify(exportPublicCalendar(JSON.parse(fs.readFileSync(file,"utf8"))),null,2)+"\n";
  if(mode==="--sync"||mode==="--check"){
   if(args.length!==1)throw Error("Usage: node scripts/eksporter-kulturkalender.cjs [--sync | --check | register.json]");
   const expected=generate(input);
   if(mode==="--sync"){
    const temp=snapshot+".tmp-"+process.pid;
    try{fs.writeFileSync(temp,expected,{encoding:"utf8",flag:"wx"});fs.renameSync(temp,snapshot)}
    finally{if(fs.existsSync(temp))fs.unlinkSync(temp)}
   }else if(fs.readFileSync(snapshot,"utf8")!==expected){
    throw Error("Public snapshot is out of sync; run node scripts/eksporter-kulturkalender.cjs --sync");
   }
   process.stdout.write("Public snapshot "+(mode==="--sync"?"updated":"verified")+"\n");
  }else{
   if(args.length>1||mode?.startsWith("--"))throw Error("Usage: node scripts/eksporter-kulturkalender.cjs [--sync | --check | register.json]");
   process.stdout.write(generate(mode||input));
  }
 }catch(e){console.error(e.message);process.exitCode=1}
}
