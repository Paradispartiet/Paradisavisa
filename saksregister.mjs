// Shared editorial case registry. No inferred links or automatic publication.
export const caseTypes = Object.freeze({ongoing: 'Løpende sak', serial: 'Føljetong'});
export const caseStates = Object.freeze({active: 'Følges opp', waiting: 'Avventer', closed: 'Avsluttet'});
const text = v => typeof v === 'string' && v.trim().length > 0;
const id = v => typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
export function safeUrl(value) {
  if (!text(value) || /[\s\\]/.test(value)) return false;
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password; }
  catch { return false; }
}
function date(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}
function requireValue(condition, message) { if (!condition) throw Error(message); }
function article(a) {
  requireValue(a && id(a.id) && text(a.title) && text(a.agency) && date(a.published) && safeUrl(a.url), 'Ugyldig artikkel');
  requireValue(Array.isArray(a.parents) && new Set(a.parents).size === a.parents.length && a.parents.every(id), 'Ugyldige artikkelkoblinger');
  requireValue(text(a.contribution) && Array.isArray(a.revisions), 'Artikkelens bidrag og historikk mangler');
  let last = a.published;
  for (const r of a.revisions) {
    requireValue(r && date(r.date) && r.date >= last && text(r.note) && ['update', 'correction'].includes(r.type), 'Ugyldig endringshistorikk');
    last = r.date;
  }
}
export function caseGraph(c) {
  const map = new Map(c.articles.map(a => [a.id, a]));
  const levels = new Map(), visiting = new Set();
  function level(a) {
    if (levels.has(a.id)) return levels.get(a.id);
    requireValue(!visiting.has(a.id), 'Sakstreet inneholder en sirkel');
    visiting.add(a.id);
    const parentLevels = a.parents.map(p => {
      const parent = map.get(p);
      requireValue(parent && p !== a.id, 'Ukjent eller ugyldig forelder i sakstreet');
      requireValue(parent.published <= a.published, 'Artikkel bygger på en senere publisering');
      return level(parent);
    });
    const depth = parentLevels.length ? Math.max(...parentLevels) + 1 : 0;
    levels.set(a.id, depth); visiting.delete(a.id); return depth;
  }
  for (const a of c.articles) level(a);
  const nodes = [...c.articles].sort((a, b) => levels.get(a.id) - levels.get(b.id) || a.published.localeCompare(b.published) || a.id.localeCompare(b.id));
  return {nodes: nodes.map(a => ({...a, depth: levels.get(a.id)})), edges: nodes.flatMap(a => a.parents.map(from => ({from, to: a.id})))};
}
export function validateRegistry(data, {allowDemo = false} = {}) {
  requireValue(data?.schema === 'paradisavisa.saksregister.v1' && typeof data.demo === 'boolean', 'Ukjent saksregister');
  requireValue(allowDemo || !data.demo, 'Demodata er ikke et publisert saksregister');
  requireValue(Array.isArray(data.cases) && Array.isArray(data.standalone), 'Registerlister mangler');
  const cases = new Set(), articles = new Set();
  const registerArticle = a => { article(a); requireValue(!articles.has(a.id), 'Duplikat artikkel-ID'); articles.add(a.id); };
  for (const c of data.cases) {
    requireValue(c && id(c.id) && !cases.has(c.id) && text(c.title) && text(c.summary), 'Ugyldig eller duplisert sak');
    cases.add(c.id);
    requireValue(Object.hasOwn(caseTypes, c.type) && Object.hasOwn(caseStates, c.status), 'Ukjent sakstype eller status');
    requireValue(Array.isArray(c.questions) && c.questions.every(text) && Array.isArray(c.articles) && Array.isArray(c.events), 'Ufullstendig sak');
    if (c.followUp !== null) requireValue(c.followUp && text(c.followUp.action) && text(c.followUp.owner) && (c.followUp.due === null || date(c.followUp.due)), 'Ugyldig oppfølging');
    c.articles.forEach(registerArticle);
    caseGraph(c);
    for (const e of c.events) requireValue(e && date(e.date) && text(e.title) && ['occurred', 'planned'].includes(e.status) && Array.isArray(e.sources) && e.sources.length && e.sources.every(s => s && text(s.title) && safeUrl(s.url)), 'Hendelse mangler dato, status eller kilde');
  }
  for (const a of data.standalone) { registerArticle(a); requireValue(a.parents.length === 0, 'Enkeltsak har en sakskobling'); }
  return data;
}
export function articleContext(data, caseId, articleId) {
  const c = data.cases.find(c => c.id === caseId);
  const a = c?.articles.find(a => a.id === articleId);
  requireValue(a, 'Artikkelen finnes ikke i saken');
  return {case: c, article: a, parents: a.parents.map(p => c.articles.find(a => a.id === p)), followUps: c.articles.filter(a => a.parents.includes(articleId))};
}
