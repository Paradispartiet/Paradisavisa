import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import {filterEntries,analysisPacket} from "../kategoriatlas.mjs";const data=JSON.parse(fs.readFileSync(new URL("../kategoriatlas-data.json",import.meta.url),"utf8"));test("reference provenance and article existence",()=>{assert.equal(data.length,4);for(const a of data)for(const e of a.entries){const feed=JSON.parse(fs.readFileSync(new URL("../"+e.source,import.meta.url),"utf8"));assert.ok(feed.some(x=>x.url===e.url&&x.title===e.title&&x.date===e.date));assert.ok(fs.existsSync(new URL("../"+e.url,import.meta.url)));}});test("filter and export",()=>{const a=data.find(x=>x.id==="sportsstatistikk");assert.equal(filterEntries(a.entries,"","Fotball").length,5);assert.equal(filterEntries(a.entries,"KLÆBO").length,1);const p=analysisPacket(a,a.entries);assert.equal(p.status,"source_references_only");assert.equal(p.sources.length,8);assert.ok(p.sources.every(s=>s.url.startsWith("https://")));});

test("atlaslenker er kompakt sekundær navigasjon kun på forsiden",()=>{
  const read=p=>fs.readFileSync(new URL("../"+p,import.meta.url),"utf8");
  const front=read("index.html");
  const pairs=[["nyheter.html#innenriks","samfunnsatlas.html"],["nyheter.html#utenriks","konfliktatlas.html"],["kultur.html","kunstatlas.html"],["sport.html","sportsstatistikk.html"]];
  const groups=[...front.matchAll(/<div class="avis-seksjonslenker">([\s\S]*?)<\/div>/g)].map(m=>m[1]);
  const atlasGroups=groups.filter(group=>group.includes('class="avis-atlaslenke"'));
  assert.equal(atlasGroups.length,4);
  const otherGroups=groups.filter(group=>!group.includes('class="avis-atlaslenke"'));
  assert.ok(otherGroups.length<=1,"Only the separate research archive may add a non-atlas navigation group");
  for(const group of otherGroups){
    assert.ok(group.includes('class="avis-seksjonslenke" href="forskning.html"'));
    assert.ok(fs.existsSync(new URL("../forskning.html",import.meta.url)));
  }
  for(const [archive,atlas] of pairs){
    const matches=groups.filter(group=>group.includes('class="avis-seksjonslenke" href="'+archive+'"'));
    assert.equal(matches.length,1);
    assert.ok(matches[0].indexOf('class="avis-atlaslenke" href="'+atlas+'"')>matches[0].indexOf('class="avis-seksjonslenke"'));
    assert.ok(fs.existsSync(new URL("../"+atlas,import.meta.url)));
  }
  assert.doesNotMatch(front,/class="atlas-link"|Bakgrunn og statistikk/);
  for(const p of ["nyheter.html","kultur.html","sport.html"]){
    const page=read(p);
    assert.doesNotMatch(page,/class="atlas-link"|class="avis-atlaslenke"/);
    for(const [,atlas] of pairs)assert.ok(!page.includes('href="'+atlas+'"'));
  }
});
