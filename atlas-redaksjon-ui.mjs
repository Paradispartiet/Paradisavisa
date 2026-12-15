import {openReview,makeProposal,verifyProposal} from "./atlas-redaksjon.mjs";
const $=id=>document.getElementById(id),say=t=>{$("review-status").textContent=t;},el=(tag,value)=>{const n=document.createElement(tag);n.textContent=value;return n;};
let session=null,proposal=null,busy=false,sequence=0,verifySequence=0;
const classificationNames={source_observation:"Kildeobservasjon",attributed_claim:"Kildepåstand – ikke uavhengig bekreftet",editorial_interpretation:"Redaksjonell tolkning"};
const loadFile=async id=>{const f=$(id).files[0];if(!f||f.size>2000000)throw Error("Velg en gyldig JSON-fil under 2 MB");return JSON.parse(await f.text());};
const loadRegister=async()=>{const r=await fetch("kategoriatlas-kunnskap.json",{cache:"no-store"});if(!r.ok)throw Error("Fagregisteret kan ikke lastes");return r.json();};
function clearProposal(){proposal=null;$("download").disabled=true;$("proposal-status").textContent="";}
function clear(){session=null;clearProposal();$("source-text").textContent="";$("source-info").textContent="";$("candidate").replaceChildren();$("evidence").replaceChildren();$("record").replaceChildren();$("review-form").hidden=true;}
function updateRecord(){
 clearProposal();const id=$("record").value,r=session?.register.records.find(x=>x.id===id);
 $("record-key").disabled=!!r;$("record-key").value=r?.key||"";
 $("record-version").textContent=r?"Eksisterende oppføring – ny revisjon "+(r.revisions.length+1):"Ny oppføring – revisjon 1";
}
function selectCandidate(){
 clearProposal();$("evidence").replaceChildren();const c=session?.candidates.find(x=>x.id===$("candidate").value);if(!c){$("propose").disabled=true;return;}
 $("evidence").append(el("p",classificationNames[c.classification]||"Uavklart slutning"),el("pre",JSON.stringify(c.value,null,2)));
 for(const q of c.quotes){$("evidence").append(el("blockquote",q.text));if(q.ambiguous)$("evidence").append(el("p","Merk: Tekstbelegget forekommer flere steder i originalkilden."));}
 $("propose").disabled=!c.eligible||busy;$("evidence-checked").checked=false;$("rights-checked").checked=false;
}
function invalidateVerification(){verifySequence++;$("verify-status").textContent="Filer endret. Kontroller forslaget på nytt.";}
for(const id of ["source-file","result-file"])$(id).addEventListener("change",()=>{sequence++;invalidateVerification();clear();say("Filer endret. Kontroller på nytt.");});
$("proposal-file").addEventListener("change",invalidateVerification);
$("open").addEventListener("click",async()=>{if(busy)return;const ticket=++sequence;busy=true;clear();$("open").disabled=true;try{
 const [source,result,register]=await Promise.all([loadFile("source-file"),loadFile("result-file"),loadRegister()]);
 if(ticket!==sequence)return;session=openReview(source,result,register);
 $("source-info").textContent=session.packet.source.title+" · "+session.packet.source.published_at;
 $("source-text").textContent=source.text;
 for(const c of session.candidates){const o=el("option",(c.eligible?"":"Uavklart – kan ikke godkjennes: ")+(c.value.label||c.value.text||c.value.from+" → "+c.value.to).slice(0,150));o.value=c.id;$("candidate").append(o);}
 $("record").append(el("option","Ny oppføring"));$("record").options[0].value="";
 for(const r of register.records.filter(r=>r.atlas_id===session.packet.atlas_id)){const o=el("option",r.revisions.at(-1).title);o.value=r.id;$("record").append(o);}
 $("review-form").hidden=false;updateRecord();say(session.candidates.length+" kandidater. Kildehash og tekstbelegg kontrollert. Les originalen før godkjenning.");
 }catch(e){if(ticket===sequence)say("Mottak stoppet: "+e.message);}finally{busy=false;$("open").disabled=false;if(ticket===sequence)selectCandidate();}});
$("candidate").addEventListener("change",()=>{sequence++;selectCandidate();});$("record").addEventListener("change",()=>{sequence++;updateRecord();});
for(const id of ["record-key","title","topic","summary","note","reviewer","date","evidence-checked","rights-checked"])$(id).addEventListener("input",()=>{sequence++;clearProposal();});
$("propose").addEventListener("click",async()=>{if(busy||!session)return;const snapshot=session,ticket=sequence;busy=true;clearProposal();$("propose").disabled=true;try{
 const c=snapshot.candidates.find(x=>x.id===$("candidate").value),r=snapshot.register.records.find(x=>x.id===$("record").value);
 const decision={schema:"paradisavisa.atlas-review-decision.v1",action:"approve",candidate_id:c.id,evidence_checked:$("evidence-checked").checked,publication_rights_confirmed:$("rights-checked").checked,record_key:r?.key||$("record-key").value.trim(),expected_version:r?.revisions.length||0,title:$("title").value.trim(),topic:$("topic").value.trim(),summary:$("summary").value.trim(),classification:c.classification,review_note:$("note").value.trim(),reviewer:$("reviewer").value.trim(),reviewed_at:$("date").value,links:r?.revisions.at(-1).links||[]};
 const latest=await loadRegister();if(ticket!==sequence||snapshot!==session)return;
 proposal=makeProposal(snapshot,decision,latest);$("download").disabled=false;$("proposal-status").textContent="Forslag klart for separat GitHub-kontroll. Ikke publisert.";
 }catch(e){if(ticket===sequence)$("proposal-status").textContent="Forslag avvist: "+e.message;}finally{busy=false;const selected=session?.candidates.find(x=>x.id===$("candidate").value);$("propose").disabled=!selected?.eligible;}});
$("download").addEventListener("click",()=>{if(!proposal)return;const url=URL.createObjectURL(new Blob([JSON.stringify(proposal,null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="atlas-registerforslag.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("reset").addEventListener("click",()=>{sequence++;invalidateVerification();clear();$("proposal-file").value="";$("source-file").value="";$("result-file").value="";$("source-text").textContent="";$("source-info").textContent="";say("Arbeidsrom tømt.");});

$("verify").addEventListener("click",async()=>{const ticket=++verifySequence;$("verify").disabled=true;$("verify-status").textContent="Rekonstruerer forslag mot gjeldende register …";try{
 const [source,result,proposal,register]=await Promise.all([loadFile("source-file"),loadFile("result-file"),loadFile("proposal-file"),loadRegister()]);
 if(ticket!==verifySequence)return;
 const verified=verifyProposal(source,result,register,proposal);
 $("verify-status").textContent="Rekonstruksjon samsvarer: "+verified.record_id+" · revisjon "+verified.revision+". Ikke publisert. Redaksjonell autorisasjon og modellresponsens autentisitet er ikke verifisert.";
 }catch(e){if(ticket===verifySequence)$("verify-status").textContent="Kontroll avvist: "+e.message;}finally{$("verify").disabled=false;}});
