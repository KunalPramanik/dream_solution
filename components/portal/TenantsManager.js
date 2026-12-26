"use client";
import React, { useState, useEffect } from "react";
import { Card, Input, Button, Select } from "../ui/index";

export default function TenantsManager() {
  const [tenants, setTenants] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [oneTimeCreds, setOneTimeCreds] = useState(null);

  const [planForm, setPlanForm] = useState({
    name: "",
    period: "MONTHLY",
    priceRupees: "",
    userLimit: "3",
    cameraLimit: "16",
    storageMbLimit: "2048",
  });
  const [tenantForm, setTenantForm] = useState({
    personName: "",
    organisation: "",
    businessType: "",
    gstin: "",
    billingAddress: "",
    billingState: "West Bengal",
    phone: "",
    email: "",
    authorisedPerson: "",
    planId: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/tenants");
      const data = await res.json();
      if (res.ok) {
        setTenants(data.tenants || []);
        setPlans(data.plans || []);
        if (!tenantForm.planId && data.plans?.[0]?.id) {
          setTenantForm((p) => ({ ...p, planId: data.plans[0].id }));
        }
      } else {
        setErrorMsg(data.error || "Unable to load tenants.");
      }
    } catch {
      setErrorMsg("Network error loading tenants.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/v1/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_plan",
          name: planForm.name,
          period: planForm.period,
          pricePaise: Math.round(Number(planForm.priceRupees) * 100),
          userLimit: Number(planForm.userLimit),
          cameraLimit: Number(planForm.cameraLimit),
          storageMbLimit: Number(planForm.storageMbLimit),
        }),
      });
      const data = await res.json();
      if (!res.ok) return setErrorMsg(data.error || "Failed to create plan.");
      setStatusMsg(`Plan "${data.plan.name}" created.`);
      setPlanForm({
        name: "",
        period: "MONTHLY",
        priceRupees: "",
        userLimit: "3",
        cameraLimit: "16",
        storageMbLimit: "2048",
      });
      loadData();
    } catch {
      setErrorMsg("Network error creating plan.");
    }
  };

  const handleCreateTenant = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setOneTimeCreds(null);
    try {
      const res = await fetch("/api/v1/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tenantForm),
      });
      const data = await res.json();
      if (!res.ok) return setErrorMsg(data.error || "Failed to create tenant.");
      setOneTimeCreds(data.oneTimeCredentials);
      setStatusMsg(`Tenant ${data.tenant.organisation} created (State: ${data.tenant.accountState}).`);
      loadData();
    } catch {
      setErrorMsg("Network error creating tenant.");
    }
  };

  const handleStateChange = async (tenantId, nextState) => {
    setErrorMsg("");
    const res = await fetch("/api/v1/tenants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tenantId, nextState }),
    });
    if (res.ok) loadData();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Card
        title="Owner View — Rental Plans & Tenants"
        subtitle="Platform-owner module. Tenants never see other tenants or owner finances."
      >
        {errorMsg && (
          <div role="alert" style={{ color: "var(--color-danger)", marginBottom: 12 }}>
            {errorMsg}
          </div>
        )}
        {statusMsg && <div style={{ color: "var(--color-success)", marginBottom: 12 }}>{statusMsg}</div>}

        {oneTimeCreds && (
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: "var(--color-warning-bg)",
              border: "1px solid var(--color-signal)",
              marginBottom: 16,
            }}
          >
            <strong>One-Time Tenant Credentials (Shown Once):</strong>
            <div className="mono" style={{ marginTop: 6 }}>
              Account ID: {oneTimeCreds.accountId}
            </div>
            <div className="mono">Temporary Password: {oneTimeCreds.temporaryPassword}</div>
          </div>
        )}

        <form
          onSubmit={handleCreatePlan}
          className="ds-equal-grid"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", marginBottom: 24 }}
        >
          <Input
            placeholder="Plan name"
            value={planForm.name}
            onChange={(e) => setPlanForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <Select
            value={planForm.period}
            onChange={(val) => setPlanForm((p) => ({ ...p, period: val }))}
            options={[
              { value: "MONTHLY", label: "Monthly" },
              { value: "QUARTERLY", label: "Quarterly" },
              { value: "YEARLY", label: "Yearly" },
            ]}
          />
          <Input
            type="number"
            placeholder="Price (INR)"
            value={planForm.priceRupees}
            onChange={(e) => setPlanForm((p) => ({ ...p, priceRupees: e.target.value }))}
            required
          />
          <Input
            type="number"
            placeholder="User limit"
            value={planForm.userLimit}
            onChange={(e) => setPlanForm((p) => ({ ...p, userLimit: e.target.value }))}
            required
          />
          <Input
            type="number"
            placeholder="Camera limit"
            value={planForm.cameraLimit}
            onChange={(e) => setPlanForm((p) => ({ ...p, cameraLimit: e.target.value }))}
            required
          />
          <Button type="submit">Add Rental Plan</Button>
        </form>

        <form
          onSubmit={handleCreateTenant}
          className="ds-equal-grid"
          style={{ gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", marginBottom: 24 }}
        >
          <Input
            placeholder="Person name"
            value={tenantForm.personName}
            onChange={(e) => setTenantForm((p) => ({ ...p, personName: e.target.value }))}
            required
          />
          <Input
            placeholder="Organisation"
            value={tenantForm.organisation}
            onChange={(e) => setTenantForm((p) => ({ ...p, organisation: e.target.value }))}
            required
          />
          <Input
            placeholder="Business type"
            value={tenantForm.businessType}
            onChange={(e) => setTenantForm((p) => ({ ...p, businessType: e.target.value }))}
            required
          />
          <Input
            placeholder="GSTIN (optional)"
            value={tenantForm.gstin}
            onChange={(e) => setTenantForm((p) => ({ ...p, gstin: e.target.value }))}
          />
          <Input
            placeholder="Billing address"
            value={tenantForm.billingAddress}
            onChange={(e) => setTenantForm((p) => ({ ...p, billingAddress: e.target.value }))}
            required
          />
          <Input
            placeholder="Billing state"
            value={tenantForm.billingState}
            onChange={(e) => setTenantForm((p) => ({ ...p, billingState: e.target.value }))}
            required
          />
          <Input
            type="tel"
            inputMode="numeric"
            placeholder="Phone"
            value={tenantForm.phone}
            onChange={(e) => setTenantForm((p) => ({ ...p, phone: e.target.value }))}
            required
          />
          <Input
            type="email"
            placeholder="Email"
            value={tenantForm.email}
            onChange={(e) => setTenantForm((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <Input
            placeholder="Authorised person"
            value={tenantForm.authorisedPerson}
            onChange={(e) => setTenantForm((p) => ({ ...p, authorisedPerson: e.target.value }))}
            required
          />
          <Select
            value={tenantForm.planId}
            onChange={(val) => setTenantForm((p) => ({ ...p, planId: val }))}
            options={plans.map((pl) => ({ value: pl.id, label: `${pl.name} (${pl.period})` }))}
            placeholder="Select plan..."
          />
          <Button type="submit">Create Tenant Account</Button>
        </form>

        {loading ? (
          <p>Loading tenants...</p>
        ) : tenants.length === 0 ? (
          <p style={{ color: "var(--color-text-muted)" }}>No tenant accounts created yet.</p>
        ) : (
          <div className="tw">
            <table>
              <thead>
                <tr>
                  <th>Account ID</th>
                  <th>Organisation</th>
                  <th>State</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr key={t.id}>
                    <td className="mono">{t.accountId}</td>
                    <td>{t.organisation}</td>
                    <td>{t.accountState}</td>
                    <td style={{ display: "flex", gap: 8 }}>
                      <Button size="sm" variant="secondary" onClick={() => handleStateChange(t.id, "SUSPENDED")}>
                        Suspend
                      </Button>
                      <Button size="sm" variant="danger" onClick={() => handleStateChange(t.id, "TERMINATED")}>
                        Terminate
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
