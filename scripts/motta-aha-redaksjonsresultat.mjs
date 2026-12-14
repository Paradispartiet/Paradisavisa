import {prepareSource,reviewPacket} from "./aha-redaksjonsbro.mjs";
export function receiveAhaEditorialResult(rawSource,result){
 const s=prepareSource(rawSource);
 if(result?.schema!=="aha.paradisavisa.editorial-result.v1"||result.status!=="pending_editorial_review"||result.source?.atlas_id!==s.atlas_id||result.source?.title!==s.title||result.source?.url!==s.url||result.source?.published_at!==s.published_at||result.source?.sha256!==s.sha256)throw Error("result_source_mismatch");
 if(!Array.isArray(result.reference_ids)||result.reference_ids.length>8||new Set(result.reference_ids).size!==result.reference_ids.length||!result.reference_ids.every(v=>typeof v==="string"&&v.length<=180&&/^(candidate|record|series):/.test(v)))throw Error("invalid_reference_ids");
 if(Object.hasOwn(result.source,"text")||Object.hasOwn(result.response||{},"source_text")||Object.hasOwn(result.response||{},"raw_model_output"))throw Error("unexpected_source_or_model_output");
 const packet=reviewPacket(s,result.response);
 return {...packet,analysis:{...packet.analysis,reference_ids:[...result.reference_ids]}};
}
