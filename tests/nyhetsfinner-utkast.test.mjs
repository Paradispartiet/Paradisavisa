import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildWorkQueue} from "../nyhetsfinner-core.mjs";
import {buildDraftPacket,draftSchema,collectExistingIds} from "../nyhetsfinner-utkast.mjs";
const register=JSON.parse(readFileSync(new URL("../redaksjon/nyhetsfinner-kandidater.json",import.meta.url)));
const time="2026-12-20T10:00:00Z";
const seed=register.candidates.find(c=>c.kind!=="mulig oppdatering"&&c.sources.length);
const setup=overrides=>({...register,candidates:[{...seed,...overrides}]});
const queue=r=>buildWorkQueue(r,{[seed.id]:"selected"},time);
const packet=(r,existing=[])=>buildDraftPacket(r,queue(r),existing,time);
test("tomt utvalg oppretter ikke utkast",()=>assert.equal(buildDraftPacket(register,buildWorkQueue(register,{},time),[],time).drafts.length,0));
test("nyhetsutkast har kildegrunnlag, tom artikkeltekst og ingen godkjenning",()=>{const r=setup({format:"nyhet"}),p=packet(r),d=p.drafts[0];assert.equal(p.schema,draftSchema);assert.equal(d.id,seed.id);assert.equal(d.godkjent,false);assert.equal(d.publisert,false);assert.equal(d.faktasjekk,"kreves");assert.deepEqual(d.writing.paragraphs,[]);assert.equal(d.writing.publicationDate,null);assert.deepEqual(d.sourceChecklist.map(s=>s.url),seed.sources);assert(d.sourceChecklist.every(s=>s.checked===false));assert.equal(p.publicationChanges,0);});
test("notis har eget tekstfelt og ufastsatt dato og utløp",()=>{const d=packet(setup({format:"notis"})).drafts[0];assert.deepEqual(d.writing,{text:"",date:null,expires:null});});
test("mulig tidligere dekning oppretter ikke nytt utkast",()=>{const p=packet(setup({kind:"mulig oppdatering"}));assert.equal(p.drafts.length,0);assert.equal(p.blocked[0].id,seed.id);});
test("kjent artikkel-ID blokkeres",()=>{const p=packet(setup({}),[seed.id]);assert.equal(p.drafts.length,0);assert.equal(p.blocked.length,1);});
test("kandidat uten kilde går til oppfølging",()=>{const p=packet(setup({sources:[]}));assert.equal(p.drafts.length,0);assert.equal(p.blocked[0].reason,"mangler direkte kilde");});
test("utdatert arbeidskø gir ingen nye utkast",()=>{const r=setup({}),p=buildDraftPacket(setup({title:"Endret"}),queue(r),[],time);assert.deepEqual(p.changed,[seed.id]);assert.equal(p.drafts.length,0);});
test("fjernet kandidat gjenopprettes ikke",()=>{const r=setup({}),p=buildDraftPacket({...r,candidates:[]},queue(r),[],time);assert.deepEqual(p.missing,[seed.id]);assert.equal(p.drafts.length,0);});
test("manipulert godkjenning avvises",()=>{const r=setup({}),q=queue(r);q.tasks[0].publisert=true;assert.throws(()=>buildDraftPacket(r,q,[],time));});
test("tittel og fakta fra arbeidsfil kan ikke overstyre registeret",()=>{const r=setup({}),q=queue(r);q.tasks[0].candidate.facts="Uverifisert påstand";const p=buildDraftPacket(r,q,[],time);assert.equal(p.drafts.length,0);assert.deepEqual(p.changed,[seed.id]);});
test("ingen mutasjon av kandidatregister eller kø",()=>{const r=setup({}),q=queue(r),before=JSON.stringify({r,q});buildDraftPacket(r,q,[],time);assert.equal(JSON.stringify({r,q}),before);});
test("ugyldig eksisterende ID-register og dato avvises",()=>{const r=setup({});assert.throws(()=>buildDraftPacket(r,queue(r),null,time));assert.throws(()=>buildDraftPacket(r,queue(r),[],"ukjent"));});

import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
const cli=fileURLToPath(new URL("../scripts/lag-nyhetsfinner-utkast.mjs",import.meta.url));
const readExisting=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const existingIds=new Set([...readExisting("../utkast/artikler.json").artikler,...readExisting("../notiser.json")].map(x=>x.id));
const cliCandidate=register.candidates.find(c=>c.kind!=="mulig oppdatering"&&c.sources.length&&!existingIds.has(c.id));
const cliRun=packet=>{
 const dir=mkdtempSync(join(tmpdir(),"nf-utkast-test-"));
 try{
  const file=join(dir,"arbeidsko.json");writeFileSync(file,JSON.stringify(packet));
  return spawnSync(process.execPath,[cli,file],{encoding:"utf8"});
 }finally{rmSync(dir,{recursive:true,force:true});}
};
test("CLI oppretter kun privat utkastspakke via stdout",()=>{const r=cliRun(buildWorkQueue(register,{[cliCandidate.id]:"selected"},time));assert.equal(r.status,0,r.stderr);const p=JSON.parse(r.stdout);assert.equal(p.drafts.length,1);assert.equal(p.drafts[0].publisert,false);});
test("CLI markerer endret kandidat med avslutningskode 2",()=>{const p=buildWorkQueue(register,{[cliCandidate.id]:"selected"},time);p.tasks[0].candidate.title+=" (testendring)";const r=cliRun(p);assert.equal(r.status,2,r.stderr);assert.deepEqual(JSON.parse(r.stdout).changed,[cliCandidate.id]);});
test("CLI avviser ugyldig arbeidsfil med avslutningskode 1",()=>{const r=cliRun(null);assert.equal(r.status,1);assert.equal(r.stdout,"");});

test("felles ID-kontroll samler og dedupliserer to registre",()=>assert.deepEqual(collectExistingIds({artikler:[{id:"a"},{id:"b"},{}]},[{id:"a"},{id:"c"},null]),["a","b","c"]));
test("felles ID-kontroll avviser manglende eller feilformede registre",()=>{assert.throws(()=>collectExistingIds(null,[]));assert.throws(()=>collectExistingIds({artikler:[]},{notiser:[]}));});
