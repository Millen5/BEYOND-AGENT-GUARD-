# V2.1 Binance Agentic Wallet readiness (no authorization granted)

Official sources reviewed 2026-12-04:
- https://developers.binance.com/en/docs/products/agentic-wallet/welcome
- https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/authentication.md
- https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/wallet-view.md
- https://github.com/binance/binance-skills-hub/blob/main/skills/binance-web3/binance-agentic-wallet/references/external-sign.md
- https://www.binance.com/en/support/faq/detail/3ff00e2d488a41c4aaa4aabb6fc36763

The official authentication sequence is initiated by a trusted agent, confirmed in the Binance app and checked via wallet status. Binance warns against third-party website login QR codes. Secure Auto Sign may authorize subsequent transactions without individual confirmation. Developer Mode activation requires a signature. Therefore this release neither initiates pairing nor enables Developer Mode nor invokes contract-call preview/execute. The browser only receives public addresses and performs read-only RPC queries.

For a user-owned trusted local environment with an already authorized official baw CLI, the optional readiness command is node scripts/agentic-readiness.mjs <public BSC holder address>. It reads only wallet status and wallet address and rechecks status. It never installs packages or creates a session. Never run the command in public hosting or CI with a real wallet. A connected-address match is not signing permission and cannot establish Agent ID ownership; the dashboard independently reads the registry. Tests use synthetic official-shaped response fixtures only.

No new Render service, no changes to the existing static site. Mobile preview artifact is not a public HTTPS deployment. No actual authorization, wallet session, signature or on-chain recording was exercised. Future live authorization must be separately approved, in a trusted user-owned environment. Preserve V2.0 and main.
