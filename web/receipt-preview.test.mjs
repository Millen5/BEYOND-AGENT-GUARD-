import test from "node:test";
import assert from "node:assert/strict";
import {previewReceipt} from "./receipt-preview.mjs";
import {evidence} from "./receipt.mjs";
async function fixture(){
 const holder="0x"+"12".repeat(20);
 const identity={status:"holder",holder};
 const simulation={status:"call-completed"};
 const assessment={decision:"REVIEW",report:{risk:1,findings:[]},violations:[]};
 return {identity,simulation,assessment,executionAuthorized:false,evidence:await evidence({chainId:56,from:holder,to:holder,value:"0",data:"0x"},assessment,{identity,simulation,policy:{}})};
}
test("valid receipt is local preview only",async()=>{const p=await previewReceipt(await fixture());assert.equal(p.status,"local-preview-only");assert.equal(p.executionAuthorized,false);assert.equal(p.risk,1);});
test("blocked assessment rejected",async()=>{const r=await fixture();r.assessment.decision="BLOCK";await assert.rejects(previewReceipt(r));});
test("unverified identity rejected",async()=>{const r=await fixture();r.identity.status="unverified";await assert.rejects(previewReceipt(r));});
test("execution authorization rejected",async()=>{const r=await fixture();r.executionAuthorized=true;await assert.rejects(previewReceipt(r));});
test("modified payload rejected",async()=>{const r=await fixture();r.evidence.payload=r.evidence.payload.replace('"value":"0"','"value":"1"');await assert.rejects(previewReceipt(r),/Digest mismatch/);});
test("risk mismatch rejected",async()=>{const r=await fixture();r.assessment.report.risk=3;await assert.rejects(previewReceipt(r),/Evidence mismatch/);});
test("different holder rejected",async()=>{const r=await fixture();r.identity.holder="0x"+"34".repeat(20);await assert.rejects(previewReceipt(r),/Evidence mismatch/);});
