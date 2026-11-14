#!/usr/bin/env node
/**
 * Owner Account Bootstrap CLI
 * Satisfies BE-04: Secure administrative initialization without hardcoded seed credentials.
 * Usage:
 *   node scripts/bootstrap-owner.js [--email <email>] [--mobile <phone>] [--name <name>] [--pin <tempPin>]
 */

import crypto from "crypto";
import { hashPin, generateSecureTempPin } from "../lib/auth/pin-policy.js";
import { Roles } from "../lib/auth/rbac-rls.js";
import { GateState } from "../lib/auth/gate-state-machine.js";
import { registerUser, findUserById } from "../lib/db/repositories/user.repository.js";
import { getPrismaClient } from "../lib/db/prisma.js";

async function main() {
  const args = process.argv.slice(2);
  const getArg = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : null;
  };

  const email = getArg("--email") || process.env.OWNER_EMAIL || "owner@dreamsolutions.in";
  const mobile = getArg("--mobile") || process.env.OWNER_PHONE || "9832000000";
  const name = getArg("--name") || "Gopal Chakraborty";
  const tempPin = getArg("--pin") || process.env.OWNER_INITIAL_PIN || generateSecureTempPin();

  console.log("==================================================");
  console.log(" M/S DREAM SOLUTIONS – OWNER BOOTSTRAP UTILITY");
  console.log("==================================================");

  const existing = findUserById("DS-OWNER-01");
  if (existing && !args.includes("--force")) {
    console.log(`[INFO] Owner account already initialized: ${existing.email} (${existing.id})`);
    console.log("[INFO] Pass --force to overwrite.");
    process.exit(0);
  }

  const { salt, hash } = hashPin(tempPin);
  const ownerUser = {
    id: "DS-OWNER-01",
    name,
    role: Roles.OWNER,
    email: email.toLowerCase(),
    mobile,
    accountState: GateState.TEMP_PIN, // Forced initial gate progression
    tempPin,
    salt,
    pinHash: hash,
    jurisdiction: { state: "West Bengal", allIndia: true },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    profile: null,
    emailVerifiedAt: null,
    deviceBoundAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  registerUser(ownerUser);

  // Persist to PostgreSQL via Prisma if database is connected
  const prisma = getPrismaClient();
  if (prisma) {
    try {
      await prisma.user.upsert({
        where: { id: ownerUser.id },
        create: {
          id: ownerUser.id,
          name: ownerUser.name,
          email: ownerUser.email,
          mobile: ownerUser.mobile,
          role: "OWNER",
          accountState: "TEMP_PIN",
          salt: ownerUser.salt,
          pinHash: ownerUser.pinHash,
          tempPin: ownerUser.tempPin,
        },
        update: {
          name: ownerUser.name,
          email: ownerUser.email,
          mobile: ownerUser.mobile,
          salt: ownerUser.salt,
          pinHash: ownerUser.pinHash,
          tempPin: ownerUser.tempPin,
        },
      });
      console.log("[SUCCESS] Owner credentials persisted to PostgreSQL database.");
    } catch (err) {
      console.log(`[WARN] PostgreSQL persistence skipped: ${err.message}`);
    }
  }

  console.log(`[SUCCESS] Initialized Owner Account:`);
  console.log(`  ID:        ${ownerUser.id}`);
  console.log(`  Name:      ${ownerUser.name}`);
  console.log(`  Role:      ${ownerUser.role}`);
  console.log(`  Email:     ${ownerUser.email}`);
  console.log(`  Mobile:    ${ownerUser.mobile}`);
  console.log(`  Gate:      ${ownerUser.accountState}`);
  console.log(`  Temp PIN:  ${tempPin}`);
  console.log("==================================================");
  console.log("IMPORTANT: On first login, owner will be required to change PIN, verify OTP, and bind device.");
}

main().catch((err) => {
  console.error("[ERROR] Failed to bootstrap owner:", err);
  process.exit(1);
});
