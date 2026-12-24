import { countUsers } from "../../../lib/auth/user-store.js";

export async function GET() {
  try {
    const userCount = countUsers();
    return Response.json(
      {
        status: "ready",
        timestamp: new Date().toISOString(),
        checks: {
          store: userCount > 0 ? "ok" : "empty",
          runtime: "ok",
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err) {
    return Response.json(
      {
        status: "not_ready",
        error: "Request failed.",
      },
      { status: 503 }
    );
  }
}
