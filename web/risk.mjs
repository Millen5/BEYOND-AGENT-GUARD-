export function inspect({to,data="0x",value="0",chainId=56}) {
 const findings=[]; const add=(severity,code,message)=>findings.push({severity,code,message});
 if(Number(chainId)!==56) add(3,"CHAIN","Unexpected chain; expected BNB Smart Chain.");
 if(!/^0x[0-9a-f]{40}$/i.test(to||"")||/^0x0{40}$/i.test(to)) add(3,"DESTINATION","Invalid or zero destination.");
 if(!/^0x(?:[0-9a-f]{2})*$/i.test(data)) add(3,"DATA","Malformed calldata.");
 let amount; try {amount=BigInt(value);if(amount<0n||amount>=2n**256n)throw Error();} catch {add(3,"VALUE","Invalid native amount.");}
 if(amount>0n) add(1,"NATIVE","Native BNB will leave the wallet.");
 const d=String(data).toLowerCase(), selector=d.slice(0,10);
 if(selector==="0x095ea7b3"||selector==="0xa22cb465"){
  if(d.length!==138||!/^0x[0-9a-f]+$/.test(d)) add(3,"ABI","Unexpected approval calldata length.");
  else {
   const spender=d.slice(10,74), word=d.slice(74,138);
   if(!/^0{24}[0-9a-f]{40}$/.test(spender)||/^0{64}$/.test(spender)) add(3,"SPENDER","Invalid spender.");
   if(selector==="0x095ea7b3"){
    if(/^f{64}$/.test(word)) add(3,"UNLIMITED","Unlimited token allowance.");
    else if(BigInt("0x"+word)>0n) add(2,"ALLOWANCE","Spender can use tokens up to the approved amount.");
   } else if(BigInt("0x"+word)===1n) add(3,"OPERATOR","Operator can manage all applicable NFTs.");
   else if(BigInt("0x"+word)>1n) add(3,"ABI","Invalid boolean.");
  }
 } else if(d!=="0x") add(2,"UNKNOWN","Contract call requires ABI review and simulation.");
 add(1,"LIMITATION","Static inspection only; no simulation or reputation check performed.");
 return {risk:Math.max(...findings.map(f=>f.severity)),findings};
}
