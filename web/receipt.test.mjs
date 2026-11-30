import {test} from "node:test";import assert from "node:assert/strict";import {evidence} from "./receipt.mjs";import {evaluate} from "./policy.mjs";
const tx={to:"0x"+"1".repeat(40),value:"0",data:"0x"};
test("stable digest",async()=>{const a=await evidence(tx,evaluate(tx));const b=await evidence(tx,evaluate(tx));assert.equal(a.digest,b.digest);assert.match(a.digest,/^0x[0-9a-f]{64}$/)});
test("changed transaction changes digest",async()=>{const b={...tx,value:"1"};assert.notEqual((await evidence(tx,evaluate(tx))).digest,(await evidence(b,evaluate(b))).digest)});

test("receipt binds simulation and identity",async()=>{const a=evaluate(tx);const ctx={identity:{status:"holder"},simulation:{status:"call-completed"},policy:{}};const first=await evidence(tx,a,ctx);assert.equal(JSON.parse(first.payload).version,2);assert.notEqual(first.digest,(await evidence(tx,a,{...ctx,simulation:{status:"not-run"}})).digest);assert.notEqual(first.digest,(await evidence(tx,a,{...ctx,identity:{status:"unverified"}})).digest)});
