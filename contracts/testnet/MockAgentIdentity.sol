// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
/// Testnet only. Not a Binance Agent ID registry.
contract MockAgentIdentity {
    mapping(address => uint256) public balanceOf;
    constructor() { require(block.chainid == 97, "BSC testnet only"); }
    function claimTestIdentity() external { balanceOf[msg.sender] = 1; }
}
