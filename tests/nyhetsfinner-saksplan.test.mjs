import test from 'node:test';
import assert from 'node:assert/strict';
import {importWorkspace,reviewStatus,editDraft} from '../nyhetsfinner-redaksjonsrom.mjs';
import {validateWorkspace} from '../nyhetsfinner-hvelv.mjs';
const fixture=()=>({schema:'aha.journalistlinje.case-plan.v1',title:'Øvingssak',fieldIds:['bolig'],subfieldIds:['bolig-leiemarked'],caseTypeId:'trend',genre:'Nyhetsartikkel',rhythm:'Løpende sak',followUp:{action:'Kontroller neste måling',owner:'Boligredaksjonen',date:'2026-12-31',stop:'Avslutt etter evaluering'},nodes:[
 {id:'a1',title:'Første artikkel',parents:[],role:'forste',status:'planlagt',contribution:'Avklarer utgangspunktet'},
 {id:'a2',title:'Andre artikkel',parents:['a1'],role:'oppfolging',status:'planlagt',contribution:'Undersøker neste måling'}
]});
test('plan blir to uredigerte arbeidsutkast med bevart opphav og kobling',()=>{
 const source=fixture(),w=importWorkspace(source);validateWorkspace(w);
 assert.equal(w.drafts.length,2);assert.deepEqual(w.drafts[1].researchPlan.parents,['a1']);
 assert.deepEqual(w.drafts[0].sourceCasePlan,source);
 assert.deepEqual(w.drafts[1].researchPlan.subfieldIds,['bolig-leiemarked']);
 for(const d of w.drafts){assert.equal(d.godkjent,false);assert.equal(d.publisert,false);assert.equal(reviewStatus(d).ready,false);assert.equal(d.sourceChecklist.length,0);assert.equal(d.deadline,undefined);}
});
test('redigering og arbeidsfileksport bevarer planmetadata',()=>{
 let w=importWorkspace(fixture());w=editDraft(w,'aha-plan-a2',{title:'Ny overskrift'});
 const reopened=importWorkspace(JSON.parse(JSON.stringify(w)));
 assert.deepEqual(reopened.drafts[1].researchPlan,w.drafts[1].researchPlan);
 assert.equal(reopened.drafts[1].writing.title,'Ny overskrift');
 assert.equal(reopened.drafts[0].sourceCasePlan.nodes.length,2);
});
test('eldre eksport uten underfelt kan mottas',()=>{const p=fixture();delete p.subfieldIds;assert.deepEqual(importWorkspace(p).drafts[0].researchPlan.subfieldIds,[]);});
test('sirkler, ukjente foreldre og dupliserte noder avvises',()=>{
 const p=fixture();p.nodes[0].parents=['a2'];assert.throws(()=>importWorkspace(p),/sirkel/);
 const q=fixture();q.nodes[1].parents=['ukjent'];assert.throws(()=>importWorkspace(q),/forgjenger/);
 const r=fixture();r.nodes.push(structuredClone(r.nodes[0]));assert.throws(()=>importWorkspace(r));
});
test('publiserte noder kan ikke importeres som planer',()=>{const p=fixture();p.nodes[0].status='publisert';assert.throws(()=>importWorkspace(p),/planlagte/);});
test('umulig kontrolldato og tom plan avvises',()=>{const p=fixture();p.followUp.date='2026-02-30';assert.throws(()=>importWorkspace(p));const q=fixture();q.nodes=[];assert.throws(()=>importWorkspace(q));});
test('import er isolert og ukjente metadata overfores ikke som godkjenning',()=>{
 const p=fixture();p.godkjent=true;p.nodes[0].publisert=true;
 const w=importWorkspace(p);assert.equal(w.drafts[0].godkjent,false);assert.equal(w.drafts[0].sourceCasePlan.godkjent,undefined);
 w.drafts[0].researchPlan.parents.push('endret');assert.deepEqual(p.nodes[0].parents,[]);
 assert.equal(w.drafts[0].researchPlan.taxonomyStatus,'referanser-ikke-kontrollert');
});
