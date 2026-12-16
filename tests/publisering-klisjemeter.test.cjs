"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const {mandatory,mandatoryAtlas,selectCandidates}=require("../scripts/publisering-klisjemeter.cjs");
const fake=(missing=[],size=10,dirs=[])=>({existsSync:p=>!missing.includes(p),statSync:p=>({isFile:()=>!dirs.includes(p),size})});
test("all 19 mandatory public files exist in repository",()=>{assert.equal(mandatory.length,19);assert.deepEqual(selectCandidates([],[]),mandatory);for(const p of mandatory)assert.ok(fs.statSync(p).isFile())});
test("language page, timeline and both source snapshots are always selected",()=>{const selected=selectCandidates(["index.html"],[],fake());for(const p of ["sprak.html","klisjemeter/timeline.json","klisjemeter/timeline-aha-sources-v27.json","klisjemeter/timeline-aha-sources-v28.json"])assert.ok(selected.includes(p))});
test("mandatory missing file fails closed",()=>{for(const p of mandatory)assert.throws(()=>selectCandidates([],[],fake([p])),/Obligatorisk Klisjemeter-fil mangler/)});
test("directory cannot stand in for mandatory file",()=>assert.throws(()=>selectCandidates([],[],fake([],10,["klisjemeter/timeline.json"])),/Obligatorisk/));
test("mandatory files are never skipped by size cap",()=>assert.deepEqual(selectCandidates(["large.json"],[],fake([],2_000_001)),mandatory));
test("changed public files retained and deduplicated",()=>{const selected=selectCandidates(["index.html"],["index.html","klisjemeter/timeline.json","new.json"],fake());assert.equal(selected.filter(x=>x==="klisjemeter/timeline.json").length,1);assert.equal(selected.filter(x=>x==="index.html").length,1);assert.ok(selected.includes("new.json"))});
test("unrelated filtered paths and missing optional files stay excluded",()=>assert.deepEqual(selectCandidates([],[".github/foo.json","scripts/test.js","node_modules/dep.js","README.md","missing.json"],fake(["missing.json"])),mandatory));

test("V44 alle obligatoriske atlasfiler finnes og inkluderes også uten endringsliste",()=>{assert.equal(mandatoryAtlas.length,19);assert.equal(new Set(mandatoryAtlas).size,19);const selected=selectCandidates([],[],fs,mandatoryAtlas);for(const p of mandatoryAtlas){assert.ok(fs.statSync(p).isFile());assert.ok(selected.includes(p));}});
test("V44 atlasmoduler og store registre kan ikke hoppes over",()=>{const selected=selectCandidates([],[],fake([],2_000_001),mandatoryAtlas);for(const p of mandatoryAtlas)assert.ok(selected.includes(p));});
test("V44 manglende atlasfiler eller kataloger stopper publisering",()=>{for(const p of mandatoryAtlas){assert.throws(()=>selectCandidates([],[],fake([p]),mandatoryAtlas),/Obligatorisk atlasfil mangler/);assert.throws(()=>selectCandidates([],[],fake([],10,[p]),mandatoryAtlas),/Obligatorisk atlasfil mangler/);}});
