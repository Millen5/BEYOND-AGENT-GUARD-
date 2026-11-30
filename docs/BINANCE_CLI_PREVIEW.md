# Binance Agentic Wallet CLI integration

Status: integration procedure, not a connected or tested CLI session. Use a trusted local computer, not public CI or GitHub Pages.

Official reference: https://github.com/binance/binance-skills-hub/tree/main/skills/binance-web3/binance-agentic-wallet

Install the official CLI (`npm install -g @binance/agentic-wallet`) after reviewing the package and its version. Authenticate locally using the official `baw auth signin` flow and follow its verification instructions. Never share session tokens or QR codes.

Run `baw wallet status --json`, `baw wallet agent-id --json`, `baw wallet address --json`, and `baw wallet settings --json`. Confirm the connected BSC address matches the intended Agentic Wallet. Developer Mode must be enabled in the Binance app before contract previews.

For a transaction already assessed by Agent Guard with decision REVIEW, manually compare the exact sender, destination, chain, value and calldata. Then use the official preview syntax:

```sh
baw contract-call preview --binanceChainId 56 --from YOUR_AGENT_ADDRESS --to TARGET_CONTRACT --value 0 --inputData 0x --json
```

Replace placeholders and use the exact assessed value and calldata; the sample is not a recommendation to interact with a contract. Inspect parsed transaction, simulation, balance changes, risks and authority changes. Missing or failed preview means stop. BLOCK means stop before preview. REVIEW is never execution authorization. No execution or signing commands are part of this integration. Do not publish raw CLI output or credentials. No mainnet receipt is created by preview.
