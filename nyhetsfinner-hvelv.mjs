export const workspaceSchema="paradisavisa.nyhetsfinner.redaksjonsrom.v1";
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&[Object.prototype,null].includes(Object.getPrototypeOf(o));
const validId=id=>typeof id==="string"&&/^[-a-z0-9]+$/.test(id)&&id.length<=180;
const uuid=id=>typeof id==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
export class WorkspaceAccessError extends Error {}
export class WorkspaceConflictError extends Error {}

export function validateWorkspace(payload){
 if(!plain(payload)||payload.schema!==workspaceSchema||!plain(payload.decisions)||!Array.isArray(payload.drafts)||Object.keys(payload).some(k=>!["schema","decisions","drafts"].includes(k)))throw Error("Ugyldig privat arbeidsrom");
 for(const [id,value] of Object.entries(payload.decisions))if(!validId(id)||!["selected","deferred"].includes(value))throw Error("Ugyldig redaksjonelt valg");
 const ids=new Set();
 for(const d of payload.drafts){
  if(!plain(d)||!validId(d.id)||ids.has(d.id)||d.godkjent!==false||d.publisert!==false||d.faktasjekk!=="kreves")throw Error("Ugyldig eller godkjent/publisert arbeidsutkast");
  ids.add(d.id);
 }
 if(new TextEncoder().encode(JSON.stringify(payload)).length>480000)throw Error("Arbeidsrommet er for stort");
 return payload;
}

export function makeWorkspace(decisions={},drafts=[]){return validateWorkspace({schema:workspaceSchema,decisions,drafts});}

// Not connected to the public page yet. The calling Auth layer supplies a current user token.
export function createWorkspaceClient({projectUrl,publishableKey,accessToken,fetchImpl=fetch}){
 const project=new URL(projectUrl);
 if(project.protocol!=="https:"||!/^([a-z0-9]+)\.supabase\.co$/.test(project.hostname)||project.port||project.username||project.password||project.pathname!=="/"||project.search||project.hash)throw Error("Ugyldig Supabase-prosjektadresse");
 if(typeof publishableKey!=="string"||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey))throw Error("Kun publiserbar Supabase-nøkkel tillates");
 if(typeof accessToken!=="string"||!/^[-\w]+\.[-\w]+\.[-\w]+$/.test(accessToken))throw new WorkspaceAccessError("Innlogging kreves");
 const fields="revision,version_token,updated_at,payload";
 const table="nyhetsfinner_editor_workspaces";
 async function request(name,method="GET",params={},body){
  const url=new URL("/rest/v1/"+name,project);
  for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
  const headers={apikey:publishableKey,Authorization:"Bearer "+accessToken,Accept:"application/json"};
  if(method!=="GET")headers.Prefer="return=representation";
  if(body!==undefined)headers["Content-Type"]="application/json";
  const response=await fetchImpl(url.href,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:"no-store",redirect:"error",credentials:"omit"});
  if(!response.ok){
   if(response.status===401||response.status===403)throw new WorkspaceAccessError("Redaksjonell tilgang eller innlogging kreves");
   let code;try{code=(await response.json()).code;}catch{}
   if(response.status===409||code==="40001"||code==="23505")throw new WorkspaceConflictError("Arbeidsrommet er endret; hent ny versjon");
   throw Error("Lagringstjenesten svarte med feil ("+response.status+")");
  }
  const data=await response.json();
  if(!Array.isArray(data)||data.length>1)throw Error("Uventet svar fra lagringstjenesten");
  return data;
 }
 async function assertMembership(){
  const rows=await request("nyhetsfinner_editor_members","GET",{select:"active"});
  if(rows.length!==1||rows[0]?.active!==true)throw new WorkspaceAccessError("Ingen aktiv redaksjonell tilgang");
 }
 function decode(row){
  if(!row||!Number.isSafeInteger(row.revision)||row.revision<1||!uuid(row.version_token)||!Number.isFinite(Date.parse(row.updated_at)))throw Error("Ugyldig lagringskvittering");
  validateWorkspace(row.payload);
  return {revision:row.revision,versionToken:row.version_token,updatedAt:row.updated_at,payload:row.payload};
 }
 function one(rows){if(!rows.length)throw new WorkspaceConflictError("Arbeidsrommet er endret; hent ny versjon");return decode(rows[0]);}
 function checkToken(token){if(!uuid(token))throw Error("Gyldig versjonstoken kreves");}
 return Object.freeze({
  async load(){
   await assertMembership();
   const rows=await request(table,"GET",{select:fields});
   return rows.length?decode(rows[0]):null;
  },
  async create(payload){
   validateWorkspace(payload);await assertMembership();
   return one(await request(table,"POST",{select:fields},{payload}));
  },
  async save(payload,expectedToken){
   validateWorkspace(payload);checkToken(expectedToken);await assertMembership();
   return one(await request(table,"PATCH",{select:fields,version_token:"eq."+expectedToken},{payload,expected_token:expectedToken}));
  },
  async remove(expectedToken){
   checkToken(expectedToken);await assertMembership();
   const rows=await request(table,"DELETE",{select:"version_token",version_token:"eq."+expectedToken});
   if(rows.length!==1||rows[0].version_token!==expectedToken)throw new WorkspaceConflictError("Arbeidsrommet er endret eller slettet; hent ny versjon");
   return true;
  }
 });
}
