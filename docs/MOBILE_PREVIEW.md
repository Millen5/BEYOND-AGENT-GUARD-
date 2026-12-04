# V2 isolated mobile preview

This ZIP is a review artifact, not a deployed site. Screenshots use mock wallet addresses and mock chain results. Do not treat them as real holders, contract verification or contest eligibility.

To inspect on a computer, extract the artifact, open a terminal inside preview/ and run python3 -m http.server 8080 --bind 127.0.0.1, then visit http://127.0.0.1:8080. Localhost is a secure browser context. The actual application uses public read-only BNB RPC endpoints; the automated tests intercept all RPC calls.

For a physical iPhone, an explicitly authorized isolated HTTPS host is needed for a reliable dApp browser test. Do not publish or merge this branch without approval. Use Binance Wallet's in-app browser and select BNB Smart Chain. Load public address only; verify identity, load the registry query, run assessment, prepare unsigned receipt. Reject any signing request. In ordinary Safari use the manual public address. Do not enter private keys, seed phrases, or spend funds.

No WalletConnect pairing, Agentic Wallet integration or transaction broadcast is enabled. Actual Agent ID ownership on the connected address, live CORS, and device-specific behavior require real-device testing. The deployed contract is unchanged. Browser tests emulate mobile WebKit; they are not physical iPhone tests.
