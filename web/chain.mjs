// Read-only RPC. No wallet signing or transaction broadcasting.
export const REGISTRY="0x60b9262456de011f7d15a54cdd8c48baaa8b022f";
export const RPC_ENDPOINTS=Object.freeze(["https://bsc-dataseed.bnbchain.org","https://bsc-dataseed-public.bnbchain.org","https://bsc-dataseed.defibit.io"]);
export function address(a){if(typeof a!=="string"||!/^0x[0-9a-f]{40}$/i.test(a)||/^0x0{40}$/i.test(a))throw Error("Invalid address");return a.toLowerCase()}
const OBJECT_METHODS=new Set(["eth_getTransactionReceipt","eth_getTransactionByHash","eth_getBlockByNumber"]);
const READ_METHODS=new Set(["eth_chainId","eth_getCode","eth_call","eth_estimateGas","eth_gasPrice","eth_getBalance","eth_blockNumber",...OBJECT_METHODS]);
export function makeRpc({endpoints=RPC_ENDPOINTS,fetcher=(...args)=>fetch(...args),timeout=8000}={}){
 async function request(url,method,params){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),timeout);
  try{
   const res=await fetcher(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}),signal:controller.signal});
   if(!res.ok)throw Error("RPC HTTP failure");
   const j=await res.json();if(j?.jsonrpc!=="2.0"||j.id!==1)throw Error("Invalid RPC envelope");
   if(j.error){const e=Error("RPC call rejected: "+String(j.error.message||"unknown").slice(0,150));e.rejected=true;throw e;}
   if(OBJECT_METHODS.has(method)){if(j.result!==null&&(typeof j.result!=="object"||Array.isArray(j.result)))throw Error("Invalid RPC object");}else if(typeof j.result!=="string")throw Error("Invalid RPC result");
   return j.result;
  }finally{clearTimeout(timer);}
 }
 return async(method,params)=>{
  if(!READ_METHODS.has(method))throw Error("Read-only methods only");
  for(const url of endpoints){
   try{
    if(BigInt(await request(url,"eth_chainId",[]))!==56n)throw Error("Wrong network");
    return method==="eth_chainId"?"0x38":await request(url,method,params);
   }catch(e){if(e.rejected&&method!=="eth_chainId")throw e;}
  }
  throw Error("All configured BNB RPC endpoints unavailable; retry later");
 };
}
export const rpc=makeRpc();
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
