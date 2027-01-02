import {validateRegistry, caseGraph, articleContext, caseTypes, caseStates} from './saksregister.mjs';
const registryUrl = new URL('./data/saksregister.json', import.meta.url);
function el(tag, text, parent) {
  const n = document.createElement(tag); if (text !== undefined) n.textContent = text;
  if (parent) parent.append(n); return n;
}
function link(title, url, parent) { const n = el('a', title, parent); n.href = url; return n; }
function articleLinks(items, label, parent) {
  if (!items.length) return;
  const p = el('p', label + ': ', parent);
  items.forEach((a, i) => { if (i) p.append(' · '); link(a.title, '#artikkel-' + a.id, p); });
}
function graph(c, parent) {
  const {nodes, edges} = caseGraph(c);
  if (!nodes.length) { el('p', 'Ingen artikler er knyttet til saken ennå.', parent); return; }
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const make = (tag, attrs, parent) => {
    const n = document.createElementNS(ns, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    parent.append(n); return n;
  };
  // Three columns maximum; overflow within a layer is wrapped onto extra rows.
  const positions = new Map(), groups = new Map();
  for (const a of nodes) { if (!groups.has(a.depth)) groups.set(a.depth, []); groups.get(a.depth).push(a); }
  let row = 0;
  for (const group of groups.values()) {
    group.forEach((a, i) => positions.set(a.id, {x: 15 + (i % 3) * 210, y: 20 + (row + Math.floor(i / 3)) * 145}));
    row += Math.ceil(group.length / 3);
  }
  svg.setAttribute('viewBox', `0 0 650 ${row * 145 + 10}`);
  svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Sakstre. Pilene går fra tidligere artikkel til oppfølging. Full tekst følger under.');
  for (const edge of edges) {
    const p = positions.get(edge.from), q = positions.get(edge.to);
    const x = p.x + 95, y = p.y + 100, endX = q.x + 95, endY = q.y - 5;
    make('path', {d: `M${x},${y} C${x},${y + 20} ${endX},${endY - 20} ${endX},${endY}`}, svg);
    make('polygon', {points: `${endX - 4},${endY - 5} ${endX + 4},${endY - 5} ${endX},${endY}`}, svg);
  }
  for (const a of nodes) {
    const p = positions.get(a.id), anchor = make('a', {href: '#artikkel-' + a.id, 'aria-label': a.title}, svg);
    make('rect', {x: p.x, y: p.y, width: 190, height: 100, rx: 8}, anchor);
    make('title', {}, anchor).textContent = a.title + ' – ' + a.agency;
    const words = a.title.split(/\s+/), lines = []; let line = '';
    for (const word of words) {
      if (line && (line + ' ' + word).length > 22) { lines.push(line); line = word; }
      else line += (line ? ' ' : '') + word;
    }
    if (line) lines.push(line);
    lines.slice(0, 3).forEach((line, i) => { make('text', {x: p.x + 10, y: p.y + 23 + i * 19}, anchor).textContent = line.slice(0, 23) + (i === 2 && lines.length > 3 ? '…' : ''); });
    make('text', {x: p.x + 10, y: p.y + 87}, anchor).textContent = a.published;
  }
  const holder = el('div', undefined, parent); holder.className = 'sak-graph'; holder.append(svg);
}
export function renderCase(c, parent) {
  el('h1', c.title, parent);
  el('p', caseTypes[c.type] + ' · ' + caseStates[c.status], parent).className = 'sak-meta';
  el('p', c.summary, parent);
  if (c.questions.length) { const s = el('section', undefined, parent); el('h2', 'Dette er uavklart', s); const ul = el('ul', undefined, s); c.questions.forEach(q => el('li', q, ul)); }
  const tree = el('section', undefined, parent); el('h2', 'Sakens tre', tree);
  el('p', 'Velg en artikkel i treet for å lese hva den tilfører. Flere greiner kan møtes i samme oppfølging.', tree); graph(c, tree);
  const section = el('section', undefined, parent); el('h2', 'Artikler og oppfølginger', section);
  const list = el('ol', undefined, section); list.className = 'sak-articles';
  const articles = [...c.articles].sort((a, b) => a.published.localeCompare(b.published) || a.id.localeCompare(b.id));
  for (const a of articles) {
    const li = el('li', undefined, list); li.id = 'artikkel-' + a.id;
    link(a.title, a.url, el('h3', undefined, li));
    el('p', a.agency + ' · ' + a.published, li).className = 'sak-meta';
    el('p', 'Nytt i artikkelen: ' + a.contribution, li);
    const ctx = articleContext({cases: [c]}, c.id, a.id);
    articleLinks(ctx.parents, 'Bygger på', li); articleLinks(ctx.followUps, 'Fulgt opp av', li);
    const history = el('details', undefined, li); el('summary', 'Artikkelens historie', history);
    el('p', 'Først publisert ' + a.published, history);
    for (const r of a.revisions) el('p', r.date + ' · ' + (r.type === 'correction' ? 'Rettelse: ' : 'Oppdatering: ') + r.note, history);
  }
  const timeline = el('section', undefined, parent); el('h2', 'Hendelsenes tidslinje', timeline);
  if (!c.events.length) el('p', 'Ingen kildebelagte hendelser er registrert.', timeline);
  const events = el('ol', undefined, timeline);
  for (const e of [...c.events].sort((a, b) => a.date.localeCompare(b.date))) {
    const li = el('li', e.date + ' · ' + (e.status === 'planned' ? 'Planlagt: ' : '') + e.title + ' ', events);
    e.sources.forEach(s => { link(s.title, s.url, li); li.append(' '); });
  }
}
async function mount(root) {
  const demo = root.hasAttribute('data-sak-demo');
  const response = await fetch(demo ? new URL('./redaksjon/sakstre-demo.json', import.meta.url) : registryUrl);
  if (!response.ok) throw Error('Saksregisteret kunne ikke hentes');
  const data = validateRegistry(await response.json(), {allowDemo: demo});
  if (demo && !data.demo) throw Error('Demoregisteret mangler merking');
  const caseId = root.dataset.sakId || new URL(location.href).searchParams.get('sak');
  const articleId = root.dataset.artikkelId;
  root.replaceChildren();
  if (data.demo) el('p', 'DEMONSTRASJON – alle artikler, byråer og hendelser nedenfor er oppdiktet.', root).className = 'sak-demo';
  const c = data.cases.find(c => c.id === caseId);
  if (articleId) {
    const ctx = articleContext(data, caseId, articleId);
    const section = el('section', undefined, root); section.className = 'sak-context';
    el('h2', 'Del av saken: ' + ctx.case.title, section);
    el('p', 'Nytt i denne artikkelen: ' + ctx.article.contribution, section);
    const url = new URL('./sakshistorie.html', import.meta.url); url.searchParams.set('sak', caseId);
    for (const [label, items] of [['Bygger på', ctx.parents], ['Fulgt opp av', ctx.followUps]]) {
      if (items.length) { const p = el('p', label + ': ', section); items.forEach((a, i) => { if (i) p.append(' · '); link(a.title, a.url, p); }); }
    }
    link('Se hele sakens historie', url.href, section).className = 'sak-link';
    return;
  }
  if (caseId && !c) { el('h1', 'Saken ble ikke funnet', root); return; }
  if (c) { renderCase(c, root); return; }
  el('h1', 'Saker vi følger', root);
  if (!data.cases.length) el('p', 'Ingen løpende saker er registrert ennå.', root);
  for (const c of data.cases) {
    const url = new URL(location.href); url.searchParams.set('sak', c.id);
    link(c.title, url.href, el('p', undefined, root));
  }
  if (data.standalone.length) {
    el('h2', 'Enkeltsaker', root);
    data.standalone.forEach(a => link(a.title, a.url, el('p', undefined, root)));
  }
}
if (typeof document !== 'undefined') {
  for (const root of document.querySelectorAll('[data-sakshistorie]')) {
    mount(root).catch(() => {
      // Article fallbacks must remain usable when the shared registry is unavailable.
      if (!root.dataset.artikkelId) root.replaceChildren();
      el('p', 'Sakshistorien kunne ikke lastes. Prøv igjen senere.', root);
    });
  }
}
