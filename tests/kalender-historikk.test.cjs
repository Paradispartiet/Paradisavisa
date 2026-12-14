"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {sourceChanges}=require("../scripts/kalender-kildeendringer.cjs");
const {proposeUpdates}=require("../scripts/godkjenn-kalenderoppdateringer.cjs");
const {validateHistory}=require("../scripts/kalender-historikk.cjs");
const today="2026-12-14",baseHistory={version:1,entries:[]};
const e={id:"locl:test",title:"Test",venue:"Scene",city:"Oslo",date:"2026-12-15",time:"18:00",category:"Musikk",source:"Locl",url:"https://locl.no/event/test",status:"planlagt",price:null,district:"Frogner"};
const baseRegister={categories:["Musikk"],events:[e]};
const options={baseRegister,baseHistory};
function change(r,h,patch){const fresh={...r.events[0],...patch};const report=sourceChanges(r,{checked:today,generatedAt:"2026-12-14T09:00:00Z",events:[fresh],rejected:[]});const x=report.changes[0];return proposeUpdates(r,report,[{id:x.id,previousHash:x.previousHash,candidateHash:x.candidateHash,approved:true,district:"Frogner",organizerUrl:"https://example.org/program",reviewer:"Testredaksjon",checked:today}],h,{today})}
const one=change(baseRegister,baseHistory,{time:"19:00"});
const two=change(one.register,one.history,{status:"avlyst"});
test("empty initial history validates against existing register",()=>assert.deepEqual(validateHistory(baseRegister,baseHistory,options),{events:1,historyEntries:0,trackedEvents:0}));
test("valid chained updates validate and preserve append-only prefix",()=>{assert.equal(validateHistory(two.register,two.history,options).historyEntries,2);assert.equal(validateHistory(two.register,two.history,{baseRegister:one.register,baseHistory:one.history}).historyEntries,2)});
test("altered before, candidate or after snapshots fail hash verification",()=>{for(const key of ["previous","candidate","next"]){const h=structuredClone(one.history);h.entries[0][key].time="22:00";assert.throws(()=>validateHistory(one.register,h),/fingerprint/)}});
test("removing or rewriting existing history is rejected",()=>{assert.throws(()=>validateHistory(one.register,baseHistory,{baseRegister:one.register,baseHistory:one.history}),/append-only/);const h=structuredClone(one.history);h.entries[0].reviewer="Other";assert.throws(()=>validateHistory(one.register,h))});
test("register divergence and unrecorded updates are rejected",()=>{assert.throws(()=>validateHistory(baseRegister,one.history),/history tip/);assert.throws(()=>validateHistory(one.register,baseHistory,options),/Unrecorded/);assert.throws(()=>validateHistory({...baseRegister,events:[]},baseHistory,options),/removed/)});
test("unrooted update and broken chain fail",()=>{assert.throws(()=>validateHistory(two.register,{version:1,entries:[two.history.entries[1]]},options),/Unrecorded|rooted/);assert.throws(()=>validateHistory(two.register,{version:1,entries:[one.history.entries[0],one.history.entries[0],two.history.entries[1]]}),/duplicate/)});
