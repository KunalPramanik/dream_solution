import assert from "assert";
import {
  appendAuditLog,
  verifyAuditChain,
  getAuditChain,
  _resetAuditChain,
} from "../lib/audit/hash-chain.js";

console.log("=== RUNNING CRYPTOGRAPHIC AUDIT HASH CHAIN TESTS ===");
_resetAuditChain();

// Test 1: Genesis and Sequential Hashing
const log1 = appendAuditLog({
  actorId: "USER-1",
  actorRole: "owner",
  action: "SYSTEM_INITIALIZED",
  entityType: "system",
  payload: { version: "2.0.0" },
});

assert.strictEqual(log1.prevHash, "0000000000000000000000000000000000000000000000000000000000000000", "Genesis record must link to 64 zero hash");
assert.ok(log1.hash && log1.hash.length === 64, "Hash must be 64-char SHA256 hex string");

const log2 = appendAuditLog({
  actorId: "USER-1",
  actorRole: "owner",
  action: "ONBOARD_EMPLOYEE",
  entityType: "user",
  entityId: "EMP-101",
  payload: { name: "Ramesh Ghosh" },
});

assert.strictEqual(log2.prevHash, log1.hash, "Second record must cryptographically chain to first record's hash");

const log3 = appendAuditLog({
  actorId: "EMP-101",
  actorRole: "technician",
  action: "CONFIDENTIAL_PIN_CREATED",
  entityType: "user",
  entityId: "EMP-101",
});

assert.strictEqual(log3.prevHash, log2.hash, "Third record must chain to second record's hash");

// Verify unmodified chain
const verifyInitial = verifyAuditChain();
assert.strictEqual(verifyInitial.valid, true, "Untampered chain must pass 100% verification");
assert.strictEqual(verifyInitial.count, 3);
console.log("✓ Test 1 Passed: Hash chain links from genesis correctly and passes validation.");

// Test 2: Tamper Detection (Simulating Malicious Modification)
const chainCopy = getAuditChain();
// Attacker tries to alter Ramesh Ghosh's name or payload in log2
chainCopy[1].payload = { name: "MALICIOUS_MODIFIED_ACTOR" };

const verifyTampered = verifyAuditChain(chainCopy);
assert.strictEqual(verifyTampered.valid, false, "Tampered chain must be detected as invalid");
assert.strictEqual(verifyTampered.brokenIndex, 1, "Must pinpoint exact index of tampered record");
console.log("✓ Test 2 Passed: Cryptographic tamper detection pinpointed modified record at index 1.");

console.log("=== ALL AUDIT HASH CHAIN TESTS PASSED ===\n");
