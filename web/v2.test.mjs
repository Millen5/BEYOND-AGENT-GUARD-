import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {makeRpc} from "./chain.mjs";
import {discoverWallets,connectWallet} from "./wallet.mjs";
const response=result=>({ok:true,json:async()=>({jsonrpc:"2.0",id:1,result})});
test("V2: fail over HTTP failure and validate chain on fallback",async()=>{
 const calls=[];const rpc=makeRpc({endpoints:["a","b"],fetcher:async(url,opts)=>{const q=JSON.parse(opts.body);calls.push([url,q.method]);if(url==="a")return {ok:false};return response(q.method==="eth_chainId"?"0x38":"0x6000");}});
 assert.equal(await rpc("eth_getCode",["0x"+"11".repeat(20),"latest"]),"0x6000");assert.deepEqual(calls,[["a","eth_chainId"],["b","eth_chainId"],["b","eth_getCode"]]);
});
test("V2: wrong-chain provider cannot answer read",async()=>{
 const calls=[];const rpc=makeRpc({endpoints:["a","b"],fetcher:async(url,opts)=>{const q=JSON.parse(opts.body);calls.push([url,q.method]);return response(q.method==="eth_chainId"?(url==="a"?"0x1":"0x38"):"0x0");}});
 assert.equal(await rpc("eth_call",[]),"0x0");assert.ok(!calls.some(([u,m])=>u==="a"&&m==="eth_call"));
});
test("V2: exhausted endpoints fail, never return zero",async()=>{
 const rpc=makeRpc({endpoints:["a","b"],fetcher:async()=>{throw Error("offline");}});
 await assert.rejects(rpc("eth_call",[]),/unavailable/);
});
test("V2: contract rejection is not silently replaced by a different RPC result",async()=>{
 let b=0;const rpc=makeRpc({endpoints:["a","b"],fetcher:async(url,opts)=>{if(url==="b")b++;return JSON.parse(opts.body).method==="eth_chainId"?response("0x38"):{ok:true,json:async()=>({jsonrpc:"2.0",id:1,error:{code:3,message:"execution reverted"}})};}});
 await assert.rejects(rpc("eth_call",[]),/reverted/);assert.equal(b,0);
});
test("V2: RPC rejects signing and sending before any request",async()=>{
 let calls=0;const rpc=makeRpc({fetcher:async()=>{calls++;}});
 for(const m of ["eth_sendTransaction","eth_sendRawTransaction","personal_sign","eth_signTypedData_v4"])await assert.rejects(rpc(m,[]),/Read-only/);
 assert.equal(calls,0);
});
test("V2: discover Binance injected and generic wallets without requesting accounts",async()=>{
 const host=new EventTarget();let requests=0;const p={request:async()=>{requests++;}};const q={request:async()=>{requests++;}};host.binancew3w={ethereum:p};host.ethereum={providers:[p,q],request:q.request};
 let list=[];const dispose=discoverWallets(host,v=>{list=v;});assert.equal(list[0].provider,p);assert.ok(list.some(x=>x.provider===q));assert.equal(requests,0);dispose();
});
test("V2: EIP-6963 announce, deduplication and cleanup",()=>{
 const host=new EventTarget();const p={request:async()=>{throw Error("must not request");}};const announce=()=>{const e=new Event("eip6963:announceProvider");Object.defineProperty(e,"detail",{value:{provider:p,info:{name:"Wallet"}}});host.dispatchEvent(e);};
 host.addEventListener("eip6963:requestProvider",announce);let list=[];let changes=0;const dispose=discoverWallets(host,v=>{list=v;changes++;});announce();assert.equal(list.length,1);assert.equal(changes,1);dispose();announce();assert.equal(changes,1);
});
test("V2: wallet connection uses only permitted account and chain requests",async()=>{
 const calls=[];const a="0x"+"12".repeat(20);assert.equal(await connectWallet({request:async({method})=>{calls.push(method);return method==="eth_requestAccounts"?[a]:"0x38";}}),a);assert.deepEqual(calls,["eth_requestAccounts","eth_chainId"]);
});
test("V2: main UI is read-only and new controls exist",()=>{
 const html=readFileSync(new URL("./index.html",import.meta.url),"utf8"),app=readFileSync(new URL("./app.mjs",import.meta.url),"utf8"),pages=readFileSync(new URL("../.github/workflows/pages.yml",import.meta.url),"utf8");
 for(const id of ["walletChoice","manualHolder","loadHolder","identityExample","copyPrepared","copyStatus"])assert.ok(html.includes('id="'+id+'"'));
 assert.doesNotMatch(app,/eth_sendTransaction|eth_sendRawTransaction|personal_sign|signTypedData|#writeContract/);
 assert.match(pages,/if: github.ref == 'refs\/heads\/main'/);
 assert.match(html,/V2\.[01] PREVIEW/);
});
