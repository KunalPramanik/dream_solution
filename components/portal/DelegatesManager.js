"use client";
import React, { useState, useEffect } from "react";
import { Card, Input, Button, Select } from "../ui/index";

export default function DelegatesManager() {
  const [delegates, setDelegates] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", template: "EVENT_MANAGER" });
  const [oneTimePin, setOneTimePin] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const loadDelegates = async () => {
    const res = await fetch("/api/v1/delegates");
    if (res.ok) {
      const data = await res.json();
      setDelegates(data.delegates || []);
    }
  };

  useEffect(() => {
    loadDelegates();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setOneTimePin("");
    const res = await fetch("/api/v1/delegates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, permissions: ["deployments", "bookings"] }),
    });
    const data = await res.json();
    if (!res.ok) return setErrorMsg(data.error || "Failed to create delegate.");
    setOneTimePin(`${data.delegate.userId} — One-time PIN: ${data.oneTimePin}`);
    setForm({ name: "", phone: "", email: "", template: "EVENT_MANAGER" });
    loadDelegates();
  };

  const handleRevoke = async (delegateId) => {
    await fetch(`/api/v1/delegates?delegateId=${encodeURIComponent(delegateId)}`, { method: "DELETE" });
    loadDelegates();
  };

  return (
    <Card
      title="Owner View — Delegated Access"
      subtitle="Create scoped event managers or delegates with instant revocation."
    >
      {errorMsg && (
        <div role="alert" style={{ color: "var(--color-danger)", marginBottom: 12 }}>
          {errorMsg}
        </div>
      )}
      {oneTimePin && (
        <div
          className="mono"
          style={{ padding: 12, borderRadius: 10, background: "var(--color-warning-bg)", marginBottom: 12 }}
        >
          {oneTimePin}
        </div>
      )}
      <form
        onSubmit={handleCreate}
        className="ds-equal-grid"
        style={{ gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", marginBottom: 20 }}
      >
        <Input
          placeholder="Delegate name"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          required
        />
        <Input
          type="tel"
          inputMode="numeric"
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          required
        />
        <Input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          required
        />
        <Select
          value={form.template}
          onChange={(val) => setForm((p) => ({ ...p, template: val }))}
          options={[
            { value: "EVENT_MANAGER", label: "Event Manager" },
            { value: "DISPATCH_COORDINATOR", label: "Dispatch Coordinator" },
          ]}
        />
        <Button type="submit">Create Delegate</Button>
      </form>
      <div className="tw">
        <table>
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name</th>
              <th>Template</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {delegates.map((d) => (
              <tr key={d.id}>
                <td className="mono">{d.userId}</td>
                <td>{d.name}</td>
                <td>{d.template}</td>
                <td>{d.revoked ? "Revoked" : "Active"}</td>
                <td>
                  {!d.revoked && (
                    <Button size="sm" variant="danger" onClick={() => handleRevoke(d.id)}>
                      Revoke
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
