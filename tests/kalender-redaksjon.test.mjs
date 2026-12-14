import {test} from "node:test";import assert from "node:assert/strict";import {createRequire} from "node:module";
import {hash,buildCases,approval,splitApprovals,safeLink} from "../redaksjon/kalender-redaksjon.mjs";
const require=createRequire(import.meta.url),{fingerprint}=require("../scripts/godkjenn-kalenderimport.cjs");
const today="2026-12-14",e={id:"locl:test",title:"Test",time:"18:00",price:null},fresh={...e,time:"19:00"};
const row={id:e.id,previous:e,candidate:fresh,previousHash:fingerprint(e),candidateHash:fingerprint(fresh),changes:[{field:"time",before:"18:00",after:"19:00"}]};
const fields={approved:true,district:"Frogner",organizerUrl:"https://example.org/program",reviewer:"Redaksjon",checked:today};
test("browser hash matches server canonical hash",async()=>assert.equal(await hash({b:[e,1],a:"ø"}),fingerprint({b:[e,1],a:"ø"})));
test("new and update cases are separate and duplicate IDs rejected",async()=>{const c=await buildCases({events:[{...e,id:"locl:new"}]},{changes:[row]});assert.deepEqual(c.map(x=>x.type),["new","update"]);await assert.rejects(buildCases({events:[e]},{changes:[row]}))});
test("tampered update file rejected",async()=>await assert.rejects(buildCases({events:[]},{changes:[{...row,candidate:{...fresh,time:"20:00"}}]})));
test("explicit confirmation, primary source, district and current date required",async()=>{const [c]=await buildCases({events:[e]},{changes:[]});for(const p of [{approved:false},{district:"Unknown"},{organizerUrl:"https://locl.no/event/x"},{organizerUrl:"javascript:alert(1)"},{checked:"2026-12-13"},{reviewer:""}])assert.throws(()=>approval(c,{...fields,...p},today));assert.equal(safeLink("https://user:pass@example.org"),null)});
test("export matches existing approval schema; only selected cases included",async()=>{const c=await buildCases({events:[{...e,id:"locl:new"}]},{changes:[row]});const a=approval(c[1],fields,today);assert.equal(a.previousHash,row.previousHash);assert.equal(a.candidateHash,row.candidateHash);assert.deepEqual(splitApprovals(c,new Map([[a.id,a]])),{new:[],update:[a]})});
test("editorial notes require explicit reconfirmation or removal",async()=>{const old={...e,timeNote:"Check"},x={...row,previous:old,previousHash:fingerprint(old)};const [c]=await buildCases({events:[]},{changes:[x]});assert.throws(()=>approval(c,fields,today));assert.deepEqual(approval(c,{...fields,editorialNotes:{timeNote:null}},today).editorialNotes,{timeNote:null})});

test("misleading before/after description is rejected even with valid snapshot hashes",async()=>{await assert.rejects(buildCases({events:[]},{changes:[{...row,changes:[{field:"time",before:"18:00",after:"20:00"}]}]}),/Endringsbeskrivelsen/)});
