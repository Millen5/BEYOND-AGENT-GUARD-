export async function connectWallet(provider) {
  if (!provider || typeof provider.request !== "function") throw new Error("No compatible wallet detected. Use manual address entry or open in a wallet browser.");
  const accounts = await provider.request({method:"eth_requestAccounts"});
  const chain = await provider.request({method:"eth_chainId"});
  if (!Array.isArray(accounts) || !/^0x[0-9a-f]{40}$/i.test(accounts[0] || "")) throw new Error("No valid wallet address returned.");
  if (BigInt(chain) !== 56n) throw new Error("Select BNB Smart Chain in your wallet and reconnect.");
  return accounts[0];
}
