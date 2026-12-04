import fs from "node:fs";
import assert from "node:assert/strict";
const target="0x2841b46a87189676df8a62f763149f318f350887",registry="0x60b9262456de011f7d15a54cdd8c48baaa8b022f",deployment="0x99ba21c6b832c6f756bc8e8170877ff7efb6a03c41aa3bcdc5f28f5e6a62ef4f";
const a=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));const word=registry.slice(2).padStart(64,"0");let expected=a.deployedBytecode.object.toLowerCase();
const refs=Object.values(a.deployedBytecode.immutableReferences||{}).flat();assert.ok(refs.length>0,"immutable references missing");
for(const {start,length} of refs){assert.equal(length,32);const at=2+start*2;assert.equal(expected.slice(at,at+64),"0".repeat(64));expected=expected.slice(0,at)+word+expected.slice(at+64);}
const creation=a.bytecode.object.toLowerCase()+word;
const endpoints=["https://bsc-dataseed.bnbchain.org","https://bsc-rpc.publicnode.com","https://bsc.drpc.org","https://bnb-mainnet.g.alchemy.com/public","https://rpc-bnb.blockmachine.io"];
async function read(url,method,params){assert.ok(["eth_chainId","eth_getCode","eth_getTransactionByHash","eth_getTransactionReceipt","eth_call"].includes(method));const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({jsonrpc:"2.0",id:1,method,params}),signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error("RPC HTTP "+r.status);const j=await r.json();assert.equal(j.id,1);if(j.error)throw Error("RPC error");return j.result;}
const results=await Promise.allSettled(endpoints.map(async url=>{assert.equal(BigInt(await read(url,"eth_chainId",[])),56n);const code=await read(url,"eth_getCode",[target,"latest"]);assert.equal(code?.toLowerCase(),expected,"Exact runtime mismatch");
 const tx=await read(url,"eth_getTransactionByHash",[deployment]);assert.equal(tx?.input?.toLowerCase(),creation,"Creation input mismatch");assert.equal(tx?.hash?.toLowerCase(),deployment);assert.ok(tx.to===null||tx.to==="","Expected creation transaction, not a call to an existing address");
 const receipt=await read(url,"eth_getTransactionReceipt",[deployment]);assert.equal(receipt?.transactionHash?.toLowerCase(),deployment);assert.equal(receipt?.status,"0x1");assert.equal(BigInt(tx.blockNumber),BigInt(receipt.blockNumber));assert.equal(receipt?.contractAddress?.toLowerCase(),target);assert.equal(BigInt(receipt.blockNumber),136641879n);
 assert.equal((await read(url,"eth_call",[{to:target,data:"0x7b103999"},"latest"])).toLowerCase(),"0x"+word);
 const count=await read(url,"eth_call",[{to:target,data:"0x6fd0a489"},"latest"]);assert.match(count,/^0x[0-9a-f]{64}$/i);
 return {endpoint:url,runtimeBytes:(expected.length-2)/2,creationMatches:true,registryMatches:true,holderCount:BigInt(count).toString()};}));
 results.forEach((result,i)=>console.log(JSON.stringify(result.status==="fulfilled"?result.value:{endpoint:endpoints[i],error:String(result.reason?.message||result.reason).slice(0,300)})));
 if(results.filter(x=>x.status==="fulfilled").length<2||results.some(x=>x.status==="rejected"&&x.reason?.code==="ERR_ASSERTION")){console.log("BYTECODE VERIFICATION INCOMPLETE — fail closed");process.exitCode=1;}else console.log("EXACT BYTECODE VERIFIED ON AT LEAST TWO RPC ENDPOINTS");
