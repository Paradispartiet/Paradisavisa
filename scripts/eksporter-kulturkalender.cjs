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
  if(process.argv.length>3)throw Error("Usage: node scripts/eksporter-kulturkalender.cjs [register.json]");
  const input=process.argv[2]||path.resolve(__dirname,"../data/kulturkalender.json");
  const result=exportPublicCalendar(JSON.parse(fs.readFileSync(input,"utf8")));
  process.stdout.write(JSON.stringify(result,null,2)+"\n");
 }catch(e){console.error(e.message);process.exitCode=1}
}
