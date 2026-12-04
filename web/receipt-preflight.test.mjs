import {test} from "node:test";
import assert from "node:assert/strict";
import {preflightReceipt,unsignedReceipt,GUARD} from "./receipt-recording.mjs";
import {REGISTRY,makeRpc} from "./chain.mjs";
const p={chainId:56,holder:"0x"+"12".repeat(20),digest:"0x"+"34".repeat(32),risk:2,method:"recordAssessment(bytes32,uint8)",status:"local-preview-only",executionAuthorized:false};
const u=unsignedReceipt(p),word=n=>"0x"+BigInt(n).toString(16).padStart(64,"0");
function reader(o={}){
 const calls=[];
 const read=async(m,a)=>{calls.push([m,a]);switch(m){
 case "eth_chainId":return o.chain??"0x38";
 case "eth_getCode":return o.code??"0x6000";
 case "eth_call":{
 const q=a[0];if(q.data==="0x7b103999")return o.registry??"0x"+REGISTRY.slice(2).padStart(64,"0");
 if(q.data.startsWith("0x70a08231"))return o.identity??word(1);
 if(q.data.startsWith("0x04f55d86"))return o.duplicate??word(0);
 assert.deepEqual(q,{from:u.from,to:GUARD,data:u.data,value:"0x0"});if(o.revert)throw Error("execution reverted");return o.result??"0x";}
 case "eth_estimateGas":assert.deepEqual(a,[{from:u.from,to:GUARD,data:u.data,value:"0x0"}]);return o.gas??"0x186a0";
 case "eth_gasPrice":return o.price??"0x3b9aca00";
 case "eth_getBalance":assert.equal(a[0],u.from);return o.balance??"0x5af3107a4000";
 default:throw Error("Forbidden method");}};
 return {read,calls};
}
test("receipt preflight is read-only; exact receipt calldata, zero value, accurate estimated fee",async()=>{const {read,calls}=reader();const x=await preflightReceipt(p,read);assert.equal(x.status,"preflight-passed");assert.equal(x.estimatedFeeWei,"100000000000000");assert.equal(x.executionAuthorized,false);assert.equal(calls.length,10);});
test("insufficient estimated gas balance not treated as ready",async()=>{assert.equal((await preflightReceipt(p,reader({balance:"0x0"}).read)).status,"insufficient-estimated-gas-balance");});
test("wrong chain, absent code, wrong registry and missing identity stop preflight",async()=>{for(const [o,re] of [[{chain:"0x1"},/network/],[{code:"0x"},/code/],[{registry:word(1)},/Registry/],[{identity:word(0)},/holder/]])await assert.rejects(preflightReceipt(p,reader(o).read),re);});
test("duplicate receipt fails before simulation and gas requests",async()=>{const {read,calls}=reader({duplicate:word(1)});await assert.rejects(preflightReceipt(p,read),/Duplicate/);assert.ok(!calls.some(x=>x[0]==="eth_estimateGas"));});
test("simulation revert, nonempty response and invalid gas fail closed",async()=>{for(const o of [{revert:true},{result:"0x01"},{gas:"0x0"},{price:"0x0"},{gas:"invalid"}])await assert.rejects(preflightReceipt(p,reader(o).read));});
test("new RPC reads do not allow signing or sending",async()=>{let calls=0;const read=makeRpc({fetcher:async()=>{calls++;throw Error("unexpected");}});for(const m of ["eth_sendTransaction","eth_sendRawTransaction","eth_sign","personal_sign"])await assert.rejects(read(m,[]),/Read-only/);assert.equal(calls,0);});
