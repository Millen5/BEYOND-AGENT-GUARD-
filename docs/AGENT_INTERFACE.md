# Agent interface
Import assessAgentTransaction from web/agent.mjs in a JavaScript runtime supporting fetch and Web Crypto. Provide public sender and destination addresses, calldata and native value in wei. Optional policy includes maxNativeWei and allowedDestinations.
The orchestrator checks deterministic policy, queries Agent ID ownership, attempts a read-only simulation where applicable, and generates local evidence. It never authorizes execution or signs transactions.
This is a local module, not a deployed API or Binance Wallet skill. Registry compatibility and live RPC must be verified. Generative AI is not included.
