import {
  createFullSystemBackup,
  verifyBackupIntegrity,
  restoreFullSystemFromBackup,
  getBackupHistory,
} from "../../../../../lib/admin/backup-restore.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { appendAuditLog } from "../../../../../lib/audit/hash-chain.js";

export async function GET(request) {
  try {
    const auth = await requireAuth(request, { roles: [Roles.OWNER] });
    if (!auth.ok) return auth.response;

    appendAuditLog({
      actorId: auth.user.id,
      actorRole: auth.user.role,
      action: "BACKUP_HISTORY_VIEWED",
      entityType: "system_backup",
      entityId: "HISTORY",
      payload: { timestamp: new Date().toISOString() },
    });

    const history = getBackupHistory();
    return Response.json({ success: true, count: history.length, history });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "BACKUP_HISTORY_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const auth = await requireAuth(request, { roles: [Roles.OWNER] });
    if (!auth.ok) return auth.response;

    const body = await request.json().catch(() => ({}));
    const { action = "BACKUP", backupPackage } = body;
    const actorId = auth.user.id;

    if (action === "BACKUP") {
      const backup = createFullSystemBackup({ actorId });
      appendAuditLog({
        actorId,
        actorRole: auth.user.role,
        action: "BACKUP_CREATED",
        entityType: "system_backup",
        entityId: backup.backupId,
        payload: { checksumSha256: backup.checksumSha256 },
      });
      return Response.json({ success: true, ...backup }, { status: 201 });
    }

    if (action === "VERIFY") {
      const verification = verifyBackupIntegrity(backupPackage);
      const status = verification.valid ? 200 : 400;
      appendAuditLog({
        actorId,
        actorRole: auth.user.role,
        action: "BACKUP_VERIFIED",
        entityType: "system_backup",
        entityId: backupPackage?.backupId || "UNKNOWN",
        payload: { valid: verification.valid },
      });
      return Response.json({ success: verification.valid, ...verification }, { status });
    }

    if (action === "RESTORE") {
      const restoreResult = restoreFullSystemFromBackup(backupPackage, { actorId });
      appendAuditLog({
        actorId,
        actorRole: auth.user.role,
        action: "BACKUP_RESTORED",
        entityType: "system_backup",
        entityId: backupPackage?.backupId || "UNKNOWN",
        payload: { restoredRecords: restoreResult.restoredRecords },
      });
      return Response.json({ success: true, ...restoreResult });
    }

    return Response.json({ error: `Unknown action: ${action}`, code: "INVALID_ACTION" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: "Internal server error.", code: "BACKUP_OPERATION_ERROR" }, { status: 500 });
  }
}
