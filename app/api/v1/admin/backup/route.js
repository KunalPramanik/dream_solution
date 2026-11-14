import {
  createFullSystemBackup,
  verifyBackupIntegrity,
  restoreFullSystemFromBackup,
  getBackupHistory,
} from "../../../../../lib/admin/backup-restore.js";

export async function GET() {
  try {
    const history = getBackupHistory();
    return Response.json({ success: true, count: history.length, history });
  } catch (err) {
    return Response.json({ error: err.message, code: "BACKUP_HISTORY_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { action = "BACKUP", backupPackage, actorId = "DS-OWNER-01" } = body;

    if (action === "BACKUP") {
      const backup = createFullSystemBackup({ actorId });
      return Response.json({ success: true, ...backup }, { status: 201 });
    }

    if (action === "VERIFY") {
      const verification = verifyBackupIntegrity(backupPackage);
      const status = verification.valid ? 200 : 400;
      return Response.json({ success: verification.valid, ...verification }, { status });
    }

    if (action === "RESTORE") {
      const restoreResult = restoreFullSystemFromBackup(backupPackage, { actorId });
      return Response.json({ success: true, ...restoreResult });
    }

    return Response.json({ error: `Unknown action: ${action}`, code: "INVALID_ACTION" }, { status: 400 });
  } catch (err) {
    return Response.json({ error: err.message, code: "BACKUP_OPERATION_ERROR" }, { status: 500 });
  }
}
