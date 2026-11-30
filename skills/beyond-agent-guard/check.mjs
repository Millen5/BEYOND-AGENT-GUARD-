import {assessAgentTransaction} from "../../web/agent.mjs";
try {
 let input="";
 for await(const chunk of process.stdin){input+=chunk;if(input.length>65536)throw Error("Input too large");}
 const {tx,policy={}}=JSON.parse(input);
 if(!tx||tx.chainId!==56||typeof tx.value!=="string"||!/^\d+$/.test(tx.value)||typeof tx.data!=="string"||typeof tx.from!=="string"||typeof tx.to!=="string")throw Error("Explicit BNB Chain transaction required");
 const result=await assessAgentTransaction({from:tx.from,to:tx.to,data:tx.data,value:tx.value,chainId:56},policy);
 console.log(JSON.stringify(result,null,2));
} catch {console.log(JSON.stringify({decision:"BLOCK",reason:"Invalid input or assessment unavailable",executionAuthorized:false}));process.exitCode=1;}
