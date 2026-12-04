// Run only on the owner's trusted local machine, never in public hosting or CI.
import {execFile} from "node:child_process";
import {promisify} from "node:util";
import {inspectAgenticSession} from "../web/agentic-readiness.mjs";
const commands=Object.freeze({status:["wallet","status","--json"],address:["wallet","address","--json"]});
const run=promisify(execFile);
async function readCommand(key){
 if(!Object.hasOwn(commands,key))throw Error("Command not allowed");
 const {stdout}=await run("baw",commands[key],{timeout:15000,maxBuffer:256*1024,windowsHide:true});
 return JSON.parse(stdout);
}
try{
 if(process.argv.length!==3)throw Error("Usage: node scripts/agentic-readiness.mjs <public BSC holder address>");
 console.log(JSON.stringify(await inspectAgenticSession(process.argv[2],readCommand),null,2));
}catch(e){console.error("Readiness check failed. Check CLI installation, session, and public address locally.");process.exitCode=1;}
