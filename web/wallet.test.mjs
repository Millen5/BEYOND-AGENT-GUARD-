import {test} from "node:test";
import assert from "node:assert/strict";
import {connectWallet} from "./wallet.mjs";
const account="0x"+"1".repeat(40);
test("requests only accounts and chain",async()=>{const calls=[];assert.equal(await connectWallet({request:async({method})=>{calls.push(method);return method==="eth_requestAccounts"?[account]:"0x38"}}),account);assert.deepEqual(calls,["eth_requestAccounts","eth_chainId"])});
test("rejects wrong chain",async()=>{await assert.rejects(connectWallet({request:async({method})=>method==="eth_requestAccounts"?[account]:"0x1"}),/BNB Smart Chain/)});
test("rejects absent wallet",async()=>{await assert.rejects(connectWallet(null),/No compatible wallet/)});
test("rejects invalid address",async()=>{await assert.rejects(connectWallet({request:async({method})=>method==="eth_requestAccounts"?["bad"]:"0x38"}),/No valid/)});
