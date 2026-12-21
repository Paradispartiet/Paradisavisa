import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {validateRegister,normalizeDecisions,exportDecisions,importDecisions,appendRound,buildWorkQueue,inspectWorkQueue} from "../nyhetsfinner-core.mjs";
const data=JSON.parse(readFileSync(new URL("../redaksjon/nyhetsfinner-kandidater.json",import.meta.url)));
const rows=data.candidates,id=rows[0].id,other=rows[1].id;
test("alle kandidater har unik nøkkel, kategori, gyldig dato og kildestatus",()=>assert.equal(validateRegister(data),data));
test("duplikat avvises",()=>assert.throws(()=>validateRegister({...data,candidates:[...rows,rows[0]]})));
test("publisert kandidat avvises",()=>assert.throws(()=>validateRegister({...data,candidates:[{...rows[0],publication:"publisert"}]})));
test("usikker URL avvises",()=>assert.throws(()=>validateRegister({...data,candidates:[{...rows[0],sources:["javascript:alert(1)"]}]})));
test("ukjent runde avvises",()=>assert.throws(()=>validateRegister({...data,candidates:[{...rows[0],round:"ukjent"}]})));
test("utvalg kan ikke gi publiseringsstatus eller godkjenning",()=>{const p=exportDecisions(rows,{[id]:"selected",[other]:"published",unknown:"selected"},"2026-12-18");assert.equal(p.selected.length,1);assert.equal(p.selected[0].publication,"ikke publisert");assert.equal(p.selected[0].verification,rows[0].verification);assert.equal(p.selected[0].godkjent,undefined);});
test("utvalg og avvent overføres til ny enhet",()=>{const p=exportDecisions(rows,{[id]:"selected",[other]:"deferred"},"2026-12-18");assert.deepEqual(importDecisions(rows,p).decisions,normalizeDecisions(rows,p.decisions));});
test("import ignorerer ukjente ID-er og manipulerte statuser",()=>{const p=exportDecisions(rows,{[id]:"selected"},"2026-12-18");p.decisions.unknown="selected";p.decisions[other]="published";const a=importDecisions(rows,p);assert.equal(a.ignored,2);assert.equal(a.decisions[id],"selected");assert.equal(a.decisions[other],undefined);});
test("feil skjema avvises",()=>assert.throws(()=>importDecisions(rows,{schema:"fake",decisions:{}})));

const nextRound={id:"test-neste-runde",date:"2026-12-19",note:"Fiktiv teknisk test"};
test("ny runde bevarer gamle saker og legger til én ny kandidat",()=>{const newRow={...rows[0],id:"test-ny-kandidat",found:"2026-12-19"};const next=appendRound(data,nextRound,[newRow]);assert.equal(next.candidates.length,rows.length+1);assert.deepEqual(next.candidates[1],rows[1]);assert.equal(next.rounds.length,data.rounds.length+1);});
test("oppfølging beholder stabil ID, første funndato og rundehistorikk",()=>{const next=appendRound(data,nextRound,[{...rows[0],next:"Teknisk test: ny oppfølging"}]);assert.equal(next.candidates.length,rows.length);assert.equal(next.candidates[0].id,id);assert.equal(next.candidates[0].found,rows[0].found);assert.deepEqual(next.candidates[0].roundHistory,[...new Set([...(rows[0].roundHistory||[rows[0].round]),nextRound.id])]);});
test("nyhetsrunde kan ikke publisere saker eller endre første funndato",()=>{assert.throws(()=>appendRound(data,nextRound,[{...rows[0],publication:"publisert"}]));assert.throws(()=>appendRound(data,nextRound,[{...rows[0],found:"2026-12-19"}]));});
test("samme runde eller kandidat-ID kan ikke importeres dobbelt",()=>{assert.throws(()=>appendRound(data,data.rounds[0],[]));assert.throws(()=>appendRound(data,nextRound,[rows[0],rows[0]]));});

test("arbeidskø inneholder kun redaktørens valgte saker og kildegrunnlag",()=>{const p=buildWorkQueue(data,{[id]:"selected",[other]:"deferred"},"2026-12-18T20:00:00Z");assert.equal(p.tasks.length,1);assert.deepEqual(p.tasks[0].candidate.sources,rows[0].sources);assert.equal(p.tasks[0].godkjent,false);assert.equal(p.tasks[0].publisert,false);assert.equal(p.tasks[0].faktasjekk,"kreves");});
test("arbeidskø gjenleses mot dagens kandidatregister",()=>{const p=buildWorkQueue(data,{[id]:"selected"},"2026-12-18T20:00:00Z");const r=inspectWorkQueue(data,p);assert.equal(r.ready.length,1);assert.equal(r.publicationChanges,0);});
test("endret kilde eller tittel krever ny redaksjonell vurdering",()=>{const p=buildWorkQueue(data,{[id]:"selected"},"2026-12-18T20:00:00Z");const d={...data,candidates:rows.map(r=>r.id===id?{...r,title:r.title+" endret"}:r)};assert.deepEqual(inspectWorkQueue(d,p).changed,[id]);assert.equal(inspectWorkQueue(d,p).ready.length,0);});
test("manipulert godkjenning og duplikater avvises",()=>{const p=buildWorkQueue(data,{[id]:"selected"},"2026-12-18T20:00:00Z");assert.throws(()=>inspectWorkQueue(data,{...p,tasks:[{...p.tasks[0],godkjent:true}]}));assert.throws(()=>inspectWorkQueue(data,{...p,tasks:[p.tasks[0],p.tasks[0]]}));});
test("fjernet kandidat rapporteres uten å bli gjenskapt",()=>{const p=buildWorkQueue(data,{[id]:"selected"},"2026-12-18T20:00:00Z");const d={...data,candidates:rows.filter(r=>r.id!==id)};assert.deepEqual(inspectWorkQueue(d,p).missing,[id]);});
