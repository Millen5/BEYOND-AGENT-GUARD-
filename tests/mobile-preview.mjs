import { webkit, devices } from "playwright";
import assert from "node:assert/strict";
import {GUARD,RECORD_SELECTOR,ASSESSMENT_TOPIC} from "../web/receipt-recording.mjs";
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const root=resolve("web"), holder="0x"+"12".repeat(20), other="0x"+"34".repeat(20);
const registry="0x60b9262456de011f7d15a54cdd8c48baaa8b022f", word=n=>"0x"+BigInt(n).toString(16).padStart(64,"0");
const types={".html":"text/html",".mjs":"text/javascript",".css":"text/css"};
const server=createServer(async(req,res)=>{try{const p=resolve(root,"."+new URL(req.url,"http://localhost").pathname.replace(/\/$/,"/index.html"));if(!p.startsWith(root+sep))throw Error();const data=await readFile(p);res.writeHead(200,{"Content-Type":types[extname(p)]||"application/octet-stream"});res.end(data);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const origin="http://127.0.0.1:"+server.address().port;
const browser=await webkit.launch();
await mkdir("mobile-evidence",{recursive:true});
let passes=0;
async function test(name,fn){await fn();passes++;console.log("PASS MOBILE "+name);}
async function setup({wallet=false,wrongChain=false,noIdentity=false,offline=false,tracking="pending"}={}){
 const context=await browser.newContext({...devices["iPhone 13"],viewport:{width:430,height:932},serviceWorkers:"block"});
 const errors=[],rpcCalls=[];let receiptData=null;let trackedHash=null;let count=0;
 if(wallet)await context.addInitScript(({holder,wrongChain})=>{
  const handlers={};window.walletCalls=[];
  const p={request:async({method})=>{window.walletCalls.push(method);if(method==="eth_requestAccounts")return [holder];if(method==="eth_chainId")return wrongChain?"0x1":"0x38";throw Error("Forbidden wallet method "+method);},on:(event,cb)=>(handlers[event]??=[]).push(cb)};
  window.binancew3w={ethereum:p};window.changeAccount=()=>{for(const cb of handlers.accountsChanged||[])cb([]);};
 },{holder,wrongChain});
 await context.route("**/*",async route=>{
  const req=route.request(),url=req.url();if(url.startsWith(origin+"/"))return route.continue();
  if(req.method()==="OPTIONS")return route.fulfill({status:204,headers:{"access-control-allow-origin":"*","access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"}});
  if(!/^https:\/\/bsc-dataseed(?:-public)?\.bnbchain\.org\/?$|^https:\/\/bsc-dataseed\.defibit\.io\/?$/.test(url))return route.abort();
  const q=req.postDataJSON();rpcCalls.push(q.method);assert.ok(["eth_chainId","eth_getCode","eth_call","eth_getTransactionReceipt","eth_getTransactionByHash","eth_getBlockByNumber","eth_blockNumber","eth_estimateGas","eth_gasPrice","eth_getBalance"].includes(q.method),"Forbidden RPC");
  if(offline)return route.abort();
  let result;
  if(q.method==="eth_chainId")result="0x38";
  else if(q.method==="eth_getCode")result="0x6000";
  else if(q.method==="eth_getTransactionReceipt"){
    trackedHash=q.params[0];const bh="0x"+"ab".repeat(32);
    if(tracking==="pending")result=null;
    else if(tracking==="reverted")result={transactionHash:trackedHash,blockHash:bh,status:"0x0"};
    else {const u=JSON.parse((await page.locator("#unsignedTx").innerText()).split("\n").slice(1).join("\n"));receiptData=u;result={transactionHash:trackedHash,blockHash:bh,blockNumber:"0x64",status:"0x1",from:holder,to:GUARD,logs:[{address:GUARD,transactionHash:trackedHash,blockHash:bh,topics:[ASSESSMENT_TOPIC,"0x"+holder.slice(2).padStart(64,"0"),u.digest],data:word(u.risk)}]};}
  }else if(q.method==="eth_getTransactionByHash"){result={hash:trackedHash,from:tracking==="mismatch"?other:holder,to:GUARD,input:receiptData.data,value:"0x0",blockHash:"0x"+"ab".repeat(32),blockNumber:"0x64"};}
  else if(q.method==="eth_getBlockByNumber")result={hash:"0x"+"ab".repeat(32),number:"0x64"};
  else if(q.method==="eth_blockNumber")result="0x70";
  else if(q.method==="eth_estimateGas")result="0x186a0";
  else if(q.method==="eth_gasPrice")result="0x3b9aca00";
  else if(q.method==="eth_getBalance")result="0x5af3107a4000";
  else {const d=q.params[0].data;if(d==="0x7b103999")result="0x"+registry.slice(2).padStart(64,"0");else if(d==="0x6fd0a489")result=word(count);else if(d.startsWith("0x04f55d86")){if(trackedHash&&tracking==="confirmed"){count=1;result=word(1);}else result=word(0);}else if(d.startsWith("0x70a08231"))result=word(noIdentity?0:1);else result="0x";}
  return route.fulfill({status:200,contentType:"application/json",headers:{"access-control-allow-origin":"*"},body:JSON.stringify({jsonrpc:"2.0",id:1,result})});
 });
 const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));await page.goto(origin+"/");await page.getByText("Security engine ready. Choose a demo.").waitFor();return {context,page,errors,rpcCalls};
}
const waitText=(page,id,part)=>page.locator("#"+id).filter({hasText:part}).waitFor();
async function load(page){await page.locator("#manualHolder").fill(holder);await page.locator("#loadHolder").click();await waitText(page,"identity","Agent ID Verified");}
async function assessment(page){await page.locator("#identityExample").click();await page.locator("#full").click();await waitText(page,"fullresult","UNSIGNED RECEIPT PREVIEW");await page.locator("#prepareReceipt").click();await waitText(page,"receiptStatus","UNSIGNED SECURITY RECEIPT");}
try{
 await test("Safari manual address, real query shape, unsigned digest and mobile overflow",async()=>{
  const {context,page,errors,rpcCalls}=await setup();try{
   await load(page);await assessment(page);assert.match(await page.locator("#receiptStatus").innerText(),/Digest: 0x[0-9a-f]{64}/);assert.match(await page.locator("#receiptStatus").innerText(),/recording disabled in V2/);
   await waitText(page,"holderCount","0 / 30");assert.equal(await page.locator("#adoptionNumber").innerText(),"0 / 30");assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"horizontal overflow");
   await page.screenshot({path:"mobile-evidence/manual-receipt.png",fullPage:true});await page.locator("#from").fill(other);assert.equal(await page.locator("#prepareReceipt").isDisabled(),true);assert.equal(await page.locator("#copyPrepared").isHidden(),true);assert.equal(await page.locator("#receiptStatus").innerText(),"");assert.deepEqual(errors,[]);assert.ok(rpcCalls.length);
  }finally{await context.close();}
 });
 await test("Binance injected provider mock, connect and account invalidation",async()=>{
  const {context,page,errors}=await setup({wallet:true});try{
   await page.locator("#connectWallet").click();await waitText(page,"identity","Agent ID Verified");await assessment(page);assert.deepEqual(await page.evaluate(()=>window.walletCalls),["eth_requestAccounts","eth_chainId"]);await page.screenshot({path:"mobile-evidence/binance-mock.png",fullPage:true});await page.evaluate(()=>window.changeAccount());assert.equal(await page.locator("#from").inputValue(),"");assert.equal(await page.locator("#prepareReceipt").isDisabled(),true);assert.equal(await page.locator("#copyPrepared").isHidden(),true);assert.deepEqual(errors,[]);
  }finally{await context.close();}
 });
 await test("Wrong-chain wallet fails closed",async()=>{
  const {context,page}=await setup({wallet:true,wrongChain:true});try{await page.locator("#connectWallet").click();await waitText(page,"walletStatus","Select BNB Smart Chain");assert.equal(await page.locator("#from").inputValue(),"");assert.equal(await page.locator("#prepareReceipt").isDisabled(),true);}finally{await context.close();}
 });
 await test("Non-holder cannot prepare receipt",async()=>{
  const {context,page}=await setup({noIdentity:true});try{await page.locator("#manualHolder").fill(holder);await page.locator("#loadHolder").click();await waitText(page,"identity","No Agent ID found");await page.locator("#identityExample").click();await page.locator("#full").click();await waitText(page,"fullresult","Decision: BLOCK");assert.equal(await page.locator("#prepareReceipt").isDisabled(),true);}finally{await context.close();}
 });
 await test("Offline RPC is unavailable not zero; blocked assessment",async()=>{
  const {context,page}=await setup({offline:true});try{await waitText(page,"holderCount","Check failed");assert.equal(await page.locator("#adoptionNumber").innerText(),"— / 30");await page.locator("#manualHolder").fill(holder);await page.locator("#loadHolder").click();await waitText(page,"identity","Check failed");assert.equal(await page.locator("#prepareReceipt").isDisabled(),true);}finally{await context.close();}
 });
 await test("V2.1 unsigned exact calldata; no Agentic pairing; simulated confirmation refresh",async()=>{
 const {context,page,errors,rpcCalls}=await setup({tracking:"confirmed"});try{
 await load(page);await assessment(page);assert.match(await page.locator("#agenticNotice").innerText(),/does not pair or authorize/);
 const u=JSON.parse((await page.locator("#unsignedTx").innerText()).split("\n").slice(1).join("\n"));assert.equal(u.from,holder);assert.equal(u.to,GUARD);assert.equal(u.value,"0x0");assert.equal(u.executionAuthorized,false);assert.equal(u.data,RECORD_SELECTOR+u.digest.slice(2)+word(u.risk).slice(2));
 await waitText(page,"holderCount","0 / 30");
 await page.locator("#existingHash").fill("0x"+"cd".repeat(32));await page.locator("#trackReceipt").click();await waitText(page,"trackingStatus","confirmed");await waitText(page,"holderCount","1 / 30");assert.ok(rpcCalls.includes("eth_getTransactionReceipt"));assert.deepEqual(errors,[]);await page.screenshot({path:"mobile-evidence/v21-confirmation-MOCK.png",fullPage:true});
 }finally{await context.close();}
 });
 await test("V2.1 mismatched sender and reverted receipt never increment count",async()=>{for(const tracking of ["mismatch","reverted"]){const {context,page}=await setup({tracking});try{await load(page);await assessment(page);await page.locator("#existingHash").fill("0x"+"cd".repeat(32));await page.locator("#trackReceipt").click();await waitText(page,"trackingStatus",tracking==="mismatch"?"Transaction mismatch":"reverted");assert.equal(await page.locator("#adoptionNumber").innerText(),"0 / 30");}finally{await context.close();}}});
 await test("V2.1 pending tracking cancellation and stale receipt clearing",async()=>{const {context,page}=await setup();try{await load(page);await assessment(page);await page.locator("#existingHash").fill("0x"+"cd".repeat(32));await page.locator("#trackReceipt").click();await waitText(page,"trackingStatus","pending");await page.locator("#stopTracking").click();await waitText(page,"trackingStatus","Tracking stopped");await page.locator("#from").fill(other);assert.equal(await page.locator("#receiptTracking").isHidden(),true);assert.equal(await page.locator("#unsignedTx").innerText(),"");assert.equal(await page.locator("#adoptionNumber").innerText(),"0 / 30");}finally{await context.close();}});
 await test("V2.1 receipt preflight reports estimated gas and never signs",async()=>{
 const {context,page,errors,rpcCalls}=await setup();try{await load(page);await assessment(page);
 await page.locator("#preflightReceipt").click();await waitText(page,"preflightStatus","preflight-passed");
 const p=JSON.parse(await page.locator("#preflightStatus").innerText());assert.equal(p.estimatedFeeWei,"100000000000000");assert.equal(p.executionAuthorized,false);assert.ok(rpcCalls.includes("eth_estimateGas"));assert.equal(await page.locator("#adoptionNumber").innerText(),"0 / 30");
 await page.locator("#from").fill(other);assert.equal(await page.locator("#receiptPreflight").isHidden(),true);assert.equal(await page.locator("#preflightStatus").innerText(),"");assert.deepEqual(errors,[]);
 }finally{await context.close();}
 });
 console.log("MOBILE RESULT "+passes+"/9 passed; all wallet and receipt confirmation data simulated; no mainnet calls.");
}finally{await browser.close();await new Promise(r=>server.close(r));}
