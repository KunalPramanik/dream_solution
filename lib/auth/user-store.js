import { GateState } from "./gate-state-machine.js";
import { hashPin, generateSecureTempPin } from "./pin-policy.js";
import { Roles } from "./rbac-rls.js";

// In-memory accounts table (in production, synchronized to PostgreSQL)
const users = new Map();
const pinHistory = new Map(); // userId -> [{ salt, hash, createdAt }]

// Initialize seed data
export function initializeUserStore() {
  if (users.size > 0) return;

  const ownerEmail = process.env.OWNER_EMAIL || "owner@dreamsolutions.in";
  const initialTempPin = process.env.OWNER_SEED_PIN || generateSecureTempPin();
  const ownerHashed = hashPin(initialTempPin);

  const ownerUser = {
    id: "DS-OWNER-01",
    name: "Gopal Chakraborty",
    role: Roles.OWNER,
    email: ownerEmail,
    mobile: "9832000000",
    accountState: GateState.TEMP_PIN, // Forced first-login gate
    tempPin: initialTempPin,
    salt: ownerHashed.salt,
    pinHash: ownerHashed.hash,
    jurisdiction: { state: "West Bengal", allIndia: true },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    profile: null,
    emailVerifiedAt: null,
    deviceBoundAt: null,
    createdAt: new Date().toISOString(),
  };

  users.set(ownerUser.id, ownerUser);
  users.set(`email:${ownerEmail.toLowerCase()}`, ownerUser);
  users.set(`mobile:${ownerUser.mobile}`, ownerUser);

  // Add initial pin history
  pinHistory.set(ownerUser.id, [{ salt: ownerHashed.salt, hash: ownerHashed.hash, createdAt: Date.now() }]);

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
    tempPin: deoTempPin,
    salt: deoHashed.salt,
    pinHash: deoHashed.hash,
    jurisdiction: { district: "Purba Bardhaman" },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    createdAt: new Date().toISOString(),
  };
  users.set(deoUser.id, deoUser);
  users.set(`mobile:${deoUser.mobile}`, deoUser);

  const techTempPin = generateSecureTempPin();
  const techHashed = hashPin(techTempPin);
  const techUser = {
    id: "DS-TECH-001",
    name: "Subrata Mondal",
    role: Roles.TECHNICIAN,
    email: "tech.subrata@dreamsolutions.in",
    mobile: "9832000001",
    accountState: GateState.TEMP_PIN,
    tempPin: techTempPin,
    salt: techHashed.salt,
    pinHash: techHashed.hash,
    jurisdiction: { venueId: "DEP-PUR-101" },
    failedLoginAttempts: 0,
    lockoutUntil: 0,
    createdAt: new Date().toISOString(),
  };
  users.set(techUser.id, techUser);
  users.set(`mobile:${techUser.mobile}`, techUser);
}

// Auto-init
initializeUserStore();

export function registerUser(user) {
  if (!user || !user.id) return null;
  users.set(user.id, user);
  if (user.email) users.set(`email:${user.email.toLowerCase()}`, user);
  if (user.mobile) users.set(`mobile:${user.mobile}`, user);
  return user;
}

export function findUserById(id) {
  return users.get(id) || null;
}

export function findUserByIdentifier(identifier) {
  const clean = String(identifier).trim().toLowerCase();
  return users.get(`email:${clean}`) || users.get(`mobile:${clean}`) || users.get(identifier) || null;
}

export function updateUser(id, updates) {
  const user = users.get(id);
  if (!user) return null;
  const updated = { ...user, ...updates, updatedAt: new Date().toISOString() };
  users.set(id, updated);
  if (updated.email) users.set(`email:${updated.email.toLowerCase()}`, updated);
  if (updated.mobile) users.set(`mobile:${updated.mobile}`, updated);
  return updated;
}

export function getPinHistory(userId) {
  return pinHistory.get(userId) || [];
}

export function addPinToHistory(userId, salt, hash) {
  const list = pinHistory.get(userId) || [];
  list.unshift({ salt, hash, createdAt: Date.now() });
  pinHistory.set(userId, list.slice(0, 5)); // Keep last 5
}

export function _resetUserStore() {
  users.clear();
  pinHistory.clear();
  initializeUserStore();
}
