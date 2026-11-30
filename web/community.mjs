import {rpc,address,REGISTRY} from "./chain.mjs";
// Selectors must be generated from the compiled ABI and verified before activation.
export async function readCommunity(config,call=rpc){
 if(!config?.contract)return {status:"not-deployed",count:null};
 const target=address(config.contract);
 if(!/^0x[0-9a-f]{8}$/i.test(config.registrySelector)||!/^0x[0-9a-f]{8}$/i.test(config.countSelector))throw Error("Missing verified ABI selectors");
 if(BigInt(await call("eth_chainId",[]))!==56n)throw Error("Wrong chain");
 const code=await call("eth_getCode",[target,"latest"]);
 if(!/^0x(?:[0-9a-f]{2})+$/i.test(code)||code.toLowerCase()!==config.verifiedRuntimeBytecode?.toLowerCase())throw Error("Runtime bytecode mismatch");
 const read=async data=>{const v=await call("eth_call",[{to:target,data},"latest"]);if(!/^0x[0-9a-f]{64}$/i.test(v))throw Error("Invalid response");return v;};
 const registry=await read(config.registrySelector);
 if(registry.toLowerCase()!=="0x"+REGISTRY.slice(2).padStart(64,"0"))throw Error("Registry mismatch");
 return {status:"available",count:BigInt(await read(config.countSelector)).toString(),contract:target};
}
