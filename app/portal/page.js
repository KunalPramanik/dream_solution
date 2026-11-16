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
  const [authSuccess, setAuthSuccess] = useState("");
  const [activeSection, setActiveSection] = useState("hub");

  // Multi-step Login State (06 §5.3)
  const [step, setStep] = useState(1); // 1: Identifier, 2: Secret
  const [identifier, setIdentifier] = useState("");
  const [authMode, setAuthMode] = useState("password"); // 'password' | 'otp'
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [challengeId, setChallengeId] = useState("");
  const [theme, setTheme] = useState("system");

  // Forced Password Change State (06 §5.6)
  const [changeToken, setChangeToken] = useState(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changeError, setChangeError] = useState("");

  // Forgot Password Modal State
  const [showForgot, setShowForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotCode, setForgotCode] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");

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

  // OTP Cooldown Timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const interval = setInterval(() => {
      setOtpCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpCooldown]);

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

  // Step 1: Identifier Submission
  const handleContinueIdentifier = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setAuthError("Email or mobile number is required.");
      return;
    }
    setAuthError("");
    setStep(2);
  };

  // Step 2: Request OTP Code
  const handleRequestOtp = async () => {
    if (otpCooldown > 0) return;
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/v1/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      setOtpSent(true);
      setOtpCooldown(data.cooldownSeconds || 60);
      setAuthSuccess("One-time security code dispatched to your registered address.");
    } catch (err) {
      setAuthError("Failed to request code. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Authenticate (Password or OTP)
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setLoading(true);

    try {
      let endpoint = "/api/v1/auth/login";
      let payload = {
        identifier,
        deviceId: "portal_web_client",
      };

      if (authMode === "password") {
        payload.password = password;
        payload.mode = "password";
      } else {
        endpoint = "/api/v1/auth/otp/verify";
        payload.code = otpCode;
        if (challengeId) payload.challengeId = challengeId;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed.");

      // Check if 2-Step OTP is required for Owner (06 §5.5)
      if (data.status === "OTP_REQUIRED" || data.requiresOtp) {
        setAuthMode("otp");
        if (data.challengeId || data.tempToken) {
          setChallengeId(data.challengeId || data.tempToken);
        }
        setAuthError("");
        setAuthSuccess(data.message || "Two-step verification code sent to owner email (check server console).");
        setLoading(false);
        return;
      }

      // Check if Forced Password Change is required (06 §5.6)
      if (data.status === "PASSWORD_CHANGE_REQUIRED" && data.changeToken) {
        setChangeToken(data.changeToken);
        setLoading(false);
        return;
      }

      // Full Session Success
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

  // Handle Forced Password Change Submission
  const handleForceChangePassword = async (e) => {
    e.preventDefault();
    setChangeError("");

    if (newPassword !== confirmPassword) {
      setChangeError("New passwords do not match.");
      return;
    }

    if (newPassword.length < 12) {
      setChangeError("Password must be at least 12 characters long.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          changeToken,
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password.");

      const sessionData = {
        user: data.user,
        accessToken: data.tokens.accessToken,
        refreshToken: data.tokens.refreshToken,
      };

      setSession(sessionData);
      window.localStorage.setItem("ds_vault_session", JSON.stringify(sessionData));
      setChangeToken(null);
    } catch (err) {
      setChangeError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (session?.accessToken) {
        await fetch("/api/v1/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${session.accessToken}` },
        });
      }
    } catch {}
    setSession(null);
    setStep(1);
    setPassword("");
    setOtpCode("");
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

  // Evaluate live password strength for forced change screen
  const getPasswordStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 12) score++;
    if (pwd.length >= 16) score++;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++;
    return score; // 0 to 4
  };

  const strengthScore = getPasswordStrength(newPassword);

  // VIEW 0: FORCED PASSWORD CHANGE SCREEN (06 §5.6)
  if (changeToken) {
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
        <Card
          style={{
            maxWidth: 460,
            width: "100%",
            boxShadow: "var(--shadow-3)",
            padding: "32px 28px",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <Badge status="warning" label="SECURITY REQUIREMENT" />
            <h2 style={{ fontSize: 20, fontWeight: 700, marginTop: 12, marginBottom: 4 }}>
              Set Your Permanent Password
            </h2>
            <p style={{ fontSize: 13, color: "var(--color-text-muted)", margin: 0 }}>
              Your temporary bootstrap password must be replaced with a private master password before proceeding.
            </p>
          </div>

          {changeError && (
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
              {changeError}
            </div>
          )}

          <form onSubmit={handleForceChangePassword} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Field label="Current Temporary Password" required>
              <Input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter the bootstrap password"
              />
            </Field>

            <Field label="New Master Password (Min 12 chars)" required>
              <Input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 12 characters"
              />
            </Field>

            {/* Live Strength Meter */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 4 }}>
                <span style={{ color: "var(--color-text-muted)" }}>Password Strength</span>
                <span style={{ fontWeight: 700 }}>
                  {strengthScore <= 1 ? "Weak" : strengthScore === 2 ? "Fair" : strengthScore === 3 ? "Good" : "Strong"}
                </span>
              </div>
              <div style={{ display: "flex", gap: 4, height: 4 }}>
                {[1, 2, 3, 4].map((s) => (
                  <div
                    key={s}
                    style={{
                      flex: 1,
                      borderRadius: 2,
                      background:
                        s <= strengthScore
                          ? strengthScore <= 1
                            ? "var(--color-danger)"
                            : strengthScore <= 2
                            ? "var(--color-warning)"
                            : "var(--color-success)"
                          : "var(--color-surface-2)",
                      transition: "background 0.2s ease",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Checklist */}
            <div
              style={{
                fontSize: 12,
                color: "var(--color-text-muted)",
                background: "var(--color-surface-2)",
                padding: "10px 12px",
                borderRadius: "var(--radius-md)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span style={{ color: newPassword.length >= 12 ? "var(--color-success)" : "inherit" }}>
                {newPassword.length >= 12 ? "✓" : "○"} At least 12 characters long
              </span>
              <span style={{ color: /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? "var(--color-success)" : "inherit" }}>
                {/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? "✓" : "○"} Upper and lowercase letters
              </span>
              <span style={{ color: /[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword) ? "var(--color-success)" : "inherit" }}>
                {/[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword) ? "✓" : "○"} Numbers and symbols
              </span>
            </div>

            <Field label="Confirm New Password" required>
              <Input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
              />
            </Field>

            <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth>
              Save Password &amp; Open Portal →
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // VIEW 1: NOT AUTHENTICATED -> STEP 1 & STEP 2 LOGIN (06 §5.3)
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
          {step === 1 ? (
            /* STEP 1: IDENTIFIER */
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <Badge status="info" label="PORTAL ACCESS" />
                <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Step 1 of 2</span>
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

              <form onSubmit={handleContinueIdentifier} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <Field label="Email Address or Mobile Number" required>
                  <Input
                    type="text"
                    required
                    placeholder="e.g. dreamsolution97@gmail.com"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    autoFocus
                  />
                </Field>

                <Button type="submit" variant="primary" size="lg" fullWidth style={{ marginTop: 8 }}>
                  Continue →
                </Button>
              </form>
            </div>
          ) : (
            /* STEP 2: CHOOSE PASSWORD OR EMAIL OTP (06 §5.3) */
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--color-primary)",
                    fontSize: 13,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  ← Change account
                </button>
                <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Step 2 of 2</span>
              </div>

              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "var(--color-text)",
                  marginBottom: 14,
                  wordBreak: "break-all",
                }}
              >
                {identifier}
              </div>

              {/* Sign-in Tabs: Password vs Email code */}
              <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
                <Button
                  variant={authMode === "password" ? "primary" : "secondary"}
                  size="sm"
                  fullWidth
                  onClick={() => setAuthMode("password")}
                >
                  Password
                </Button>
                <Button
                  variant={authMode === "otp" ? "primary" : "secondary"}
                  size="sm"
                  fullWidth
                  onClick={() => {
                    setAuthMode("otp");
                    if (!otpSent) handleRequestOtp();
                  }}
                >
                  Email code (OTP)
                </Button>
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

              {authSuccess && (
                <div
                  style={{
                    background: "var(--color-success-bg)",
                    border: "1px solid var(--color-success)",
                    color: "var(--color-success)",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-md)",
                    fontSize: 13,
                    marginBottom: 16,
                    fontWeight: 500,
                  }}
                >
                  {authSuccess}
                </div>
              )}

              <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {authMode === "password" ? (
                  /* Password Tab */
                  <div>
                    <Field label="Password" required>
                      <div style={{ position: "relative" }}>
                        <Input
                          type={showPassword ? "text" : "password"}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onKeyDown={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                          placeholder="Enter your password"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          style={{
                            position: "absolute",
                            right: 12,
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            color: "var(--color-text-muted)",
                            cursor: "pointer",
                            fontSize: 13,
                          }}
                        >
                          {showPassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </Field>

                    {capsLockOn && (
                      <div style={{ fontSize: 11, color: "var(--color-warning)", marginTop: 4 }}>
                        ⚠️ Caps Lock is active
                      </div>
                    )}
                  </div>
                ) : (
                  /* Email OTP Tab */
                  <div>
                    <Field label="6-Digit Verification Code" required>
                      <Input
                        type="text"
                        required
                        maxLength={6}
                        autoComplete="one-time-code"
                        placeholder="000000"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                        style={{
                          textAlign: "center",
                          letterSpacing: "0.3em",
                          fontSize: 20,
                          fontFamily: "var(--font-mono)",
                        }}
                        autoFocus
                      />
                    </Field>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
                      <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                        {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : "Didn't receive code?"}
                      </span>
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        disabled={otpCooldown > 0 || loading}
                        style={{
                          background: "none",
                          border: "none",
                          color: otpCooldown > 0 ? "var(--color-text-disabled)" : "var(--color-primary)",
                          fontSize: 12,
                          cursor: otpCooldown > 0 ? "not-allowed" : "pointer",
                          fontWeight: 600,
                          padding: 0,
                        }}
                      >
                        Resend code
                      </button>
                    </div>
                  </div>
                )}

                <Button type="submit" variant="primary" size="lg" loading={loading} fullWidth style={{ marginTop: 8 }}>
                  Sign In →
                </Button>
              </form>
            </div>
          )}

          <div style={{ marginTop: 18, textAlign: "center", fontSize: 12, color: "var(--color-text-muted)" }}>
            Encrypted session custody under official administration of M/S Dream Solutions.
          </div>
        </Card>
      </div>
    );
  }

  // VIEW 2: AUTHENTICATED BUT ONBOARDING GATE INCOMPLETE
  if (session?.user?.accountState && session.user.accountState !== "ACTIVE") {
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
