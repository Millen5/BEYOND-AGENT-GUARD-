// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
interface IAgentIdentity { function balanceOf(address owner) external view returns (uint256); }
/// Self-attested receipts, not certifications. No custody or transfers.
contract AgentGuard {
    IAgentIdentity public immutable registry;
    struct Receipt { bytes32 digest; uint64 timestamp; uint8 risk; }
    mapping(address => Receipt[]) private receipts;
    mapping(address => mapping(bytes32 => bool)) public recorded;
    uint256 public uniqueReceiptHolders;
    event FirstReceipt(address indexed holder);
    event AssessmentRecorded(address indexed holder, bytes32 indexed digest, uint8 risk);
    error InvalidRegistry(); error AgentIdRequired(); error InvalidAssessment(); error Duplicate();
    constructor(address identity) {
        if(identity.code.length == 0) revert InvalidRegistry();
        registry = IAgentIdentity(identity);
    }
    function recordAssessment(bytes32 digest, uint8 risk) external {
        if(registry.balanceOf(msg.sender)==0) revert AgentIdRequired();
        if(digest==bytes32(0)||risk>3) revert InvalidAssessment();
        if(recorded[msg.sender][digest]) revert Duplicate();
        recorded[msg.sender][digest]=true;
        if(receipts[msg.sender].length==0){uniqueReceiptHolders++; emit FirstReceipt(msg.sender);}
        receipts[msg.sender].push(Receipt(digest,uint64(block.timestamp),risk));
        emit AssessmentRecorded(msg.sender,digest,risk);
    }
    function receiptCount(address holder) external view returns(uint256){return receipts[holder].length;}
    function getReceipt(address holder,uint256 index) external view returns(Receipt memory){return receipts[holder][index];}
}
