import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateRegistry, caseGraph, articleContext, safeUrl} from '../saksregister.mjs';
const fixture = () => JSON.parse(readFileSync(new URL('../redaksjon/sakstre-demo.json', import.meta.url)));
const validate = d => validateRegistry(d, {allowDemo: true});
test('branching stories converge without duplicating articles', () => {
  const d = validate(fixture()), g = caseGraph(d.cases[0]);
  assert.equal(g.nodes.length, 4); assert.equal(g.edges.length, 4);
  assert.equal(g.nodes.find(a => a.id === 'ny-vurdering').depth, 2);
  const c = articleContext(d, 'moteplassen', 'ny-vurdering');
  assert.equal(c.parents.length, 2);
  assert.equal(articleContext(d, 'moteplassen', 'forste-sak').followUps.length, 2);
});
test('production pilot has explicit thematic parents and no invented events', () => {
  const d = JSON.parse(readFileSync(new URL('../data/saksregister.json', import.meta.url)));
  const c = validateRegistry(d).cases.find(c => c.id === 'byens-fellesrom');
  assert.equal(c.articles.length, 3);
  assert.equal(caseGraph(c).edges.length, 2);
  assert.equal(c.events.length, 0);
  assert.ok(c.articles.every(a => a.revisions.length === 1 && a.revisions[0].date === '2027-01-02' && a.revisions[0].type === 'update'));
  assert.match(c.articles.find(a => a.id === 'monopoliserte-sosiale-rom').revisions[0].note, /forklaringsfigur/);
  assert.deepEqual(articleContext(d, c.id, 'monopoliserte-sosiale-rom').parents.map(a => a.id), ['tvunget-inn-i-konsumerismen', 'byen-under-tak']);
  assert.match(c.summary, /tematisk videreutvikling/);
  assert.throws(() => validateRegistry(fixture()), /Demodata/);
});
test('cycles are rejected even on the same publication date', () => {
  const d = fixture(), a = d.cases[0].articles;
  a.forEach(x => {x.published = '2026-12-01';});
  a[0].parents = ['ny-vurdering']; assert.throws(() => validate(d), /sirkel/);
});
test('missing and duplicate parent links are rejected', () => {
  const d = fixture(); d.cases[0].articles[1].parents = ['ukjent'];
  assert.throws(() => validate(d), /forelder/);
  d.cases[0].articles[1].parents = ['forste-sak','forste-sak'];
  assert.throws(() => validate(d), /koblinger/);
});
test('a story cannot build on a future publication', () => {
  const d = fixture(); d.cases[0].articles[1].published = '2026-11-30';
  assert.throws(() => validate(d), /senere/);
});
test('article IDs are unique across cases and standalone stories', () => {
  const d = fixture(); d.standalone.push(structuredClone(d.cases[0].articles[0]));
  assert.throws(() => validate(d), /Duplikat/);
});
test('loose stories require no invented case or parent', () => {
  const d = fixture(), a = structuredClone(d.cases[0].articles[0]); a.id = 'enkeltsak';
  d.standalone.push(a); assert.equal(validate(d).standalone.length, 1);
});
test('dated events require sources; planned events keep their status', () => {
  const d = fixture(), c = d.cases[0];
  c.events.push({date:'2026-12-08',title:'Planlagt møte',status:'planned',sources:[]});
  assert.throws(() => validate(d), /kilde/);
  c.events[0].sources.push({title:'Demokilde',url:'https://example.org/mote'});
  assert.equal(validate(d).cases[0].events[0].status, 'planned');
});
test('impossible dates and changes predating publication are rejected', () => {
  const d = fixture(); d.cases[0].articles[0].revisions[0].date = '2026-02-30';
  assert.throws(() => validate(d), /historikk/);
  d.cases[0].articles[0].revisions[0].date = '2026-11-30';
  assert.throws(() => validate(d), /historikk/);
});
test('unsafe protocols and credentials are rejected', () => {
  for (const u of ['javascript:alert(1)','data:text/html,test','//example.org','http://example.org','https://user:pass@example.org','https://example.org/ a']) assert.equal(safeUrl(u), false);
  assert.equal(safeUrl('https://example.org/news'), true);
});
