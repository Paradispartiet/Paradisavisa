import {makeWorkspace} from './nyhetsfinner-hvelv.mjs';
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=4000;
const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,79}$/.test(v);
const check=(ok,message)=>{if(!ok)throw Error(message);};
const ids=v=>Array.isArray(v)&&v.length<=100&&new Set(v).size===v.length&&v.every(id);
const copy=v=>structuredClone(v);
export function importJournalistPlan(input){
 check(input?.schema==='aha.journalistlinje.case-plan.v1','Ukjent saksplan');
 check(text(input.title)&&ids(input.fieldIds)&&input.fieldIds.length>0&&id(input.caseTypeId)&&text(input.genre)&&text(input.rhythm),'Ugyldig felt- eller sakstypevalg');
 check(input.subfieldIds===undefined||ids(input.subfieldIds),'Ugyldige underfeltreferanser');
 check(Array.isArray(input.nodes)&&input.nodes.length>0&&input.nodes.length<=100,'Saksplanen mangler artikkelplaner');
 const map=new Map();
 for(const n of input.nodes){
  check(n&&id(n.id)&&!map.has(n.id)&&text(n.title)&&text(n.contribution)&&ids(n.parents)&&n.status==='planlagt'&&['forste','oppfolging'].includes(n.role),'Kun gyldige, planlagte artikler kan importeres');
  map.set(n.id,n);
 }
 const visited=new Set(),visiting=new Set();
 function visit(n){
  if(visited.has(n.id))return;
  check(!visiting.has(n.id),'Saksplanen inneholder en sirkel');visiting.add(n.id);
  for(const parent of n.parents){check(map.has(parent)&&parent!==n.id,'Ukjent eller ugyldig forgjenger');visit(map.get(parent));}
  visiting.delete(n.id);visited.add(n.id);
 }
 input.nodes.forEach(visit);
 const follow=input.followUp;
 check(follow&&['action','owner','date','stop'].every(k=>typeof follow[k]==='string'&&follow[k].length<=4000),'Ugyldig oppfølgingsplan');
 check(!follow.date||/^\d{4}-\d{2}-\d{2}$/.test(follow.date)&&Number.isFinite(Date.parse(follow.date))&&new Date(follow.date).toISOString().slice(0,10)===follow.date,'Ugyldig kontrolltidspunkt');
 const plan={schema:input.schema,title:input.title,fieldIds:copy(input.fieldIds),subfieldIds:copy(input.subfieldIds||[]),caseTypeId:input.caseTypeId,genre:input.genre,rhythm:input.rhythm,
  followUp:Object.fromEntries(['action','owner','date','stop'].map(k=>[k,follow[k]])),
  nodes:input.nodes.map(n=>({id:n.id,title:n.title,parents:copy(n.parents),role:n.role,status:'planlagt',contribution:n.contribution}))};
 const drafts=plan.nodes.map((n,i)=>({
  id:'aha-plan-'+n.id,workingTitle:n.title,format:'artikkel',category:'Journalistlinjen',
  godkjent:false,publisert:false,faktasjekk:'kreves',
  writing:{title:'',lead:'',paragraphs:[]},sourceChecklist:[],
  editorialChecks:{sourceDates:false,claimVerification:false,duplicateReview:false,replyReview:false},
  researchPlan:{caseTitle:plan.title,fieldIds:copy(plan.fieldIds),subfieldIds:copy(plan.subfieldIds),caseTypeId:plan.caseTypeId,genre:plan.genre,rhythm:plan.rhythm,
   nodeId:n.id,parents:copy(n.parents),contribution:n.contribution,taxonomyStatus:'referanser-ikke-kontrollert',followUp:copy(plan.followUp)},
  ...(i===0?{sourceCasePlan:copy(plan)}:{}),
  next:[follow.action,follow.owner?'Ansvarlig rolle: '+follow.owner:'',follow.date?'Kontrolldato: '+follow.date:'',follow.stop?'Avslutningskriterium: '+follow.stop:''].filter(Boolean).join(' · ')
 }));
 // A check date is not automatically a manuscript deadline.
 return makeWorkspace(Object.fromEntries(drafts.map(d=>[d.id,'selected'])),drafts);
}
