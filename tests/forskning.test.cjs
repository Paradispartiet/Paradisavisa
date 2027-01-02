"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");
const fixture={title:"Testartikkel",excerpt:"En kildebelagt analyse.",url:"artikler/2026-12-19-test.html",image:"Bilder/Artikler/2026-12-19-test.webp",date:"2026-12-19",forskningstype:"analyse",forskningsid:"aha-test"};
function element(tag){
 return {tag,children:[],style:{},dataset:{},textContent:"",className:"",appendChild(x){this.children.push(x);return x},replaceChildren(...rows){this.children=rows},setAttribute(){},classList:{contains(){return false}}};
}
function context(rows,fail=false){
 const grid=element("div"),archive=element("div"),status=element("p");
 grid.closest=()=>({querySelector:()=>status});
 archive.dataset.artikkelkategori="forskning";
 const doc={addEventListener(){},getElementById:id=>id==="forskningshjul-grid"?grid:null,querySelectorAll:()=>[archive],createElement:element,body:element("body")};
 const c=vm.createContext({document:doc,window:{addEventListener(){}},location:{href:"https://example.test/index.html"},URL,console:{error(){}},fetch:async()=>({ok:!fail,json:async()=>rows})});
 vm.runInContext(read("script.js"),c);
 return {c,grid,archive,status};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
test("Meny og arkiv bruker samme forskningsinnganger",()=>{
 const menu=s=>s.match(/<nav id="avis-hovedmeny"[\s\S]*?<\/nav>/)[0];
 const home=read("index.html"),header=read("header.html");
 assert.equal(menu(home),menu(header));
 assert.match(home,/id="forskningshjul-grid"/);
 assert.match(menu(home),/href="forskning.html"/);
 assert.match(menu(home),/href="index.html#forskningshjul"/);
 assert.match(read("forskning.html"),/data-artikkelkategori="forskning"/);
 assert.ok(Array.isArray(JSON.parse(read("Forskningshjul.json"))));
});
for(const mode of ["empty","valid","error"]){
 test("Forside og arkiv: "+mode,async()=>{
  const rows=mode==="valid"?[fixture,{...fixture,url:"utkast/test.html"},{...fixture,date:"2026-02-31"},{...fixture,forskningstype:"toString"},{...fixture,forskningsid:""},{...fixture,excerpt:""},{...fixture,image:"https://example.test/a.webp"}]:[];
  const {c,grid,archive,status}=context(rows,mode==="error");
  await vm.runInContext("loadForskningshjul();",c);vm.runInContext("loadCategoryArchive();",c);await settle();
  if(mode==="valid"){
   for(const container of [grid,archive]){
    const cards=container.children.filter(x=>x.className==="hjul-card");
    assert.equal(cards.length,1);
    assert.equal(cards[0].children.find(x=>x.className==="forskningsmerke").textContent,"Forskningsanalyse");
   }
  }else{
   assert.equal(grid.children.length,1);assert.equal(archive.children.length,1);
   assert.match(grid.children[0].textContent,mode==="empty"?/Ingen publiserte saker/:/kunne ikke lastes/);
   assert.match(archive.children[0].textContent,mode==="empty"?/Ingen publiserte forskningsartikler/:/kunne ikke lastes/);
   assert.equal(status.textContent,"");
  }
 });
}
test("SoMe: nye forskningssaker registreres én gang, ikke ved flytting",()=>{
 const {diffFeeds}=require("../scripts/some-pakke.cjs");
 const reader=p=>p.endsWith(".html")?"<html><figcaption>Test</figcaption></html>":Buffer.from("test");
 const first=diffFeeds({},{"Forskningshjul.json":[fixture]},reader);
 assert.equal(first.length,1);assert.equal(first[0].category,"Forskning");
 assert.equal(diffFeeds({"Kulturhjul.json":[fixture]},{"Forskningshjul.json":[fixture]},reader).length,0);
});

test("Forskningsessay vises med riktig merke uten å godta ukjente typer",async()=>{
 const essay={...fixture,forskningstype:"essay"};
 const {c,grid,archive}=context([essay,{...fixture,forskningstype:"ukjent"}]);
 await vm.runInContext("loadForskningshjul();",c);vm.runInContext("loadCategoryArchive();",c);await settle();
 for(const container of [grid,archive]){const cards=container.children.filter(x=>x.className==="hjul-card");assert.equal(cards.length,1);assert.equal(cards[0].children.find(x=>x.className==="forskningsmerke").textContent,"Forskningsessay");}
});
