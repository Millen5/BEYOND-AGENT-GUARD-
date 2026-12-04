# V2.0 review branch — not a production release

Base: 6fd04730f27df600a4e63d614866bb9fcf7edde2. Existing Solidity, deployed address and main remain unchanged.

- Read-only public-address onboarding with optional injected wallet discovery; EIP-6963, generic provider and Binance-specific injected candidate. Ordinary Safari remains manual-only if no provider exists. No WalletConnect project ID or SDK is configured.
- Three documented BNB RPC endpoints with transport failover, per-endpoint chain validation and request timeout; a contract rejection fails closed. Public queries disclose address/calldata to the RPC provider. This is not independent state consensus.
- Real registry balance query example (no execution); fictional demos do not count as participation.
- Prepare one unsigned digest after identity check; stale input clears preview. No broadcast or BscScan write link in V2 dashboard. Actual receipt recording intentionally disabled until deployed bytecode matches and owner approves a separately tested flow.
- Pages production job is explicitly main-only; V2 validation runs tests and build without publishing. The earlier Pages artifact lookup failure is not proven resolved; a future authorized deploy needs new evidence.
- Local mock tests are not live wallet, iPhone or mainnet tests. No fabricated participant counts.
- Before release: confirm real Binance wallet injection on iPhone, manual Safari verification, live RPC/CORS, real registry check and unsigned digest preview, reproducible contract runtime, successful GitHub Pages deployment with owner's approval. Do not redeploy the smart contract merely for dashboard changes.
