// Official Binance CLI response adapter; never authenticates, signs or broadcasts.
import {address} from "./chain.mjs";
export async function inspectAgenticSession(holder,readCommand){
 const expected=address(holder);
 const status=await readCommand("status");
 if(status?.success!==true)throw Error("Wallet status unavailable");
 if(!["CONNECTED","UNCONNECTED","CREATING"].includes(status.data?.status))throw Error("Unexpected wallet status");
 if(status.data.status!=="CONNECTED")return {status:status.data.status.toLowerCase(),executionAuthorized:false};
 const response=await readCommand("address");
 if(response?.success!==true||!Array.isArray(response.data?.addresses))throw Error("Wallet addresses unavailable");
 const bsc=response.data.addresses.filter(x=>x.binanceChainId==="56");
 if(bsc.length!==1)throw Error("Expected one BNB Smart Chain address");
 const actual=address(bsc[0].address);
 if(actual!==expected)throw Error("Agentic Wallet address mismatch");
 const recheck=await readCommand("status");
 if(recheck?.success!==true||recheck.data?.status!=="CONNECTED")throw Error("Wallet session changed");
 return {status:"connected-address-matched",holder:actual,executionAuthorized:false,warning:"Session observation only; not permission to sign, proof of identity, or a recording."};
}
