import {test} from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
const cli=new URL("../skills/beyond-agent-guard/check.mjs",import.meta.url);
for(const [name,input] of [["malformed JSON","{"],["missing transaction","{}"],["wrong chain",JSON.stringify({tx:{chainId:1,value:"0",data:"0x",from:"0x"+"1".repeat(40),to:"0x"+"2".repeat(40)}})],["numeric value",JSON.stringify({tx:{chainId:56,value:0,data:"0x",from:"0x"+"1".repeat(40),to:"0x"+"2".repeat(40)}})]]){
 test(name,()=>{const p=spawnSync(process.execPath,[decodeURIComponent(cli.pathname)],{input,encoding:"utf8",timeout:5000});assert.equal(p.status,1);const out=JSON.parse(p.stdout);assert.equal(out.decision,"BLOCK");assert.equal(out.executionAuthorized,false);});
}
