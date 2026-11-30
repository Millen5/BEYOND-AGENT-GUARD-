import {test} from "node:test";import assert from "node:assert/strict";import {assessAgentTransaction} from "./agent.mjs";
const a="0x"+"1".repeat(40),tx={from:a,to:a,value:"0",data:"0x"};
const deps={verifyAgent:async()=>({hasAgentId:true,holder:a}),simulate:async()=>({status:"call-completed"}),evidence:async()=>({digest:"mock"})};
test("holder receives review, never execution authorization",async()=>{const r=await assessAgentTransaction(tx,{},deps);assert.equal(r.assessment.decision,"REVIEW");assert.equal(r.executionAuthorized,false)});
test("unverified identity blocks",async()=>{const r=await assessAgentTransaction(tx,{}, {...deps,verifyAgent:async()=>{throw Error()}});assert.equal(r.assessment.decision,"BLOCK");assert.equal(r.simulation.status,"not-run")});
test("policy violation skips simulation",async()=>{const r=await assessAgentTransaction({...tx,value:"1"},{},deps);assert.equal(r.assessment.decision,"BLOCK");assert.equal(r.simulation.status,"not-run")});

test("failed simulation blocks",async()=>{const r=await assessAgentTransaction(tx,{}, {...deps,simulate:async()=>{throw Error()}});assert.equal(r.assessment.decision,"BLOCK")});
