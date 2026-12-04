import {address,REGISTRY,rpc} from "./chain.mjs";
export const GUARD="0x2841b46a87189676df8a62f763149f318f350887";
export const RECORD_SELECTOR="0x47214c31";
export const ASSESSMENT_TOPIC="0x3e66ca9febf1580ee0420380009c3465f13d607119c6b6e8c62dd486ec8670f1";
const hash=v=>typeof v==="string"&&/^0x[0-9a-f]{64}$/i.test(v);
const word=n=>BigInt(n).toString(16).padStart(64,"0");
const eq=(a,b)=>typeof a==="string"&&typeof b==="string"&&a.toLowerCase()===b.toLowerCase();
const qty=v=>{if(typeof v!=="string"||!/^0x(?:0|[1-9a-f][0-9a-f]*)$/i.test(v))throw Error("Invalid quantity");return BigInt(v);};
export function unsignedReceipt(p){
 if(p?.chainId!==56||p.status!=="local-preview-only"||p.executionAuthorized!==false||p.method!=="recordAssessment(bytes32,uint8)"||!hash(p.digest)||/^0x0{64}$/i.test(p.digest)||!Number.isInteger(p.risk)||p.risk<0||p.risk>3)throw Error("Invalid local receipt");
 const holder=address(p.holder);
 return Object.freeze({chainId:56,from:holder,to:GUARD,value:"0x0",data:RECORD_SELECTOR+p.digest.slice(2).toLowerCase()+word(p.risk),digest:p.digest.toLowerCase(),risk:p.risk,status:"unsigned-review-only",executionAuthorized:false});
}
export async function checkReceipt(p,txHash,read=rpc,{confirmations=12}={}){
 const u=unsignedReceipt(p);if(!hash(txHash))throw Error("Invalid transaction hash");
 if(!Number.isSafeInteger(confirmations)||confirmations<12)throw Error("Invalid confirmation threshold");
 if(qty(await read("eth_chainId",[]))!==56n)throw Error("Wrong network");
 const receipt=await read("eth_getTransactionReceipt",[txHash]);
 if(receipt===null)return {status:"pending"};
 if(!eq(receipt.transactionHash,txHash)||!hash(receipt.blockHash))throw Error("Receipt mismatch");
 if(receipt.status==="0x0")return {status:"reverted"};
 if(receipt.status!=="0x1")throw Error("Unknown receipt status");
 const tx=await read("eth_getTransactionByHash",[txHash]);
 if(!tx||!eq(tx.hash,txHash)||!eq(tx.from,u.from)||!eq(tx.to,GUARD)||!eq(tx.input,u.data)||qty(tx.value)!==0n||!eq(tx.blockHash,receipt.blockHash)||qty(tx.blockNumber)!==qty(receipt.blockNumber))throw Error("Transaction mismatch");
 if(!eq(receipt.from,u.from)||!eq(receipt.to,GUARD))throw Error("Receipt sender or destination mismatch");
 const matching=(Array.isArray(receipt.logs)?receipt.logs:[]).filter(l=>eq(l.address,GUARD)&&l.removed!==true&&eq(l.transactionHash,txHash)&&eq(l.blockHash,receipt.blockHash)&&Array.isArray(l.topics)&&l.topics.length===3&&eq(l.topics[0],ASSESSMENT_TOPIC)&&eq(l.topics[1],"0x"+u.from.slice(2).padStart(64,"0"))&&eq(l.topics[2],u.digest)&&eq(l.data,"0x"+word(u.risk)));
 if(matching.length!==1)throw Error("Assessment event missing or ambiguous");
 const block=await read("eth_getBlockByNumber",[receipt.blockNumber,false]);
 if(!block||!eq(block.hash,receipt.blockHash)||qty(block.number)!==qty(receipt.blockNumber))return {status:"reorg-or-unavailable"};
 const tip=qty(await read("eth_blockNumber",[])),height=qty(receipt.blockNumber);
 if(tip<height)return {status:"reorg-or-unavailable"};
 const depth=tip-height+1n;if(depth<BigInt(confirmations))return {status:"confirming",confirmations:depth.toString()};
 const recorded=await read("eth_call",[{to:GUARD,data:"0x04f55d86"+u.from.slice(2).padStart(64,"0")+u.digest.slice(2)},"latest"]);
 if(!eq(recorded,"0x"+word(1)))throw Error("Receipt not recorded in current state");
 const count=await read("eth_call",[{to:GUARD,data:"0x6fd0a489"},"latest"]);
 if(!hash(count))throw Error("Invalid holder count");
 const again=await read("eth_getBlockByNumber",[receipt.blockNumber,false]);
 if(!again||!eq(again.hash,receipt.blockHash))return {status:"reorg-or-unavailable"};
 return {status:"confirmed",confirmations:depth.toString(),holderCount:BigInt(count).toString(),hash:txHash,warning:"Observed chain receipt, not independent certification or official contest eligibility."};
}
export async function pollReceipt(p,txHash,{read=rpc,attempts=30,intervalMs=4000,wait=ms=>new Promise(r=>setTimeout(r,ms)),onUpdate=()=>{},cancelled=()=>false}={}){
 if(!Number.isInteger(attempts)||attempts<1||attempts>60)throw Error("Invalid polling attempts");
 for(let i=0;i<attempts;i++){if(cancelled())return {status:"cancelled"};const result=await checkReceipt(p,txHash,read);if(cancelled())return {status:"cancelled"};onUpdate(result);if(["confirmed","reverted"].includes(result.status))return result;if(i+1<attempts)await wait(intervalMs);}
 return {status:"timeout"};
}

// Read-only preflight of the receipt call, not the inspected original transaction.
// Runtime was independently verified in CI; this checks current code presence and registry,
// not a fresh exact-bytecode comparison. No authorization is inferred from the public holder.
export async function preflightReceipt(p,read=rpc){
 const u=unsignedReceipt(p);
 if(qty(await read("eth_chainId",[]))!==56n)throw Error("Wrong network");
 for(const target of [GUARD,REGISTRY]){
  const code=await read("eth_getCode",[target,"latest"]);
  if(typeof code!=="string"||!/^0x(?:[0-9a-f]{2})+$/i.test(code))throw Error("Contract code unavailable");
 }
 const registry=await read("eth_call",[{to:GUARD,data:"0x7b103999"},"latest"]);
 if(!eq(registry,"0x"+REGISTRY.slice(2).padStart(64,"0")))throw Error("Registry mismatch");
 const balance=await read("eth_call",[{to:REGISTRY,data:"0x70a08231"+u.from.slice(2).padStart(64,"0")},"latest"]);
 if(!hash(balance)||BigInt(balance)===0n)throw Error("Agent ID holder required");
 const duplicate=await read("eth_call",[{to:GUARD,data:"0x04f55d86"+u.from.slice(2).padStart(64,"0")+u.digest.slice(2)},"latest"]);
 if(!eq(duplicate,"0x"+word(0)))throw Error("Duplicate receipt or invalid recorded response");
 const call={from:u.from,to:u.to,data:u.data,value:u.value};
 if(await read("eth_call",[call,"latest"])!=="0x")throw Error("Unexpected receipt simulation return");
 const gas=qty(await read("eth_estimateGas",[call]));
 const gasPrice=qty(await read("eth_gasPrice",[]));
 const available=qty(await read("eth_getBalance",[u.from,"latest"]));
 if(gas===0n||gasPrice===0n)throw Error("Invalid gas estimate");
 const fee=gas*gasPrice;
 return Object.freeze({status:available>=fee?"preflight-passed":"insufficient-estimated-gas-balance",estimatedGas:gas.toString(),gasPriceWei:gasPrice.toString(),estimatedFeeWei:fee.toString(),walletBalanceWei:available.toString(),executionAuthorized:false,warning:"Read-only estimates at current state; gas can change. No signing, no broadcast, no guarantee of execution."});
}
