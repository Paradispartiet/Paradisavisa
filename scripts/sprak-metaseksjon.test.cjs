"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root,file),"utf8");
const sources = ["Kulturhjul.json","kommentarer.json","Nyhetshjul.json","Nyhetshjul2.json","Forskningshjul.json"];
const script=read("script.js");
const loader=script.slice(script.indexOf("function loadArticleFeed("),script.indexOf("/* ---------- Debatt ---------- */"));
const all=sources.flatMap(name=>JSON.parse(read(name)));
test("Språkarkivet henter alle merkede publiserte språkartikler og ingen andre",async()=>{
  const shown=[];
  const grid={replaceChildren(...cards){shown.splice(0,shown.length,...cards)},appendChild(card){shown.push(card)}};
  const fetched=[];
  const context=vm.createContext({
    document:{getElementById:id=>id==="sprakartikler-grid"?grid:null,body:{classList:{contains:()=>false}}},
    fetch:async name=>{fetched.push(name);return {ok:true,json:async()=>JSON.parse(read(name))}},
    buildArticleCard:item=>item,displayFreshness:()=>{}, isResearchArticle:()=>true, console
  });
  await vm.runInContext(loader+"\nloadSprakartikler()",context);
  assert.deepEqual(fetched,sources);
  const expected=[...new Set(all.filter(item=>item.seksjon==="sprak"&&/^artikler\/[a-z0-9-]+\.html$/.test(item.url)).map(item=>item.url))].sort();
  assert.deepEqual(shown.map(x=>x.url).sort(),expected);
  assert.ok(expected.length>=11);
  assert.ok(expected.includes('artikler/2027-01-01-benket.html'));
  const comments=JSON.parse(read("kommentarer.json")).filter(x=>x.seksjon==="sprak");
  assert.ok(comments.every(x=>expected.includes(x.url)));
  assert.ok(expected.every(file=>fs.existsSync(path.join(root,file))));
});
test("Språkfunn har unike AHA-ID-er og kildeversjon; artikler står før verktøy",()=>{
  const html=read("sprak.html");
  const ids=[...html.matchAll(/data-aha-id="([^"]+)"/g)].map(x=>x[1]);
  assert.ok(ids.length>=14);
  assert.equal(new Set(ids).size,ids.length);
  for(const prefix of ["sp-","kl-","kap-","general:"])assert.ok(ids.some(id=>id.startsWith(prefix)));
  const cards=[...html.matchAll(/<article class="sprak-funn"[^>]*>([\s\S]*?)<\/article>/g)];
  assert.equal(cards.length,ids.length);
  for(const [,card] of cards)assert.match(card,/https:\/\/github\.com\/EchoNetAHA\/AHA-EchoNet\/blob\/[0-9a-f]{40}\//);
  assert.ok(html.indexOf('id="sprakartikler-grid"')<html.indexOf('id="sprak-klisjemeter"'));
});
