 # Mainnet verification

Deployment reported successful in owner-provided BscScan screenshot (block 136641879). Independent bytecode match and explorer source verification remain pending.

- Chain ID: 56
- Contract: `0x2841B46a87189676DF8A62F763149f318f350887`
- Transaction: `0x99ba21c6b832c6f756bc8e8170877ff7efb6a03c41aa3bcdc5f28f5e6a62ef4f`
- Build commit: `b95a2a090c737dcdeb90cddaecb355f85255fdc3`
- Source: `contracts/AgentGuard.sol` at that commit
- Solidity 0.8.24, optimizer enabled, 200 runs, MIT
- Constructor address: `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`
- ABI-encoded constructor argument: `00000000000000000000000060b9262456de011f7d15a54cdd8c48baaa8b022f`

Use exact compiler standard JSON input from a reproducible build, including EVM and metadata settings; compare creation input and runtime bytecode (including immutable registry) before enabling dashboard writes. Do not redeploy merely to verify source. No private keys required.
