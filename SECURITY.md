# Security model
Prototype, not independently audited. Never enter private keys or recovery phrases.
Static analysis and eth_call cannot prove safety, identify all proxy behavior, or guarantee execution.
Policy decisions are advisory and cannot enforce rules in external wallets.
Public RPC queries disclose submitted public addresses and transaction parameters to the provider.
Evidence digests are self-attested; they do not establish truth or third-party certification.
Before mainnet: verify official registry ABI/address, test live RPC and browser behavior, run all tests, review deployment bytecode and obtain explicit approval for gas costs.
Report vulnerabilities privately to the repository owner; do not publish secrets.
