"use client";
import React, { useState } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Field } from "../ui/Field";
import { Badge } from "../ui/Badge";

export default function ProfilePasswordView({ user }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (newPassword !== confirmPassword) {
      setStatusMsg({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    if (newPassword.length < 12) {
      setStatusMsg({ type: "error", text: "New password must be at least 12 characters." });
      return;
    }

    setLoading(true);
    try {
      const res = await portalFetch("/api/v1/auth/password/change", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setStatusMsg({ type: "success", text: res.message || "Password updated successfully." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setStatusMsg({ type: "error", text: err.message || "Unable to update password." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
      <Card title="My Account Profile" subtitle="Verified identity, role & jurisdiction scope">
        <div style={{ display: "flex", flexDirection: "column", gap: 12, fontSize: 13 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>Staff ID</span>
            <strong style={{ fontFamily: "var(--font-mono)" }}>{user?.id || "—"}</strong>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>Full Name</span>
            <strong>{user?.name || "—"}</strong>
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>Role</span>
            <Badge status="info" label={String(user?.role || "USER").toUpperCase()} />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 0",
              borderBottom: "1px solid var(--color-border-subtle)",
            }}
          >
            <span style={{ color: "var(--color-text-muted)" }}>Gate Status</span>
            <Badge
              status={user?.accountState === "ACTIVE" ? "success" : "warning"}
              label={user?.accountState || "ACTIVE"}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0" }}>
            <span style={{ color: "var(--color-text-muted)" }}>Jurisdiction</span>
            <span>{user?.jurisdiction?.district || user?.jurisdiction?.state || "Pan-India / Assigned"}</span>
          </div>
        </div>
      </Card>

      <Card title="Change Password" subtitle="Minimum 12 characters with uppercase, lowercase, number, or symbol">
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {statusMsg && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-md)",
                fontSize: 12,
                background: statusMsg.type === "success" ? "var(--color-success-bg)" : "var(--color-danger-bg)",
                color: statusMsg.type === "success" ? "var(--color-success)" : "var(--color-danger)",
                border: `1px solid ${statusMsg.type === "success" ? "var(--color-success)" : "var(--color-danger)"}`,
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <Field label="Current Password" required>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              required
            />
          </Field>

          <Field label="New Password (min 12 chars)" required>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Enter new strong password"
              required
            />
          </Field>

          <Field label="Confirm New Password" required>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              required
            />
          </Field>

          <Button type="submit" variant="primary" loading={loading}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}
