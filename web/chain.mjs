// Read-only RPC. No wallet signing or transaction broadcasting.
export const REGISTRY="0x60b9262456de011f7d15a54cdd8c48baaa8b022f";
const endpoint="https://bsc-dataseed.bnbchain.org";
export function address(a){if(typeof a!=="string"||!/^0x[0-9a-f]{40}$/i.test(a)||/^0x0{40}$/i.test(a))throw Error("Invalid address");return a.toLowerCase()}
export async function rpc(method,params){
 if(!["eth_chainId","eth_getCode","eth_call","eth_estimateGas"].includes(method))throw Error("Read-only methods only");
 const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}),signal:AbortSignal.timeout(12000)});
 const j=await res.json();if(!res.ok||j.error||typeof j.result!=="string")throw Error("RPC request failed");return j.result;
}
export async function verifyAgent(holder,call=rpc){
 const a=address(holder);
 if(BigInt(await call("eth_chainId",[]))!==56n)throw Error("Wrong network");
 const code=await call("eth_getCode",[REGISTRY,"latest"]);if(!/^0x(?:[0-9a-f]{2})+$/i.test(code))throw Error("Registry unavailable");
 const result=await call("eth_call",[{to:REGISTRY,data:"0x70a08231"+a.slice(2).padStart(64,"0")},"latest"]);
 if(!/^0x[0-9a-f]{64}$/i.test(result))throw Error("Unexpected registry response");
 return {holder:a,hasAgentId:BigInt(result)>0n,registry:REGISTRY};
}
export async function simulate({from,to,data="0x",value="0"},call=rpc){
 if(!/^0x(?:[0-9a-f]{2})*$/i.test(data))throw Error("Invalid calldata");
 const n=BigInt(value);if(n<0n||n>=2n**256n)throw Error("Invalid value");
 const tx={from:address(from),to:address(to),data,value:"0x"+n.toString(16)};
 if(BigInt(await call("eth_chainId",[]))!==56n)throw Error("Wrong network");
 const result=await call("eth_call",[tx,"latest"]);
 if(!/^0x(?:[0-9a-f]{2})*$/i.test(result))throw Error("Invalid simulation response");
 return {status:"call-completed",returnData:result,warning:"Simulation does not guarantee safety or future execution. No state changes or signing."};
}
