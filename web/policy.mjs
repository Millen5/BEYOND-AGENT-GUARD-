import {inspect} from "./risk.mjs";
export function evaluate(tx,policy={}){
 const report=inspect(tx);const violations=[];
 const limit=BigInt(policy.maxNativeWei??"0");if(limit<0n)throw Error("Invalid policy limit");
 try{if(BigInt(tx.value??"0")>limit)violations.push("Native transfer exceeds configured limit.");}catch{violations.push("Invalid native value.");}
 const allowed=(policy.allowedDestinations??[]).map(a=>a.toLowerCase());
 if(allowed.length&&!allowed.includes(String(tx.to??"").toLowerCase()))violations.push("Destination is not allowlisted.");
 if(report.findings.some(f=>f.code==="UNLIMITED"||f.code==="OPERATOR")&&policy.blockBroadPermissions!==false)violations.push("Broad token or NFT permission blocked.");
 if(report.risk>=3)violations.push("Critical static risk indicator detected.");
 const decision=violations.length?"BLOCK":"REVIEW";
 return {decision,violations,report,explanation:decision==="BLOCK"?"Do not sign until the listed policy violations are resolved.":"Manual review is required. Static inspection cannot establish transaction safety.",engine:"deterministic-policy-v1"};
}
