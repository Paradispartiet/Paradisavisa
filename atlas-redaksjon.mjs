import {prepareSource} from "./scripts/aha-redaksjonsbro.mjs";
import {receiveAhaEditorialResult} from "./scripts/motta-aha-redaksjonsresultat.mjs";
import {validateRegister,approveCandidate} from "./scripts/atlas-kunnskapsregister.mjs";
import {sourceHash} from "./scripts/atlas-source-hash.mjs";
export function openReview(rawSource,result,register){
 validateRegister(register);const packet=receiveAhaEditorialResult(rawSource,result);const source=prepareSource(rawSource);
 return {rawSource:structuredClone(rawSource),packet,register:structuredClone(register),base_hash:sourceHash(JSON.stringify(register)),candidates:packet.candidates.map(c=>({...c,quotes:c.evidence.map(a=>({text:source.text.slice(a.start_utf16,a.end_utf16),ambiguous:a.ambiguous})),eligible:c.type!=="unresolved_inferences",classification:c.epistemic_status==="source_claim"?"attributed_claim":["interpretation","inference"].includes(c.epistemic_status)?"editorial_interpretation":"source_observation"}))};
}
export function makeProposal(session,decision,latestRegister){
 validateRegister(latestRegister);
 if(sourceHash(JSON.stringify(latestRegister))!==session.base_hash)throw Error("register_changed_reload");
 const updated=approveCandidate(session.register,session.rawSource,session.packet,decision);
 return {schema:"paradisavisa.atlas-register-proposal.v1",status:"pending_repository_review",base_hash:session.base_hash,register:updated,decision:structuredClone(decision),policy:{automatic_publication:false}};
}
