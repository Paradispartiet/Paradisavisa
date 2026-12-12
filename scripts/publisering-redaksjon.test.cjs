"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const path=require("node:path");
const src=fs.readFileSync(path.join(__dirname,"verifiser-publisering.cjs"),"utf8");
const block=src.slice(src.indexOf("let candidates;"),src.indexOf("if (candidates.length"));
const editorial=JSON.parse(src.match(/const mandatoryEditorial = (\[[^\n]+\]);/)[1]);
function execute(missing,omitted){
 let failure=null;
 const sandbox={required:editorial,changed:[],mandatoryEditorial:editorial,
 fs:{existsSync:f=>f!==missing,statSync:()=>({isFile:()=>true})},
 selectCandidates:()=>editorial.filter(f=>f!==omitted),
 console:{error:m=>{failure=m}},process:{exit:n=>{throw Error("exit "+n)}}};
 try{vm.runInNewContext(block,sandbox)}catch(e){assert.equal(e.message,"exit 1")}
 return failure;
}
test("alle 17 redaksjonelle filer inngår i kontrollen",()=>{assert.equal(editorial.length,17);assert.equal(new Set(editorial).size,17);assert.equal(execute(),null)});
for(const file of editorial){
 test("avvis manglende fil: "+file,()=>assert.match(execute(file),/Obligatorisk redaksjonell fil/));
 test("avvis utelatt fil: "+file,()=>assert.match(execute(undefined,file),/Obligatorisk redaksjonell fil/));
}
