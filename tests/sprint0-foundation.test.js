import assert from "node:assert/strict";
import { z } from "zod";
import { AppError } from "../lib/errors/app-error.js";
import { withApi } from "../lib/api/with-api.js";
import { envServer, parseServerEnv } from "../lib/config/env.server.js";
import { envClient } from "../lib/config/env.client.js";
import { envTest } from "../lib/config/env.test.js";

console.log("=== RUNNING SPRINT 0 FOUNDATION TESTS ===");

// 1. AppError factories
const badReq = AppError.badRequest("Bad input", "BAD_INPUT", { field: "name" });
assert.equal(badReq.status, 400);
assert.equal(badReq.code, "BAD_INPUT");
assert.equal(badReq.safeMessage, "Bad input");

const unauth = AppError.unauthorized();
assert.equal(unauth.status, 401);

const unavail = AppError.serviceUnavailable();
assert.equal(unavail.status, 503);

// 2. withApi() Zod validation + requestId + AppError handling
const validatedRoute = withApi(
  async ({ body, requestId }) => ({ ok: true, echo: body.name, requestId }),
  {
    context: "Sprint0Test",
    schema: { body: z.object({ name: z.string().min(2) }) },
  }
);

const invalidReq = new Request("http://localhost/api/test", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ name: "A" }),
});
const invalidRes = await validatedRoute(invalidReq);
assert.equal(invalidRes.status, 422);
const invalidJson = await invalidRes.json();
assert.equal(invalidJson.code, "VALIDATION_ERROR");
assert.ok(invalidRes.headers.get("x-request-id"));

const validReq = new Request("http://localhost/api/test", {
  method: "POST",
  headers: { "content-type": "application/json", "x-request-id": "req-sprint0-1" },
  body: JSON.stringify({ name: "Subrata" }),
});
const validRes = await validatedRoute(validReq);
assert.equal(validRes.status, 200);
const validJson = await validRes.json();
assert.equal(validJson.echo, "Subrata");
assert.equal(validRes.headers.get("x-request-id"), "req-sprint0-1");

// 3. Env split verification
assert.ok(envServer.AUTH_SECRET.length >= 16);
assert.ok(envClient.NEXT_PUBLIC_SITE_URL);
assert.equal(envTest.IS_TEST_SUITE, "true");
const parsedCustom = parseServerEnv({ NODE_ENV: "test" });
assert.ok(parsedCustom.PORTAL_BASE_PATH);

console.log("✓ Sprint 0 Passed: AppError, withApi(), and env.{server,client,test} verified.");
