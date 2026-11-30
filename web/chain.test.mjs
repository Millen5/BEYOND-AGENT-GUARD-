import {test} from "node:test";import assert from "node:assert/strict";import {verifyAgent,simulate} from "./chain.mjs";
const a="0x"+"1".repeat(40);
test("mock identity holder",async()=>{const r=await verifyAgent(a,async m=>m==="eth_chainId"?"0x38":m==="eth_getCode"?"0x6000":"0x"+"0".repeat(63)+"1");assert.equal(r.hasAgentId,true)});
test("wrong network rejected",async()=>{await assert.rejects(verifyAgent(a,async()=>"0x1"))});
test("mock simulation",async()=>{const r=await simulate({from:a,to:a},async m=>m==="eth_chainId"?"0x38":"0x");assert.equal(r.status,"call-completed")});
test("negative value rejected",async()=>{await assert.rejects(simulate({from:a,to:a,value:"-1"}))});
