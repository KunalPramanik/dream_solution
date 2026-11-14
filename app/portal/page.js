"use client";
import React, { useState, useEffect } from "react";
import GateStepper from "../../components/vault-lens/GateStepper";
import { PortalLayout } from "../../components/portal/PortalLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Field } from "../../components/ui/Field";
import { Badge } from "../../components/ui/Badge";
import { KpiCard } from "../../components/ui/AnalyticsCards";
import { EmptyState } from "../../components/ui/FeedbackStates";
import { useTranslation, SUPPORTED_LANGUAGES } from "../../lib/i18n";
import { ExecutiveCommandHub } from "../../components/portal/ExecutiveCommandHub";
import { InventoryStockManager } from "../../components/portal/InventoryStockManager";
import { DeploymentsManager } from "../../components/portal/DeploymentsManager";
import { LaptopConfigSheet } from "../../components/portal/LaptopConfigSheet";
import { LossFaultDashboard } from "../../components/portal/LossFaultDashboard";
import StaffRosterManager from "../../components/portal/StaffRosterManager";
import AttendanceShiftTracker from "../../components/portal/AttendanceShiftTracker";
import ExpenseManagementHub from "../../components/portal/ExpenseManagementHub";
import FirstLoginGate from "../../components/portal/FirstLoginGate";
import InquiryPipelineManager from "../../components/portal/InquiryPipelineManager";
import CustomerBookingsManager from "../../components/portal/CustomerBookingsManager";
import RateMatrixManager from "../../components/portal/RateMatrixManager";
import BillingGstManager from "../../components/portal/BillingGstManager";
import AuditAlertCenter from "../../components/portal/AuditAlertCenter";
import AuthorityDashboard from "../../components/portal/AuthorityDashboard";
import LiveStreamQuadViewer from "../../components/portal/LiveStreamQuadViewer";

export default function PortalPage() {
  const { t, language, setLanguage } = useTranslation();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [activeSection, setActiveSection] = useState("hub");

  // Login form state
  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [authMode, setAuthMode] = useState("pin"); // 'pin' | 'otp'
  const [otpCode, setOtpCode] = useState("");
  const [theme, setTheme] = useState("system");

  // Check existing session on load
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ds_vault_session");
      if (saved) {
        const parsed = JSON.parse(saved);
        setSession(parsed);
      }
      const savedTheme =
        window.localStorage.getItem("theme") ||
        window.localStorage.getItem("ds_theme") ||
        "system";
      setTheme(savedTheme);
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      window.localStorage.setItem("theme", next);
      window.localStorage.setItem("ds_theme", next);
      document.documentElement.dataset.theme = next;
      document.documentElement.style.colorScheme = next;
    } catch {}
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          pin: authMode === "pin" ? pin : undefined,
          otp: authMode === "otp" ? otpCode : undefined,
          mode: authMode,
          deviceId: "WebBrowser_PWA",
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");

      if (data.requiresOtp) {
        setAuthMode("otp");
        setAuthError("Email OTP sent. Please enter the 6-digit verification code.");
        setLoading(false);
        return;
      }

      const sessionData = {
        user: data.user,
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
      };

      setSession(sessionData);
      window.localStorage.setItem("ds_vault_session", JSON.stringify(sessionData));
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setSession(null);
    window.localStorage.removeItem("ds_vault_session");
  };

  const handleGateCompleted = (activationData) => {
    if (session) {
      const updated = {
        ...session,
        user: { ...session.user, accountState: "ACTIVE" },
        accessToken: activationData.accessToken || session.accessToken,
      };
      setSession(updated);
      window.localStorage.setItem("ds_vault_session", JSON.stringify(updated));
    }
  };

  const isGateRequired = session?.user?.accountState && session.user.accountState !== "ACTIVE";

  // VIEW 1: NOT AUTHENTICATED -> HIGH-VISIBILITY UNIFIED LOGIN CARD
  if (!session) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--color-bg)",
          color: "var(--color-text)",
          fontFamily: "var(--font-sans)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 16px",
        }}
      >
        {/* Header Controls */}
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Language"
            style={{
              background: "var(--color-surface)",
              color: "var(--color-text)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "4px 8px",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            style={{
              background: "var(--color-surface)",
              color: "var(--color-text)",
              border: "1px solid var(--color-border)",
              borderRadius: "var(--radius-sm)",
              padding: "4px 8px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>
        </div>

        {/* Brand Header */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 28 }}>🛡️</span>
            <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0.06em", color: "var(--color-text)" }}>
              DREAM SOLUTIONS
            </span>
          </div>
          <div style={{ fontSize: 12, color: "var(--color-text-muted)", marginTop: 4, fontWeight: 600 }}>
            OPERATIONAL COMMAND PORTAL
          </div>
        </div>

        {/* Login Card */}
        <Card
          style={{
            maxWidth: 420,
            width: "100%",
            boxShadow: "var(--shadow-3)",
            padding: "28px 24px",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <Badge status="info" label="SECURE TERMINAL" />
            <div style={{ display: "flex", gap: 4 }}>
              <Button
                variant={authMode === "pin" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setAuthMode("pin")}
              >
                PIN
              </Button>
              <Button
                variant={authMode === "otp" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setAuthMode("otp")}
              >
                OTP
              </Button>
            </div>
          </div>

          {authError && (
            <div
              style={{
                background: "var(--color-danger-bg)",
                border: "1px solid var(--color-danger)",
                color: "var(--color-danger)",
                padding: "10px 12px",
                borderRadius: "var(--radius-md)",
                fontSize: 13,
                marginBottom: 16,
                fontWeight: 500,
              }}
              role="alert"
            >
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field label="Mobile Number or Email" required>
              <Input
                type="text"
                required
                placeholder="e.g. 9832000000 or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </Field>

            {authMode === "pin" && (
              <Field label="Security PIN (4-6 digits)" required>
                <Input
                  type="password"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  style={{
                    textAlign: "center",
                    letterSpacing: "0.3em",
                    fontSize: 18,
                    fontFamily: "var(--font-mono)",
                  }}
                />
              </Field>
            )}

            {authMode === "otp" && (
              <Field label="6-Digit Verification OTP" required>
                <Input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  style={{
                    textAlign: "center",
                    letterSpacing: "0.3em",
                    fontSize: 18,
                    fontFamily: "var(--font-mono)",
                  }}
                />
              </Field>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={loading}
              fullWidth
              style={{ marginTop: 8 }}
            >
              Authenticate & Sign In →
            </Button>
          </form>

          <div style={{ marginTop: 18, textAlign: "center", fontSize: 12, color: "var(--color-text-muted)" }}>
            Temporary PIN holders must complete first-login security gate.
          </div>
        </Card>
      </div>
    );
  }

  // VIEW 2: AUTHENTICATED BUT ONBOARDING GATE INCOMPLETE
  if (isGateRequired) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "var(--color-bg)",
          color: "var(--color-text)",
          padding: "24px 16px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <GateStepper
          user={session.user}
          token={session.accessToken}
          onGateCompleted={handleGateCompleted}
        />
      </div>
    );
  }

  // VIEW 3: FULL OPERATIONAL PORTAL SHELL & ACTIVE CONSOLE
  return (
    <PortalLayout
      user={session.user}
      onLogout={handleLogout}
      activeSection={activeSection}
      onSelectSection={setActiveSection}
    >
      {/* Dynamic Module Content View */}
      {activeSection === "hub" && (
        <ExecutiveCommandHub user={session.user} onNavigate={setActiveSection} />
      )}

      {activeSection === "stock" && (
        <InventoryStockManager user={session.user} />
      )}

      {(activeSection === "deployments" || activeSection === "manifest") && (
        <DeploymentsManager user={session.user} />
      )}

      {activeSection === "config" && (
        <LaptopConfigSheet />
      )}

      {activeSection === "loss" && (
        <LossFaultDashboard user={session.user} />
      )}

      {activeSection === "roster" && (
        <StaffRosterManager />
      )}

      {activeSection === "attendance" && (
        <AttendanceShiftTracker />
      )}

      {activeSection === "expenses" && (
        <ExpenseManagementHub activeRole={session.user?.role} currentEmployeeId={session.user?.id} />
      )}

      {activeSection === "gate" && (
        <FirstLoginGate initialUser={session.user} onGateComplete={handleGateCompleted} />
      )}

      {activeSection === "inquiries" && (
        <InquiryPipelineManager onConvertLead={() => setActiveSection("bookings")} />
      )}

      {activeSection === "bookings" && (
        <CustomerBookingsManager onNavigateToInvoice={() => setActiveSection("billing")} />
      )}

      {activeSection === "rates" && (
        <RateMatrixManager />
      )}

      {activeSection === "billing" && (
        <BillingGstManager />
      )}

      {activeSection === "audit" && (
        <AuditAlertCenter />
      )}

      {activeSection === "authority" && (
        <AuthorityDashboard user={session.user} />
      )}

      {activeSection === "feeds" && (
        <LiveStreamQuadViewer user={session.user} />
      )}

      {!["hub", "stock", "deployments", "manifest", "config", "loss", "roster", "attendance", "expenses", "gate", "inquiries", "bookings", "rates", "billing", "audit", "authority", "feeds"].includes(activeSection) && (
        <Card
          title={activeSection.toUpperCase()}
          subtitle="Module ready for live operations"
        >
          <EmptyState
            title={`No ${activeSection} items pending action`}
            description="Use the command palette (Ctrl+K) or hotkey ribbons to execute operations."
            actionLabel="Refresh View"
            onAction={() => {}}
          />
        </Card>
      )}
    </PortalLayout>
  );
}
