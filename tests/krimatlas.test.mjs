import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateData,parseState,filterEvents,stateQuery,groupLocations} from '../krimatlas-core.mjs';
const data=JSON.parse(await readFile(new URL('../data/krimatlas.json',import.meta.url)));
test('Alle oppføringer har gyldige ID-er, kilder og Oslo-steder',()=>assert.equal(validateData(data).events.length,50));
test('Nyttårsnatten finnes på begge sider av årsskiftet',()=>{for(const year of [1834,1835])assert.equal(filterEvents(data.events,{from:year,to:year})[0].id,'hoiland-1834');});
test('Filtre kombinerer periode, kategori og søk',()=>{const s={from:1900,to:2026,category:'Tyveri og ran',query:'skrik'};assert.equal(filterEvents(data.events,s).length,3);assert.equal(filterEvents(data.events,{...s,status:'Etterforskning'}).length,0);});
test('Samme museumssted samler hendelser uten å miste noen',()=>{const groups=groupLocations(data.events);assert.equal(groups.flat().length,50);assert.equal(groups.find(g=>g.length===2).length,2);});
test('Delbare lenker valideres og kan leses tilbake',()=>{const s=parseState('?from=2026&to=1950&event=skippergata-1957&category=ugyldig',data.events);assert.equal(s.from,1950);assert.equal(s.to,2026);assert.equal(s.category,'');assert.deepEqual(parseState(stateQuery(s),data.events),s);assert.equal(parseState('?event=javascript:alert(1)',data.events).event,'');});
test('Duplikater og usikre kildelenker avvises',()=>{const d=structuredClone(data);d.events.push(d.events[0]);assert.throws(()=>validateData(d));const x=structuredClone(data);x.events[0].sources[0].url='javascript:alert(1)';assert.throws(()=>validateData(x));});

test("Sensurhendelser beholder forskjellen mellom beslag, soning og dom",()=>{const events=filterEvents(data.events,{from:1827,to:2026,category:"Ytringsfrihet og sensur"});assert.equal(events.length,5);assert.equal(events.find(e=>e.id==="albertine-1886").location.precision,"byområde");assert.match(events.find(e=>e.id==="jaeger-fengslet-1886").sourceNote,/fengselsoppholdet/);});


test("Rømning og bankinnbrudd er ulike hendelser i samme sak",()=>{const chain=data.events.filter(e=>e.caseId==="hoiland-1834");assert.deepEqual(chain.map(e=>e.year),[1834,1839]);assert.equal(new Set(data.events.map(e=>e.caseId)).size,48);assert.equal(filterEvents(data.events,{from:1911,to:1911,category:"Bedrageri og svindel"})[0].id,"borgenstjerne-1910");});



test("Internering over årsskiftet beholder historisk tidsrom",()=>{for(const year of [1945,1946])assert.ok(filterEvents(data.events,{from:year,to:year}).some(e=>e.id==="hovedoya-internering-1945"));assert.ok(!filterEvents(data.events,{from:1947,to:1947}).some(e=>e.id==="hovedoya-internering-1945"));});
