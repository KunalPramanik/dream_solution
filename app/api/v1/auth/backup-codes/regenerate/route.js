import crypto from "crypto";
import { verifyToken } from "../../../../../../lib/auth/jwt-session.js";
import { findUserById, updateUser } from "../../../../../../lib/auth/user-store.js";
import { appendAuditLog } from "../../../../../../lib/audit/hash-chain.js";

const json = (data, init) => Response.json(data, init);

export async function POST(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const match = authHeader.match(/^Bearer\s+(.*)$/i);
    if (!match) {
      return json({ error: "Unauthorized." }, { status: 401 });
    }

    const decoded = verifyToken(match[1]);
    if (!decoded || !decoded.sub) {
      return json({ error: "Invalid token." }, { status: 401 });
    }

    const user = findUserById(decoded.sub);
    if (!user || user.role !== "owner") {
      return json({ error: "Forbidden: Recovery codes are restricted to Owner role." }, { status: 403 });
    }

    // Generate 10 random 8-character codes
    const plainCodes = [];
    const hashedCodes = [];
    for (let i = 0; i < 10; i++) {
      const code = crypto.randomBytes(4).toString("hex").toUpperCase();
      plainCodes.push(code);
      const hash = crypto.createHash("sha256").update(code).digest("hex");
      hashedCodes.push({ hash, used: false, createdAt: Date.now() });
    }

    updateUser(user.id, {
      backupCodes: hashedCodes,
    });

    appendAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "BACKUP_CODES_REGENERATED",
      entityType: "user",
      entityId: user.id,
      payload: { count: 10 },
      ipAddress: req.headers.get("x-forwarded-for") || "127.0.0.1",
    });

    return json({
      status: "OK",
      codes: plainCodes,
      message: "Save these 10 one-time recovery codes in a secure vault. They will not be shown again.",
    });
  } catch (err) {
    return json({ error: "Internal error generating recovery codes." }, { status: 500 });
  }
}
