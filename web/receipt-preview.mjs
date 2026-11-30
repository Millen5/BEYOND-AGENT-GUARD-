// Local preview only. Never signs or broadcasts.
export async function previewReceipt(result){
 if(result?.executionAuthorized!==false||result.identity?.status!=="holder"||result.assessment?.decision!=="REVIEW")throw Error("Assessment not eligible for receipt preview");
 const e=result.evidence;
 if(typeof e?.payload!=="string"||!/^0x[0-9a-f]{64}$/.test(e.digest))throw Error("Invalid evidence");
 const p=JSON.parse(e.payload);
 if(p.version!==2||p.chainId!==56||p.executionAuthorized!==false||p.decision!=="REVIEW"||p.identity?.status!=="holder"||p.simulation?.status!=="call-completed"||p.from!==result.identity.holder?.toLowerCase()||p.risk!==result.assessment.report.risk||!Number.isInteger(p.risk)||p.risk<0||p.risk>3)throw Error("Evidence mismatch");
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(e.payload));
 const digest="0x"+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("");
 if(digest!==e.digest)throw Error("Digest mismatch");
 return {chainId:56,holder:p.from,digest,risk:p.risk,method:"recordAssessment(bytes32,uint8)",status:"local-preview-only",executionAuthorized:false};
}
