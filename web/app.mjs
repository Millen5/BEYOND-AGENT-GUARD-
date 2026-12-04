import {evaluate} from "./policy.mjs";
import {verifyAgent,simulate,rpc,address,REGISTRY} from "./chain.mjs";
const el=id=>document.getElementById(id);
const tx=()=>({from:el("from").value.trim(),to:el("to").value.trim(),value:el("value").value.trim(),data:el("data").value.trim(),chainId:56});
el("scan").addEventListener("submit",e=>{e.preventDefault();try{const r=evaluate(tx(),{maxNativeWei:el("limit").value.trim(),allowedDestinations:el("allow").value.split(",").map(x=>x.trim()).filter(Boolean).map(address)});const h=document.createElement("h3");h.textContent=r.decision+" · "+["No flagged indicators","Caution","High risk","Critical risk"][r.report.risk];h.className="risk"+r.report.risk;const ul=document.createElement("ul");for(const message of [...r.violations,...r.report.findings.map(f=>f.message),r.explanation]){const li=document.createElement("li");li.textContent=message;ul.append(li)}const meter=document.createElement("meter");meter.min=0;meter.max=3;meter.low=1;meter.high=2;meter.optimum=0;meter.value=r.report.risk;meter.setAttribute("aria-label","Risk score");const score=document.createElement("p");score.textContent="Risk score: "+r.report.risk+" / 3";el("result").replaceChildren(h,score,meter,ul)}catch{el("result").textContent="Invalid input or policy. Do not sign."}});
async function action(button,output,work){const started=revision;const scoped=button!=="refreshCount";el(button).disabled=true;el(output).textContent="Checking public BNB RPC…";try{const message=await work();if(!scoped||started===revision)el(output).textContent=message;}catch(e){if(!scoped||started===revision)el(output).textContent="Check failed: "+(e?.message||"Unknown error")+". No safety conclusion can be drawn."}finally{el(button).disabled=button==="prepareReceipt"?!pendingReceipt:false;}}
el("verify").addEventListener("click",()=>action("verify","identity",async()=>{const holder=tx().from;const r=await verifyAgent(holder);if(holder!==tx().from)return "Address changed. Verify again.";return r.holder+": "+(r.hasAgentId?"Agent ID Verified — BNB Smart Chain registry returned a positive balance.":"No Agent ID found — registry returned zero balance.")+" This confirms holder status only, not transaction safety."}));
el("simulate").addEventListener("click",()=>action("simulate","simulation",async()=>{const t=tx();const r=await simulate(t);return "Call completed for "+t.to+". "+r.warning}));
el("check").addEventListener("click",()=>action("check","chain",async()=>{const a=address(tx().to);if(BigInt(await rpc("eth_chainId",[]))!==56n)throw Error();const code=await rpc("eth_getCode",[a,"latest"]);if(!/^0x(?:[0-9a-f]{2})*$/i.test(code))throw Error();return a+": "+(code==="0x"?"No deployed bytecode returned.":"Deployed bytecode detected.")+" This does not establish safety."}));
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{for(const out of ["result","identity","simulation","chain"])el(out).textContent=""});

import {assessAgentTransaction} from "./agent.mjs";
import {previewReceipt} from "./receipt-preview.mjs";
import {unsignedReceipt,pollReceipt,preflightReceipt} from "./receipt-recording.mjs";
let trackingGeneration=0;
let revision=0;
let pendingReceipt=null;
let preparedReceipt=null;
function clearReceipt(){trackingGeneration++;el("receiptPreflight").hidden=true;el("preflightStatus").textContent="";el("unsignedTx").textContent="";el("receiptTracking").hidden=true;el("existingHash").value="";el("trackingStatus").textContent="";pendingReceipt=null;preparedReceipt=null;if(el("copyPrepared"))el("copyPrepared").hidden=true;if(el("copyStatus"))el("copyStatus").textContent="";if(el("prepareReceipt"))el("prepareReceipt").disabled=true;if(el("receiptStatus"))el("receiptStatus").textContent="";}
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{revision++;clearReceipt()});
el("full").addEventListener("click",()=>action("full","fullresult",async()=>{clearReceipt();const current=revision;const t=tx();const r=await assessAgentTransaction(t,{maxNativeWei:el("limit").value.trim(),allowedDestinations:el("allow").value.split(",").map(x=>x.trim()).filter(Boolean).map(address)});let eligible=null;let preview="Receipt preview unavailable.";try{const p=await previewReceipt(r);eligible=p;preview="UNSIGNED RECEIPT PREVIEW\nHolder: "+p.holder+"\nRisk: "+p.risk+"/3\nMethod: "+p.method+"\nNo on-chain recording or execution authorized.";}catch{}if(current!==revision||JSON.stringify(t)!==JSON.stringify(tx()))return "Inputs changed. Run assessment again.";pendingReceipt=eligible;if(el("prepareReceipt"))el("prepareReceipt").disabled=!eligible;return ["SECURITY ASSESSMENT", "Decision: "+r.assessment.decision, "Risk: "+r.assessment.report.risk+"/3", "Identity: "+r.identity.status, "Simulation: "+r.simulation.status, "Policy violations: "+r.assessment.violations.length, ...r.assessment.violations, "Manual review required. No execution authorized.", "Receipt digest: "+r.evidence.digest, "Receipt: local self-attested; not recorded on-chain.", "Simulation does not guarantee safety.",preview].join("\n")}));
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{el("fullresult").textContent=""});

function demo(risky){el("manualHolder").value="";el("demoStatus").textContent=risky?"Running unlimited approval demo…":"Running ordinary transfer demo…";revision++;clearReceipt();el("from").value="0x"+"1".repeat(40);el("to").value="0x"+"2".repeat(40);el("value").value=risky?"0":"1000000000000000";el("limit").value="1000000000000000";el("allow").value="";el("data").value=risky?"0x095ea7b3"+"0".repeat(24)+"3".repeat(40)+"f".repeat(64):"0x";for(const id of ["identity","simulation","chain","fullresult"])el(id).textContent="";el("scan").dispatchEvent(new Event("submit",{cancelable:true}));el("demoStatus").textContent=(risky?"Unlimited approval":"Ordinary transfer")+" demo loaded. Results below. No funds sent.";el("result").scrollIntoView({block:"center",behavior:"auto"})}
el("demoRisk").addEventListener("click",()=>demo(true));el("demoReview").addEventListener("click",()=>demo(false));

if(el("demoStatus"))el("demoStatus").textContent="Security engine ready. Choose a demo.";

import {connectWallet,discoverWallets} from "./wallet.mjs";
if(el("connectWallet")){
 let providers=[],generation=0,activeProvider=null;const observed=new WeakSet();
 const clear=()=>{generation++;el("from").value="";el("manualHolder").value="";el("from").dispatchEvent(new Event("input"));el("walletStatus").textContent="Wallet changed. Reconnect or enter an address.";};
 const setHolder=account=>{el("from").value=account;el("manualHolder").value=account;el("from").dispatchEvent(new Event("input"));el("walletStatus").textContent="Public address loaded: "+account;el("verify").click();};
 discoverWallets(window,list=>{const previous=el("walletChoice").value;providers=list;el("walletChoice").replaceChildren(...list.map((p,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=p.name;return o;}));if(previous!==""&&Number(previous)<list.length)el("walletChoice").value=previous;});
 el("walletChoice").addEventListener("change",()=>{activeProvider=null;clear();});
 el("manualHolder").addEventListener("input",()=>{generation++;activeProvider=null;el("from").value="";el("from").dispatchEvent(new Event("input"));});
 el("loadHolder").addEventListener("click",()=>{generation++;activeProvider=null;try{setHolder(address(el("manualHolder").value.trim()));}catch(e){el("walletStatus").textContent=e.message;}});
 el("connectWallet").addEventListener("click",async()=>{el("connectWallet").disabled=true;const current=++generation;try{const provider=providers[Number(el("walletChoice").value)]?.provider;const account=await connectWallet(provider);if(current!==generation)return;activeProvider=provider;if(provider?.on&&!observed.has(provider)){observed.add(provider);for(const event of ["accountsChanged","chainChanged","disconnect"])provider.on(event,()=>{if(activeProvider===provider)clear();});}setHolder(account);}catch(e){if(current===generation)el("walletStatus").textContent=e.message;}finally{el("connectWallet").disabled=false;}});
 el("identityExample").addEventListener("click",()=>{try{const holder=address(el("from").value.trim());el("to").value=REGISTRY;el("value").value="0";el("limit").value="0";el("allow").value="";el("data").value="0x70a08231"+holder.slice(2).padStart(64,"0");el("to").dispatchEvent(new Event("input"));el("demoStatus").textContent="Real registry balance query loaded; no assets move. Run complete assessment to review."; }catch(e){el("demoStatus").textContent="Load a valid public Agent ID address first.";}});
}
// Mainnet adoption: read only, never infer zero from an RPC failure.
if(el("refreshCount"))el("refreshCount").addEventListener("click",()=>action("refreshCount","holderCount",async()=>{
 if(el("adoptionNumber"))el("adoptionNumber").textContent="— / 30";if(el("adoptionProgress"))el("adoptionProgress").removeAttribute("value");const contract="0x2841b46a87189676df8a62f763149f318f350887";
 if(BigInt(await rpc("eth_chainId",[]))!==56n)throw Error("Wrong chain");
 const code=await rpc("eth_getCode",[contract,"latest"]);if(!/^0x(?:[0-9a-f]{2})+$/i.test(code))throw Error("Contract unavailable");
 const registry=await rpc("eth_call",[{to:contract,data:"0x7b103999"},"latest"]);
 if(registry.toLowerCase()!=="0x"+"0".repeat(24)+"60b9262456de011f7d15a54cdd8c48baaa8b022f")throw Error("Registry mismatch");
 const count=await rpc("eth_call",[{to:contract,data:"0x6fd0a489"},"latest"]);
 if(!/^0x[0-9a-f]{64}$/i.test(count))throw Error("Invalid count response");
 const n=BigInt(count);if(el("adoptionNumber"))el("adoptionNumber").textContent=n.toString()+" / 30";if(el("adoptionProgress"))el("adoptionProgress").value=Number(n>30n?30n:n);return n.toString()+" / 30 distinct historical receipt holders. Self-attested receipts; not independent safety certifications or proof of contest eligibility.";
}));

if(el("prepareReceipt"))el("prepareReceipt").addEventListener("click",()=>action("prepareReceipt","receiptStatus",async()=>{
 trackingGeneration++;preparedReceipt=null;el("receiptPreflight").hidden=true;el("preflightStatus").textContent="";el("unsignedTx").textContent="";el("receiptTracking").hidden=true;el("existingHash").value="";el("trackingStatus").textContent="";el("copyPrepared").hidden=true;el("copyStatus").textContent="";
 const p=pendingReceipt,current=revision;if(!p)throw Error("Run eligible assessment first");
 const identity=await verifyAgent(p.holder);if(!identity.hasAgentId)throw Error("Agent ID required");
 if(current!==revision||p!==pendingReceipt)throw Error("Assessment changed");
 const u=unsignedReceipt(p);preparedReceipt=p;el("copyPrepared").hidden=false;el("unsignedTx").textContent="UNSIGNED CALL DATA — NOT AUTHORIZED FOR EXECUTION\n"+JSON.stringify(u,null,2);el("receiptTracking").hidden=false;el("receiptPreflight").hidden=false;
 return ["UNSIGNED SECURITY RECEIPT","Contract: 0x2841B46a87189676DF8A62F763149f318f350887","Holder: "+p.holder,"Digest: "+p.digest,"Risk: "+p.risk,"Native value: 0 BNB","Method: "+p.method,"Preview only. No transaction sent; recording disabled in V2."].join("\n");
}));
el("copyPrepared").addEventListener("click",async()=>{const p=preparedReceipt;if(!p||p!==pendingReceipt)return;try{await navigator.clipboard.writeText(p.digest);if(p===preparedReceipt)el("copyStatus").textContent="Digest copied.";}catch{if(p===preparedReceipt)el("copyStatus").textContent="Copy digest manually from the preview.";}});
el("preflightReceipt").addEventListener("click",async()=>{
 const p=preparedReceipt,started=revision;
 if(!p)return;const button=el("preflightReceipt"),out=el("preflightStatus");
 button.disabled=true;out.textContent="Checking receipt call and estimated gas without signing…";
 try{const result=await preflightReceipt(p);if(p===preparedReceipt&&started===revision)out.textContent=JSON.stringify(result,null,2);}
 catch(e){if(p===preparedReceipt&&started===revision)out.textContent="Preflight failed: "+e.message;}
 finally{button.disabled=false;}
});
el("existingHash").addEventListener("input",()=>{trackingGeneration++;el("trackingStatus").textContent="Hash changed. Track again.";});
el("stopTracking").addEventListener("click",()=>{trackingGeneration++;el("trackingStatus").textContent="Tracking stopped.";});
el("trackReceipt").addEventListener("click",async()=>{
 const p=preparedReceipt,hash=el("existingHash").value.trim(),generation=++trackingGeneration;
 if(!p)return;const cancelled=()=>generation!==trackingGeneration||p!==preparedReceipt;
 el("trackReceipt").disabled=true;el("trackingStatus").textContent="Checking existing transaction…";
 try{const result=await pollReceipt(p,hash,{cancelled,onUpdate:x=>{if(!cancelled())el("trackingStatus").textContent=x.status+(x.confirmations?" · "+x.confirmations+" confirmations":"");}});
 if(!cancelled()){el("trackingStatus").textContent=result.status+(result.confirmations?" · "+result.confirmations+" confirmations":"");if(result.status==="confirmed")el("refreshCount").click();}
 }catch(e){if(!cancelled())el("trackingStatus").textContent="Tracking failed: "+e.message;}finally{el("trackReceipt").disabled=false;}
});
// Initial read-only adoption query; failures remain visible, never treated as zero.
if(el("refreshCount"))el("refreshCount").click();
