"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict");
const {propose,fingerprint,reviewTemplate}=require("../scripts/godkjenn-kalenderimport.cjs");
const today="2026-12-14",opt={today};
const e={id:"locl:test",title:"Test",venue:"Testscene",city:"Oslo",date:"2026-12-15",time:"18:00",category:"Musikk",source:"Locl",url:"https://locl.no/event/test",status:"planlagt",price:null,priceFrom:200};
const r={categories:["Musikk"],events:[{...e,id:"old",title:"Annet"}]},b={events:[e]};
const a={id:e.id,candidateHash:fingerprint(e),approved:true,district:"Frogner",organizerUrl:"https://example.org/program",reviewer:"Testredaksjon",checked:today};
test("explicit approval adds only selected candidate and preserves old entries",()=>{const before=JSON.stringify(r),result=propose(r,b,[a],opt);assert.equal(result.added,1);assert.deepEqual(result.register.events[0],r.events[0]);assert.equal(result.register.events[1].district,"Frogner");assert.equal(result.register.events[1].priceFrom,200);assert.equal(JSON.stringify(r),before)});
test("no approval means no import",()=>assert.equal(propose(r,b,[],opt).added,0));
test("invalid district, source, reviewer, date or unapproved record rejected",()=>{for(const patch of [{district:"Unknown"},{organizerUrl:"https://locl.no/event/test"},{organizerUrl:"http://example.org"},{reviewer:""},{checked:"2026-12-13"},{approved:false}])assert.throws(()=>propose(r,b,[{...a,...patch}],opt))});
test("unknown, repeated and duplicate candidate approvals rejected",()=>{assert.throws(()=>propose(r,b,[{...a,id:"missing"}],opt));assert.throws(()=>propose(r,b,[a,a],opt));assert.throws(()=>propose(r,{events:[e,e]},[a],opt))});
test("recheck exact duplicates and uncertain start time against current register",()=>{for(const old of [{...e,id:"old"},{...e,id:"old",time:null},{...e,title:"Endret"}])assert.throws(()=>propose({...r,events:[old]},b,[a],opt))});
test("invalid candidate price or past date rejected",()=>{for(const patch of [{price:200},{priceFrom:0},{date:"2026-12-13"},{time:"99:00"}])assert.throws(()=>propose(r,{events:[{...e,...patch}]},[{...a,candidateHash:fingerprint({...e,...patch})}],opt))});

test("approval cannot be reused after candidate changes",()=>{for(const patch of [{time:"19:00"},{priceFrom:250},{status:"avlyst"},{title:"Endret"}])assert.throws(()=>propose(r,{events:[{...e,...patch}]},[a],opt),/Candidate changed/);assert.throws(()=>propose(r,b,[{...a,candidateHash:undefined}],opt),/Candidate changed/)});
test("canonical hash stable across key order",()=>assert.equal(fingerprint(e),fingerprint(Object.fromEntries(Object.entries(e).reverse()))));
test("template is unapproved and bound to exact candidate",()=>{const q=reviewTemplate(b);assert.equal(q[0].candidateHash,fingerprint(e));assert.equal(q[0].approved,false);assert.throws(()=>reviewTemplate({events:[e,e]}));assert.throws(()=>propose(r,b,q,opt))});


test("fase 86: duplicate checks include candidates hidden by editorial publication holds",()=>{
 const held={...e,id:"manual:held",source:"Arrangør",publicationStatus:"review-required",publicationNote:"Kontroll gjenstår"};
 const register={categories:["Musikk"],events:[held]},before=JSON.stringify(register);
 assert.equal(require("../kulturkalender.js").publicEvents(register.events).length,0);
 assert.throws(()=>propose(register,b,[a],opt),/conflicts/);
 assert.equal(JSON.stringify(register),before);
});
