import { redisGet, redisSet } from "../../cache/redis-store.js";

const globalForIdem = globalThis;
if (!globalForIdem.__dsIdempotencyStore) {
  globalForIdem.__dsIdempotencyStore = new Map();
}
const localStore = globalForIdem.__dsIdempotencyStore;

/**
 * Executes `fn` once per (scope, idempotencyKey) and returns the cached result on replay.
 *
 * @template T
 * @param {string|null|undefined} idempotencyKey
 * @param {string} scope
 * @param {() => Promise<T>} fn
 * @param {number} [ttlSec=86400]
 * @returns {Promise<{ replayed: boolean, result: T }>}
 */
export async function executeIdempotent(idempotencyKey, scope, fn, ttlSec = 86400) {
  if (!idempotencyKey) {
    const result = await fn();
    return { replayed: false, result };
  }

  const cacheKey = `idem:${scope}:${String(idempotencyKey).trim()}`;
  const memHit = localStore.get(cacheKey);
  if (memHit) {
    return { replayed: true, result: memHit };
  }

  const redisHit = await redisGet(cacheKey);
  if (redisHit) {
    try {
      const parsed = JSON.parse(redisHit);
      localStore.set(cacheKey, parsed);
      return { replayed: true, result: parsed };
    } catch {
      // Fall through if corrupted
    }
  }

  const result = await fn();
  localStore.set(cacheKey, result);
  await redisSet(cacheKey, result, ttlSec);
  return { replayed: false, result };
}

export function _resetIdempotencyStore() {
  localStore.clear();
}
