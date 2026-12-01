import {evaluate} from "./policy.mjs";
import {verifyAgent,simulate,rpc,address} from "./chain.mjs";
const el=id=>document.getElementById(id);
const tx=()=>({from:el("from").value.trim(),to:el("to").value.trim(),value:el("value").value.trim(),data:el("data").value.trim(),chainId:56});
el("scan").addEventListener("submit",e=>{e.preventDefault();try{const r=evaluate(tx(),{maxNativeWei:el("limit").value.trim(),allowedDestinations:el("allow").value.split(",").map(x=>x.trim()).filter(Boolean).map(address)});const h=document.createElement("h3");h.textContent=r.decision+" · "+["No flagged indicators","Caution","High risk","Critical risk"][r.report.risk];h.className="risk"+r.report.risk;const ul=document.createElement("ul");for(const message of [...r.violations,...r.report.findings.map(f=>f.message),r.explanation]){const li=document.createElement("li");li.textContent=message;ul.append(li)}const meter=document.createElement("meter");meter.min=0;meter.max=3;meter.low=1;meter.high=2;meter.optimum=0;meter.value=r.report.risk;meter.setAttribute("aria-label","Risk score");const score=document.createElement("p");score.textContent="Risk score: "+r.report.risk+" / 3";el("result").replaceChildren(h,score,meter,ul)}catch{el("result").textContent="Invalid input or policy. Do not sign."}});
async function action(button,output,work){el(button).disabled=true;el(output).textContent="Checking public BNB RPC…";try{el(output).textContent=await work()}catch(e){el(output).textContent="Check failed: "+(e?.message||"Unknown error")+". No safety conclusion can be drawn."}finally{el(button).disabled=false}}
el("verify").addEventListener("click",()=>action("verify","identity",async()=>{const holder=tx().from;const provider=window.ethereum;const read=provider?.request ? (method,params)=>provider.request({method,params}) : rpc;const r=await verifyAgent(holder,read);if(holder!==tx().from)return "Address changed. Verify again.";return r.holder+": "+(r.hasAgentId?"Agent ID Verified — BNB Smart Chain registry returned a positive balance.":"No Agent ID found — registry returned zero balance.")+" This confirms holder status only, not transaction safety."}));
el("simulate").addEventListener("click",()=>action("simulate","simulation",async()=>{const t=tx();const r=await simulate(t);return "Call completed for "+t.to+". "+r.warning}));
el("check").addEventListener("click",()=>action("check","chain",async()=>{const a=address(tx().to);if(BigInt(await rpc("eth_chainId",[]))!==56n)throw Error();const code=await rpc("eth_getCode",[a,"latest"]);if(!/^0x(?:[0-9a-f]{2})*$/i.test(code))throw Error();return a+": "+(code==="0x"?"No deployed bytecode returned.":"Deployed bytecode detected.")+" This does not establish safety."}));
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{for(const out of ["result","identity","simulation","chain"])el(out).textContent=""});

import {assessAgentTransaction} from "./agent.mjs";
import {previewReceipt} from "./receipt-preview.mjs";
let revision=0;
let pendingReceipt=null;
function clearReceipt(){pendingReceipt=null;if(el("prepareReceipt"))el("prepareReceipt").disabled=true;if(el("receiptStatus"))el("receiptStatus").textContent="";}
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{revision++;clearReceipt()});
el("full").addEventListener("click",()=>action("full","fullresult",async()=>{clearReceipt();const current=revision;const t=tx();const r=await assessAgentTransaction(t,{maxNativeWei:el("limit").value.trim(),allowedDestinations:el("allow").value.split(",").map(x=>x.trim()).filter(Boolean).map(address)});let eligible=null;let preview="Receipt preview unavailable.";try{const p=await previewReceipt(r);eligible=p;preview="UNSIGNED RECEIPT PREVIEW\nHolder: "+p.holder+"\nRisk: "+p.risk+"/3\nMethod: "+p.method+"\nNo on-chain recording or execution authorized.";}catch{}if(current!==revision||JSON.stringify(t)!==JSON.stringify(tx()))return "Inputs changed. Run assessment again.";pendingReceipt=eligible;if(el("prepareReceipt"))el("prepareReceipt").disabled=!eligible;return ["SECURITY ASSESSMENT", "Decision: "+r.assessment.decision, "Risk: "+r.assessment.report.risk+"/3", "Identity: "+r.identity.status, "Simulation: "+r.simulation.status, "Policy violations: "+r.assessment.violations.length, ...r.assessment.violations, "Manual review required. No execution authorized.", "Receipt digest: "+r.evidence.digest, "Receipt: local self-attested; not recorded on-chain.", "Simulation does not guarantee safety.",preview].join("\n")}));
for(const id of ["from","to","value","data","limit","allow"])el(id).addEventListener("input",()=>{el("fullresult").textContent=""});

function demo(risky){el("demoStatus").textContent=risky?"Running unlimited approval demo…":"Running ordinary transfer demo…";revision++;clearReceipt();el("from").value="0x"+"1".repeat(40);el("to").value="0x"+"2".repeat(40);el("value").value=risky?"0":"1000000000000000";el("limit").value="1000000000000000";el("allow").value="";el("data").value=risky?"0x095ea7b3"+"0".repeat(24)+"3".repeat(40)+"f".repeat(64):"0x";for(const id of ["identity","simulation","chain","fullresult"])el(id).textContent="";el("scan").dispatchEvent(new Event("submit",{cancelable:true}));el("demoStatus").textContent=(risky?"Unlimited approval":"Ordinary transfer")+" demo loaded. Results below. No funds sent.";el("result").scrollIntoView({block:"center",behavior:"auto"})}
el("demoRisk").addEventListener("click",()=>demo(true));el("demoReview").addEventListener("click",()=>demo(false));

if(el("demoStatus"))el("demoStatus").textContent="Security engine ready. Choose a demo.";

import {connectWallet} from "./wallet.mjs";
if(el("connectWallet")){
 const provider=window.ethereum;
 let generation=0;
 const clear=()=>{generation++;el("from").value="";el("from").dispatchEvent(new Event("input"));el("walletStatus").textContent="Wallet changed or disconnected. Reconnect to continue."};
 if(provider?.on){provider.on("accountsChanged",clear);provider.on("chainChanged",clear);provider.on("disconnect",clear)}
 el("connectWallet").addEventListener("click",async()=>{el("connectWallet").disabled=true;const current=++generation;try{const account=await connectWallet(provider);if(current!==generation)return;el("from").value=account;el("from").dispatchEvent(new Event("input"));el("walletStatus").textContent="Address loaded: "+account+" (no signing)."}catch(e){if(current===generation)el("walletStatus").textContent=e.message||"Connection failed."}finally{el("connectWallet").disabled=false}});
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
 const p=pendingReceipt;const current=revision;if(!p)throw Error("Run eligible assessment first");
 const identity=await verifyAgent(p.holder);if(!identity.hasAgentId)throw Error("Agent ID required");
 if(current!==revision||p!==pendingReceipt)throw Error("Assessment changed");
 return ["UNSIGNED SECURITY RECEIPT","Contract: 0x2841B46a87189676DF8A62F763149f318f350887","Holder: "+p.holder,"Digest: "+p.digest,"Risk: "+p.risk,"Native value: 0 BNB","Method: "+p.method,"No transaction sent. Recording requires separate wallet confirmation and gas."].join("\\n").replaceAll("\\n","\n");
}));

// Manual recording via verified explorer. No dashboard broadcast.
if(el("prepareReceipt")){
 const link=document.createElement("a");link.href="https://bscscan.com/address/0x2841B46a87189676DF8A62F763149f318f350887#writeContract";link.textContent="Open BscScan — Record Security Receipt";link.hidden=true;el("receiptStatus").after(link);
 const copy=document.createElement("button");copy.type="button";copy.textContent="Copy receipt digest";copy.hidden=true;link.after(copy);
 const hide=()=>{link.hidden=true;copy.hidden=true;};
 for(const id of ["from","to","value","data","limit","allow","full","demoRisk","demoReview","connectWallet"])el(id).addEventListener(["from","to","value","data","limit","allow"].includes(id)?"input":"click",hide);
 el("prepareReceipt").addEventListener("click",()=>{hide();const p=pendingReceipt;const current=revision;if(!p)return;verifyAgent(p.holder).then(identity=>{if(!identity.hasAgentId||current!==revision||p!==pendingReceipt)return;link.hidden=false;copy.hidden=false;}).catch(()=>{});});
 copy.addEventListener("click",async()=>{if(!pendingReceipt)return;try{await navigator.clipboard.writeText(pendingReceipt.digest);copy.textContent="Digest copied";}catch{copy.textContent="Copy digest manually from preview";}});
}

// Initial read-only adoption query; failures remain visible, never treated as zero.
if(el("refreshCount"))el("refreshCount").click();
