"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {sourceChanges}=require("../scripts/kalender-kildeendringer.cjs");
const {proposeUpdates}=require("../scripts/godkjenn-kalenderoppdateringer.cjs");
const today="2026-12-14",opt={today},history={version:1,entries:[]};
const old={id:"locl:test",title:"Test",venue:"Scene",city:"Oslo",date:"2026-12-15",time:"18:00",category:"Musikk",source:"Locl",url:"https://locl.no/event/test",status:"planlagt",price:null,priceFrom:200,district:"Frogner"};
const manual={...old,id:"manual",source:"Arrangør",title:"Annet"};
const fresh={...old,time:"19:00",status:"avlyst",priceFrom:250};
const register={categories:["Musikk"],events:[old,manual]};
const reportFor=(r=register,f=fresh)=>sourceChanges(r,{checked:today,generatedAt:"2026-12-14T09:00:00Z",events:[f],rejected:[]});
const approvalFor=x=>({id:x.id,previousHash:x.previousHash,candidateHash:x.candidateHash,approved:true,district:"Frogner",organizerUrl:"https://example.org/program",reviewer:"Testredaksjon",checked:today});
const report=reportFor(),a=approvalFor(report.changes[0]);
test("approved update preserves ID and unrelated entries and records both versions",()=>{const before=JSON.stringify([register,history,report]);const x=proposeUpdates(register,report,[a],history,opt);assert.equal(x.updated,1);assert.equal(x.register.events.length,2);assert.equal(x.register.events[0].status,"avlyst");assert.equal(x.register.events[0].priceFrom,250);assert.deepEqual(x.register.events[1],manual);assert.deepEqual(x.history.entries[0].previous,old);assert.equal(x.history.entries[0].next.time,"19:00");assert.equal(JSON.stringify([register,history,report]),before)});
test("no approval means no change",()=>{const x=proposeUpdates(register,report,[],history,opt);assert.equal(x.updated,0);assert.deepEqual(x.register,register);assert.deepEqual(x.history,history)});
test("stale published version or modified candidate rejected",()=>{assert.throws(()=>proposeUpdates({...register,events:[{...old,title:"Edited"},manual]},report,[a],history,opt),/Stale/);const q=structuredClone(report);q.changes[0].candidate.time="20:00";assert.throws(()=>proposeUpdates(register,q,[a],history,opt),/Stale/)});
test("manual source cannot be changed",()=>{const q=structuredClone(report);q.changes[0].id="manual";q.changes[0].candidate.id="manual";assert.throws(()=>proposeUpdates(register,q,[{...a,id:"manual"}],history,opt),/Only existing Locl/)});
test("duplicate and replayed updates rejected",()=>{assert.throws(()=>proposeUpdates(register,report,[a,a],history,opt));const x=proposeUpdates(register,report,[a],history,opt);assert.throws(()=>proposeUpdates(register,report,[a],x.history,opt),/already recorded/)});
test("editorial notes explicitly reconfirmed or removed",()=>{const r={...register,events:[{...old,timeNote:"Old note"},manual]},q=reportFor(r),p=approvalFor(q.changes[0]);assert.throws(()=>proposeUpdates(r,q,[p],history,opt),/note requires/);const x=proposeUpdates(r,q,[{...p,editorialNotes:{timeNote:null}}],history,opt);assert.equal(x.register.events[0].timeNote,undefined);assert.equal(x.history.entries[0].previous.timeNote,"Old note")});
test("recheck against other published arrangements",()=>{const r={...register,events:[old,{...fresh,id:"manual",source:"Arrangør"}]},q=reportFor(r);assert.throws(()=>proposeUpdates(r,q,[approvalFor(q.changes[0])],history,opt),/conflicts/)});


test("fase 84: source updates preserve an explicit editorial publication hold",()=>{
 const held={...old,publicationStatus:"review-required",publicationNote:"Arrangørkilde må avklares."};
 const r={...register,events:[held,manual]},q=reportFor(r),p=approvalFor(q.changes[0]);
 const x=proposeUpdates(r,q,[p],history,opt);
 assert.equal(x.register.events[0].time,"19:00");
 assert.equal(x.register.events[0].publicationStatus,held.publicationStatus);
 assert.equal(x.register.events[0].publicationNote,held.publicationNote);
 assert.deepEqual(require("../kulturkalender.js").publicEvents(x.register.events),[manual]);
 assert.equal(x.history.entries[0].next.publicationStatus,"review-required");
 assert.equal(x.history.entries[0].previous.publicationNote,held.publicationNote);
 assert.deepEqual(x.register.events[1],manual);
});
