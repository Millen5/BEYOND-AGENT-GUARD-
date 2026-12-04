export async function connectWallet(provider) {
  if (!provider || typeof provider.request !== "function") throw new Error("No compatible wallet detected. Use manual address entry or open in a wallet browser.");
  const accounts = await provider.request({method:"eth_requestAccounts"});
  const chain = await provider.request({method:"eth_chainId"});
  if (!Array.isArray(accounts) || !/^0x[0-9a-f]{40}$/i.test(accounts[0] || "")) throw new Error("No valid wallet address returned.");
  if (BigInt(chain) !== 56n) throw new Error("Select BNB Smart Chain in your wallet and reconnect.");
  return accounts[0];
}

 // Provider discovery only; no SDK, remote pairing, transaction or signing request.
 export function discoverWallets(host,onChange){
  const providers=[];let disposed=false;
  const add=(provider,name)=>{if(disposed||typeof provider?.request!=="function"||providers.some(p=>p.provider===provider))return;providers.push({provider,name:String(name||"Injected wallet").slice(0,80)});onChange([...providers]);};
  const announce=e=>add(e.detail?.provider,e.detail?.info?.name);
  host.addEventListener("eip6963:announceProvider",announce);
  host.dispatchEvent(new Event("eip6963:requestProvider"));
  add(host.binancew3w?.ethereum,"Binance Wallet (injected)");
  if(Array.isArray(host.ethereum?.providers))for(const p of host.ethereum.providers)add(p,"Injected wallet");
  add(host.ethereum,"Browser wallet");
  return ()=>{disposed=true;host.removeEventListener("eip6963:announceProvider",announce);};
 }
