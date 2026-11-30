// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import "../contracts/AgentGuard.sol";
contract MockIdentity {
 mapping(address=>uint256) public balanceOf;
 function grant(address a) external {balanceOf[a]=1;}
}
contract Actor {
 function record(AgentGuard g,bytes32 d,uint8 r) external {g.recordAssessment(d,r);}
}
contract AgentGuardTest {
 function testHolderAndDuplicate() public {
  MockIdentity m=new MockIdentity(); AgentGuard g=new AgentGuard(address(m)); m.grant(address(this));
  bytes32 d=keccak256("demo"); g.recordAssessment(d,1);
  require(g.receiptCount(address(this))==1);
  try g.recordAssessment(d,1) {revert("duplicate accepted");} catch {}
 }
 function testNonHolder() public {
  MockIdentity m=new MockIdentity(); AgentGuard g=new AgentGuard(address(m));
  try g.recordAssessment(keccak256("demo"),1) {revert("nonholder accepted");} catch {}
 }
 function testInvalidInput() public {
  MockIdentity m=new MockIdentity(); AgentGuard g=new AgentGuard(address(m)); m.grant(address(this));
  try g.recordAssessment(bytes32(0),1) {revert("zero accepted");} catch {}
  try g.recordAssessment(keccak256("demo"),4) {revert("invalid risk accepted");} catch {}
 }
}
