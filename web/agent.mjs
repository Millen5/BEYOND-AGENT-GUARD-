import {evaluate} from "./policy.mjs";
import {verifyAgent,simulate} from "./chain.mjs";
import {evidence} from "./receipt.mjs";
export async function assessAgentTransaction(tx,policy={},deps={verifyAgent,simulate,evidence}){
 const assessment=evaluate(tx,policy);
 let identity={status:"unverified"},simulation={status:"not-run"};
 try{const r=await deps.verifyAgent(tx.from);identity={status:r.hasAgentId?"holder":"not-holder",holder:r.holder,registry:r.registry};}catch{}
 if(identity.status==="holder"&&assessment.decision!=="BLOCK"){
  try{simulation=await deps.simulate(tx);}catch{simulation={status:"failed-or-unavailable"};}
 }
 const decision=assessment.decision==="BLOCK"||identity.status!=="holder"||simulation.status!=="call-completed"?"BLOCK":"REVIEW";
 const final={...assessment,decision,violations:[...assessment.violations,...(identity.status!=="holder"?["Agent ID ownership not verified."]:[]),...(simulation.status==="failed-or-unavailable"?["Simulation failed or unavailable."]:[])],explanation:decision==="BLOCK"?"Do not sign. Resolve the listed violations.":"Manual review required; no authorization to execute."};
 return {version:1,identity,simulation,assessment:final,evidence:await deps.evidence(tx,final,{identity,simulation,policy}),executionAuthorized:false};
}
