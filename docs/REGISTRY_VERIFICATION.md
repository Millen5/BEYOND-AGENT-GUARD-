# Agent ID registry verification

Checked 2026-11-30 against the official Binance Agent ID Hackathon announcement, Developer Resources section:
https://www.binance.com/en/support/announcement/detail/95f5dbe0ea674a48a739b59e046648bf

- BNB Smart Chain (56)
- Registry: `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`
- SPACE ID Agent ID, ERC-721, non-transferable
- Holder check: `balanceOf(address) > 0`

This matches the configured constructor argument and the application's identity check. This is documentary confirmation, not a security audit or proof of deployed AgentGuard code. Contract creation signing support, deployment receipt, runtime verification and BscScan source verification remain pending. Never share private keys or bypass wallet confirmation.
