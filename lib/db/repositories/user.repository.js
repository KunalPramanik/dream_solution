/**
 * User Repository
 * Satisfies BE-04: Eliminates hardcoded seed credentials & hash collision.
 * Satisfies R2: No default seed credentials in runtime code.
 */

import { GateState } from "../../auth/gate-state-machine.js";
import { Roles } from "../../auth/rbac-rls.js";

const users = new Map();
const pinHistory = new Map();
const passwordHistory = new Map();

export function findUserById(id) {
  if (!id) return null;
  return users.get(id) || null;
}

export function findUserByIdentifier(identifier) {
  if (!identifier) return null;
  const clean = String(identifier).trim().toLowerCase();
  return users.get(`email:${clean}`) || users.get(`mobile:${clean}`) || users.get(identifier) || null;
}

export function registerUser(user) {
  if (!user || !user.id) return null;
  users.set(user.id, user);
  if (user.email) users.set(`email:${user.email.toLowerCase()}`, user);
  if (user.mobile) users.set(`mobile:${user.mobile}`, user);
  return user;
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
