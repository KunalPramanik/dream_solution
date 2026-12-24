import test from "node:test";
import assert from "node:assert/strict";
import "./test-env.js";
import { encryptField, decryptField, rotateEncryptedField, computeBlindIndex } from "../lib/security/field-crypto.js";

test("Field crypto: AES-256-GCM roundtrip with randomized ciphertext and AAD-free auth tag", () => {
  const plain = "Sensitive tenant phone +91 98320 00000";
  const first = encryptField(plain);
  const second = encryptField(plain);
  assert.notEqual(first, second);
  assert.match(first, /^v1:[A-Za-z0-9_-]+:[A-Za-z0-9_-]+:[A-Za-z0-9_-]+$/);
  assert.equal(decryptField(first), plain);
  assert.equal(decryptField(second), plain);
  assert.equal(encryptField(""), "");
  assert.equal(encryptField(null), "");
  assert.equal(decryptField(""), "");
});

test("Field crypto: rejects tampered ciphertext, malformed payloads, and unknown key versions", () => {
  const ciphertext = encryptField("Aadhaar-adjacent secret");
  const [version, iv, tag, data] = ciphertext.split(":");
  const tamperedTag = `${version}:${iv}:${tag[0] === "A" ? "B" : "A"}${tag.slice(1)}:${data}`;
  assert.throws(() => decryptField(tamperedTag));
  const tamperedData = `${version}:${iv}:${tag}:${data[0] === "A" ? "B" : "A"}${data.slice(1)}`;
  assert.throws(() => decryptField(tamperedData));
  assert.throws(() => decryptField("not-an-envelope"), /Malformed/);
  assert.throws(() => decryptField("v9:aaaa:bbbb:cccc"), /Missing key version/);
});

test("Field crypto: key version rotation decrypts old data and writes new version", () => {
  const originalKeys = process.env.FIELD_ENCRYPTION_KEYS;
  const originalVersion = process.env.FIELD_ENCRYPTION_KEY_VERSION;
  try {
    process.env.FIELD_ENCRYPTION_KEYS = JSON.stringify({
      v1: "field-key-version-one-32-characters-minimum",
      v2: "field-key-version-two-32-characters-minimum",
    });
    process.env.FIELD_ENCRYPTION_KEY_VERSION = "v1";
    const oldCipher = encryptField("rotate me");
    assert.ok(oldCipher.startsWith("v1:"));
    const rotated = rotateEncryptedField(oldCipher, "v2");
    assert.ok(rotated.startsWith("v2:"));
    assert.equal(decryptField(rotated), "rotate me");
  } finally {
    process.env.FIELD_ENCRYPTION_KEYS = originalKeys;
    if (originalVersion === undefined) delete process.env.FIELD_ENCRYPTION_KEY_VERSION;
    else process.env.FIELD_ENCRYPTION_KEY_VERSION = originalVersion;
  }
});

test("Field crypto: fails closed when keys are missing", () => {
  const saved = {
    keys: process.env.FIELD_ENCRYPTION_KEYS,
    key: process.env.FIELD_ENCRYPTION_KEY,
    backup: process.env.BACKUP_ENCRYPTION_KEY,
    blind: process.env.BLIND_INDEX_KEY,
    pepper: process.env.PASSWORD_PEPPER,
  };
  try {
    delete process.env.FIELD_ENCRYPTION_KEYS;
    delete process.env.FIELD_ENCRYPTION_KEY;
    delete process.env.BACKUP_ENCRYPTION_KEY;
    assert.throws(() => encryptField("x"), /must be configured/);
    delete process.env.BLIND_INDEX_KEY;
    delete process.env.PASSWORD_PEPPER;
    assert.throws(() => computeBlindIndex("x"), /must be configured/);
  } finally {
    for (const [key, value] of [
      ["FIELD_ENCRYPTION_KEYS", saved.keys],
      ["FIELD_ENCRYPTION_KEY", saved.key],
      ["BACKUP_ENCRYPTION_KEY", saved.backup],
      ["BLIND_INDEX_KEY", saved.blind],
      ["PASSWORD_PEPPER", saved.pepper],
    ]) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("Blind index: deterministic HMAC, normalized input, empty-safe", () => {
  const a = computeBlindIndex("  User@Example.COM ");
  const b = computeBlindIndex("user@example.com");
  assert.equal(a, b);
  assert.match(a, /^[a-f0-9]{64}$/);
  assert.notEqual(a, computeBlindIndex("other@example.com"));
  assert.equal(computeBlindIndex(""), "");
  assert.equal(computeBlindIndex(null), "");
});
