import test from "node:test";
import assert from "node:assert/strict";
import {readCommunity} from "./community.mjs";
import {REGISTRY} from "./chain.mjs";
const config={contract:"0x"+"12".repeat(20),registrySelector:"0x11111111",countSelector:"0x22222222",verifiedRuntimeBytecode:"0x6000"};
const word=x=>"0x"+x.padStart(64,"0");
function mock({chain="0x38",code="0x6000",registry=word(REGISTRY.slice(2)),count=word("1e")}={}){
 return async(method,params)=>{
 if(method==="eth_chainId")return chain;
 if(method==="eth_getCode")return code;
 if(method==="eth_call")return params[0].data===config.registrySelector?registry:count;
 throw Error("Unexpected method");
 };
}
test("undeployed makes no RPC calls",async()=>assert.deepEqual(await readCommunity({},()=>{throw Error("unexpected")}),{status:"not-deployed",count:null}));
test("reads 30 from matching mock contract",async()=>assert.equal((await readCommunity(config,mock())).count,"30"));
test("wrong chain rejected",async()=>assert.rejects(readCommunity(config,mock({chain:"0x1"})),/Wrong chain/));
test("wrong bytecode rejected",async()=>assert.rejects(readCommunity(config,mock({code:"0x6001"})),/bytecode mismatch/));
test("wrong registry rejected",async()=>assert.rejects(readCommunity(config,mock({registry:word("0")})),/Registry mismatch/));
test("malformed count rejected",async()=>assert.rejects(readCommunity(config,mock({count:"0x1"})),/Invalid response/));
test("missing selectors rejected",async()=>assert.rejects(readCommunity({...config,countSelector:null},mock()),/selectors/));
