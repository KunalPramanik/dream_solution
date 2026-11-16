/**
 * User Repository
 * Satisfies BE-04: Eliminates hardcoded seed credentials & hash collision.
 * Satisfies R2: No default seed credentials in runtime code.
 */

import fs from "fs";
import path from "path";
import { GateState } from "../../auth/gate-state-machine.js";
import { Roles } from "../../auth/rbac-rls.js";

const USERS_FILE =
  path && typeof path.resolve === "function"
    ? path.resolve(process.env.DATA_DIR || "./data", "users-store.json")
    : "./data/users-store.json";

const users = new Map();
const pinHistory = new Map();
const passwordHistory = new Map();

function isTestEnvironment() {
  if (process.env.NODE_ENV === "test" || process.env.IS_TEST_SUITE === "true") return true;
  if (typeof process !== "undefined" && Array.isArray(process.argv)) {
    return process.argv.some((arg) => typeof arg === "string" && arg.includes("test"));
  }
  return false;
}

function loadUsersFromDisk() {
  if (typeof window !== "undefined" || !fs || typeof fs.existsSync !== "function") return;
  if (isTestEnvironment()) return;
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
      for (const [id, user] of Object.entries(data)) {
        users.set(id, user);
        if (user.email) users.set(`email:${user.email.toLowerCase()}`, user);
        if (user.mobile) users.set(`mobile:${user.mobile}`, user);
      }
    }
  } catch {}
}

function saveUsersToDisk() {
  if (typeof window !== "undefined" || !fs || typeof fs.writeFileSync !== "function") return;
  if (isTestEnvironment()) return;
  try {
    const dir = path.dirname(USERS_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const obj = {};
    for (const [key, val] of users.entries()) {
      if (!key.startsWith("email:") && !key.startsWith("mobile:")) {
        obj[key] = val;
      }
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(obj, null, 2), "utf8");
  } catch {}
}

loadUsersFromDisk();

export function findUserById(id) {
  if (!id) return null;
  loadUsersFromDisk();
  return users.get(id) || null;
}

export function findUserByIdentifier(identifier) {
  if (!identifier) return null;
  loadUsersFromDisk();
  const clean = String(identifier).trim().toLowerCase();
  return users.get(`email:${clean}`) || users.get(`mobile:${clean}`) || users.get(identifier) || null;
}

export function registerUser(user) {
  if (!user || !user.id) return null;
  users.set(user.id, user);
  if (user.email) users.set(`email:${user.email.toLowerCase()}`, user);
  if (user.mobile) users.set(`mobile:${user.mobile}`, user);
  saveUsersToDisk();
  return user;
}

export function updateUser(id, updates) {
  loadUsersFromDisk();
  const user = users.get(id);
  if (!user) return null;
  const updated = { ...user, ...updates, updatedAt: new Date().toISOString() };
  users.set(id, updated);
  if (updated.email) users.set(`email:${updated.email.toLowerCase()}`, updated);
  if (updated.mobile) users.set(`mobile:${updated.mobile}`, updated);
  saveUsersToDisk();
  return updated;
}

export function getPinHistory(userId) {
  return pinHistory.get(userId) || [];
}

export function addPinToHistory(userId, salt, hash) {
  const list = pinHistory.get(userId) || [];
  list.unshift({ salt, hash, createdAt: Date.now() });
  pinHistory.set(userId, list.slice(0, 5));
}

export function getPasswordHistory(userId) {
  return passwordHistory.get(userId) || [];
}

export function addPasswordToHistory(userId, salt, hash) {
  const list = passwordHistory.get(userId) || [];
  list.unshift({ salt, hash, createdAt: Date.now() });
  passwordHistory.set(userId, list.slice(0, 5));
}

export function countUsers() {
  // Exclude email/mobile alias keys
  let count = 0;
  for (const key of users.keys()) {
    if (!key.startsWith("email:") && !key.startsWith("mobile:")) {
      count++;
    }
  }
  return count;
}

export function _resetUserRepository() {
  users.clear();
  pinHistory.clear();
  passwordHistory.clear();
}

export default {
  findUserById,
  findUserByIdentifier,
  registerUser,
  updateUser,
  getPinHistory,
  addPinToHistory,
  getPasswordHistory,
  addPasswordToHistory,
  countUsers,
  _resetUserRepository,
};
