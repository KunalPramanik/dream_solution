import fs from "node:fs";
import { TEST_DATA_DIR, TEST_STORAGE_DIR } from "./test-env.js";

export function resetDataDir() {
  fs.rmSync(TEST_DATA_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_DATA_DIR, { recursive: true });
}

export function resetStorageDir() {
  fs.rmSync(TEST_STORAGE_DIR, { recursive: true, force: true });
  fs.mkdirSync(TEST_STORAGE_DIR, { recursive: true });
}

export function bearerRequest(url, token, init = {}) {
  const headers = new Headers(init.headers || {});
  if (token) headers.set("authorization", `Bearer ${token}`);
  return new Request(url, { ...init, headers });
}

export async function readJson(response) {
  return response.json();
}
