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

// Canonical comparison of parsed JSON. Array order is significant; object key order is not.
function canonical(value){
 if(value===null||typeof value==="string"||typeof value==="boolean"||(typeof value==="number"&&Number.isFinite(value)))return JSON.stringify(value);
 if(Array.isArray(value))return "["+value.map(canonical).join(",")+"]";
 if(value&&typeof value==="object"&&(Object.getPrototypeOf(value)===Object.prototype||Object.getPrototypeOf(value)===null))return "{"+Object.keys(value).sort().map(k=>JSON.stringify(k)+":"+canonical(value[k])).join(",")+"}";
 throw Error("non_json_value");
}
export function verifyProposal(rawSource,result,latestRegister,proposal){
 if(proposal?.schema!=="paradisavisa.atlas-register-proposal.v1"||proposal.status!=="pending_repository_review"||proposal.policy?.automatic_publication!==false)throw Error("invalid_proposal");
 const session=openReview(rawSource,result,latestRegister);
 if(proposal.base_hash!==session.base_hash)throw Error("register_changed_reload");
 const expected=makeProposal(session,proposal.decision,latestRegister);
 if(canonical(expected)!==canonical(proposal))throw Error("proposal_differs_from_reconstructed_register");
 const id=session.packet.atlas_id+":"+expected.decision.record_key;
 const record=expected.register.records.find(r=>r.id===id);
 return {schema:"paradisavisa.atlas-proposal-verification.v1",status:"reconstruction_verified",record_id:id,revision:record.revisions.length,register:expected.register,policy:{automatic_publication:false,editorial_authorization_verified:false,model_authenticity_verified:false}};
}
