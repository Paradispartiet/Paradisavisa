"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const {mandatory,mandatoryAtlas,allMandatory,selectCandidates}=require("../scripts/publisering-klisjemeter.cjs");
const fake=(missing=[],size=10,dirs=[])=>({existsSync:p=>!missing.includes(p),statSync:p=>({isFile:()=>!dirs.includes(p),size})});
test("all 19 mandatory public files exist in repository",()=>{assert.equal(mandatory.length,19);assert.deepEqual(selectCandidates([],[]),allMandatory);for(const p of mandatory)assert.ok(fs.statSync(p).isFile())});
test("language page, timeline and both source snapshots are always selected",()=>{const selected=selectCandidates(["index.html"],[],fake());for(const p of ["sprak.html","klisjemeter/timeline.json","klisjemeter/timeline-aha-sources-v27.json","klisjemeter/timeline-aha-sources-v28.json"])assert.ok(selected.includes(p))});
test("mandatory missing file fails closed",()=>{for(const p of mandatory)assert.throws(()=>selectCandidates([],[],fake([p])),/Obligatorisk Klisjemeter-fil mangler/)});
test("directory cannot stand in for mandatory file",()=>assert.throws(()=>selectCandidates([],[],fake([],10,["klisjemeter/timeline.json"])),/Obligatorisk/));
test("mandatory files are never skipped by size cap",()=>assert.deepEqual(selectCandidates(["large.json"],[],fake([],2_000_001)),allMandatory));
test("changed public files retained and deduplicated",()=>{const selected=selectCandidates(["index.html"],["index.html","klisjemeter/timeline.json","new.json"],fake());assert.equal(selected.filter(x=>x==="klisjemeter/timeline.json").length,1);assert.equal(selected.filter(x=>x==="index.html").length,1);assert.ok(selected.includes("new.json"))});
test("unrelated filtered paths and missing optional files stay excluded",()=>assert.deepEqual(selectCandidates([],[".github/foo.json","scripts/test.js","node_modules/dep.js","README.md","missing.json"],fake(["missing.json"])),allMandatory));

test("V56 27 obligatoriske atlasfiler finnes og inngår uten endringsliste",()=>{assert.equal(mandatoryAtlas.length,27);assert.equal(new Set(allMandatory).size,46);for(const p of mandatoryAtlas){assert.ok(fs.statSync(p).isFile(),p);assert.ok(selectCandidates([],[],fake([],3_000_000)).includes(p),p)}});
test("V56 alle atlasfiler må finnes som faktiske filer",()=>{for(const p of mandatoryAtlas){assert.throws(()=>selectCandidates([],[],fake([p])),/Obligatorisk Kategoriatlas-fil mangler/);assert.throws(()=>selectCandidates([],[],fake([],10,[p])),/Obligatorisk Kategoriatlas-fil mangler/)}});
test("V56 kun eksplisitte offentlige skript unntas fra filteret",()=>{const files=selectCandidates([],["scripts/private-test.mjs","tests/example.json","kategoriatlas-statistikk.json","kategoriatlas.mjs"],fake());assert.equal(files.filter(p=>p==="kategoriatlas.mjs").length,1);assert.ok(files.includes("scripts/atlas-source-hash.mjs"));assert.ok(!files.includes("scripts/private-test.mjs"))});
