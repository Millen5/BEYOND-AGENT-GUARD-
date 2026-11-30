# Deployment gates

No deployment has been performed by this document. Never put private keys in GitHub, browser code, or public CI.

## Testnet (97)
Official RPC: https://bsc-testnet-dataseed.bnbchain.org. Use test-only wallet and tBNB. Deploy a clearly labeled mock identity registry for integration testing if no official Binance Agent ID testnet registry is confirmed. Never count mock holders as hackathon adoption. Confirm chain ID, deployed bytecode, registry address, receipt recording, duplicate rejection and uniqueReceiptHolders behavior. Save explorer transaction and contract links.

## Mainnet (56)
Require explicit owner approval and gas budget before broadcast. Independently confirm official Binance Agent ID registry address and balanceOf semantics. Compile and run all tests; estimate deployment gas without broadcasting. Use a trusted local signer, verify source on BscScan, compare deployed bytecode and immutable registry. Only then configure public UI with verified contract address. Fail closed on wrong chain or missing code. Receipts are self-attestations, not safety certifications.

## Adoption
Read uniqueReceiptHolders from the verified deployment via eth_call. This counts distinct addresses that held an ID at recording time, not necessarily current holders, unique humans, or official contest eligibility. No simulated or fabricated activity. Target 30 genuine eligible wallets subject to official rules.

References: https://docs.bnbchain.org/bnb-smart-chain/developers/json_rpc/json-rpc-endpoint/ and https://docs.bnbchain.org/bnb-smart-chain/developers/faucet/
