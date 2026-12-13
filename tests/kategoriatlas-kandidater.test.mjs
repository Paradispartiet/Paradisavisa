import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
import {validateCandidates,selectCandidates} from "../kategoriatlas-kandidater.mjs";
const read=p=>JSON.parse(fs.readFileSync(new URL("../"+p,import.meta.url),"utf8"));
const reg=read("kategoriatlas-kandidater.json"),refs=read("kategoriatlas-data.json");
test("all candidate links, sources and article provenance are valid",()=>{validateCandidates(reg,refs);assert.ok(reg.candidates.length>=10);for(const c of reg.candidates)assert.ok(fs.existsSync(new URL("../"+c.related_article.url,import.meta.url)));});
test("candidates remain distinct from approved records and AHA output",()=>{assert.equal(selectCandidates(reg,"samfunnsatlas","KPI").length,3);assert.ok(reg.candidates.every(c=>c.aha_analysis==="not_run"));for(const changes of [{status:"approved"},{aha_analysis:"completed"},{sources:[]},{related_candidates:["unknown"]}]){const copy=structuredClone(reg);Object.assign(copy.candidates[0],changes);assert.throws(()=>validateCandidates(copy,refs));}});
