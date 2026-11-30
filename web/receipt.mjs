// Local evidence digest, not an audit certificate or an on-chain receipt.
export async function evidence(tx,assessment,context=null){
 const payload=JSON.stringify({version:context?2:1,chainId:tx.chainId??56,from:String(tx.from||"").toLowerCase(),to:String(tx.to||"").toLowerCase(),value:String(tx.value??"0"),data:String(tx.data||"0x").toLowerCase(),decision:assessment.decision,risk:assessment.report.risk,findings:assessment.report.findings,violations:assessment.violations,...(context?{identity:context.identity,simulation:context.simulation,policy:context.policy,executionAuthorized:false}:{})});
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(payload));
 return {payload,digest:"0x"+Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join(""),algorithm:"SHA-256",status:"local-self-attested"};
}
