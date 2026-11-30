import {test} from "node:test";import assert from "node:assert/strict";import {evaluate} from "./policy.mjs";
const to="0x"+"1".repeat(40);
test("default zero native limit",()=>assert.equal(evaluate({to,value:"1"}).decision,"BLOCK"));
test("allowlist enforced",()=>assert.equal(evaluate({to},{allowedDestinations:["0x"+"2".repeat(40)]}).decision,"BLOCK"));
test("ordinary call requires review",()=>assert.equal(evaluate({to}).decision,"REVIEW"));
test("unlimited approval blocked",()=>assert.equal(evaluate({to,data:"0x095ea7b3"+"0".repeat(24)+"2".repeat(40)+"f".repeat(64)}).decision,"BLOCK"));
