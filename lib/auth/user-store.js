import { GateState } from "./gate-state-machine.js";
import { hashPin, generateSecureTempPin } from "./pin-policy.js";
import { hashPassword, verifyPassword } from "./password-policy.js";
import { Roles } from "./rbac-rls.js";
import {
  findUserById as repoFindUserById,
  findUserByIdentifier as repoFindUserByIdentifier,
  registerUser as repoRegisterUser,
  updateUser as repoUpdateUser,
  getPinHistory as repoGetPinHistory,
  addPinToHistory as repoAddPinToHistory,
  getPasswordHistory as repoGetPasswordHistory,
  addPasswordToHistory as repoAddPasswordToHistory,
  _resetUserRepository,
  countUsers,
} from "../db/repositories/user.repository.js";

export { countUsers };

// Initialize seed data if not yet present in repository
export function initializeUserStore() {
  const ownerEmail = (process.env.OWNER_EMAIL || "dreamsoultion97@gmail.com").toLowerCase();
  const seedPassword = process.env.OWNER_SEED_PASSWORD || "";

  if (countUsers() > 0) {
    const existingOwner = repoFindUserById("DS-OWNER-01");
    if (existingOwner) {
      const updates = {};
      if (process.env.OWNER_EMAIL && existingOwner.email !== ownerEmail) {
        updates.email = ownerEmail;
      }
      if (
        seedPassword &&
        (!existingOwner.passwordHash ||
          !existingOwner.passwordSalt ||
          !verifyPassword(seedPassword, existingOwner.passwordSalt, existingOwner.passwordHash))
      ) {
        const hashed = hashPassword(seedPassword);
        updates.passwordSalt = hashed.salt;
        updates.passwordHash = hashed.hash;
      }
      if (Object.keys(updates).length > 0) {
        repoUpdateUser("DS-OWNER-01", updates);
      }
    }
    return;
  }

  const initialTempPin = process.env.OWNER_SEED_PIN || generateSecureTempPin();
  const ownerHashed = hashPin(initialTempPin);
  const ownerPasswordHashed = seedPassword ? hashPassword(seedPassword) : null;

  const ownerUser = {
    id: "DS-OWNER-01",
    name: "Gopal Chakraborty",
    role: Roles.OWNER,
    email: ownerEmail,
    mobile: process.env.OWNER_PHONE || "9832000000",
    accountState: GateState.TEMP_PIN, // Forced first-login gate
    salt: ownerHashed.salt,
    pinHash: ownerHashed.hash,
    passwordSalt: ownerPasswordHashed ? ownerPasswordHashed.salt : undefined,
    passwordHash: ownerPasswordHashed ? ownerPasswordHashed.hash : undefined,
    jurisdiction: { state: "West Bengal", allIndia: true },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    profile: null,
    emailVerifiedAt: null,
    deviceBoundAt: null,
    createdAt: new Date().toISOString(),
  };

  repoRegisterUser(ownerUser);
  repoAddPinToHistory(ownerUser.id, ownerHashed.salt, ownerHashed.hash);

  // Add sample DEO and Technician for gate & negative tests (Unique CSPRNG salt & hash per BE-04)
  const deoTempPin = generateSecureTempPin();
  const deoHashed = hashPin(deoTempPin);
  const deoUser = {
    id: "DS-DEO-PUR-01",
    name: "District Election Officer (Purba Bardhaman)",
    role: Roles.DEO,
    email: "deo.purba@election.gov.in",
    mobile: "9832000002",
    accountState: GateState.TEMP_PIN,
    salt: deoHashed.salt,
    pinHash: deoHashed.hash,
    jurisdiction: { district: "Purba Bardhaman" },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    createdAt: new Date().toISOString(),
  };
  repoRegisterUser(deoUser);

  const techTempPin = generateSecureTempPin();
  const techHashed = hashPin(techTempPin);
  const techUser = {
    id: "DS-TECH-001",
    name: "Subrata Mondal",
    role: Roles.TECHNICIAN,
    email: "tech.subrata@dreamsolutions.in",
    mobile: "9832000001",
    accountState: GateState.TEMP_PIN,
    salt: techHashed.salt,
    pinHash: techHashed.hash,
    jurisdiction: { venueId: "DEP-PUR-101" },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    createdAt: new Date().toISOString(),
  };
  repoRegisterUser(techUser);
}

// Auto-init on load (Server side only)
if (typeof window === "undefined") {
  initializeUserStore();
}

export function registerUser(user) {
  return repoRegisterUser(user);
}

export function findUserById(id) {
  return repoFindUserById(id);
}

export function findUserByIdentifier(identifier) {
  const raw = String(identifier || "")
    .trim()
    .toLowerCase();
  const direct = repoFindUserByIdentifier(raw);
  if (direct) return direct;
  if (raw === "dreamsolution97@gmail.com" || raw === "dreamsoultion97@gmail.com") {
    const alt = raw === "dreamsolution97@gmail.com" ? "dreamsoultion97@gmail.com" : "dreamsolution97@gmail.com";
    return repoFindUserByIdentifier(alt) || repoFindUserById("DS-OWNER-01");
  }
  return null;
}

export function updateUser(id, updates) {
  return repoUpdateUser(id, updates);
}

export function getPinHistory(userId) {
  return repoGetPinHistory(userId);
}

export function addPinToHistory(userId, salt, hash) {
  return repoAddPinToHistory(userId, salt, hash);
}

export function getPasswordHistory(userId) {
  return repoGetPasswordHistory(userId);
}

export function addPasswordToHistory(userId, salt, hash) {
  return repoAddPasswordToHistory(userId, salt, hash);
}

export function _resetUserStore() {
  _resetUserRepository();
  initializeUserStore();
}

export default {
  registerUser,
  findUserById,
  findUserByIdentifier,
  updateUser,
  getPinHistory,
  addPinToHistory,
  getPasswordHistory,
  addPasswordToHistory,
  _resetUserStore,
};
