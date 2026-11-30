import {test} from "node:test";import assert from "node:assert/strict";import {inspect} from "./risk.mjs";
const to="0x"+"1".repeat(40), spender="0".repeat(24)+"2".repeat(40);
test("unlimited approval",()=>assert.equal(inspect({to,data:"0x095ea7b3"+spender+"f".repeat(64)}).risk,3));
test("unknown call",()=>assert.equal(inspect({to,data:"0x12345678"}).risk,2));
test("wrong chain",()=>assert.equal(inspect({to,chainId:1}).risk,3));
test("malformed destination",()=>assert.equal(inspect({to:"bad"}).risk,3));
test("native transfer remains unverified",()=>assert.equal(inspect({to,value:"1"}).risk,1));
