"use client";
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import GateStepper from "../../components/vault-lens/GateStepper";
import { ThemeSwitch } from "../../components/ThemeSwitch";
import OtpBoxes from "../../components/vault-lens/OtpBoxes";
import ScanningRingFrame from "../../components/vault-lens/ScanningRingFrame";
import { PortalLayout } from "../../components/portal/PortalLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Field } from "../../components/ui/Field";
import { Badge } from "../../components/ui/Badge";
import { KpiCard } from "../../components/ui/AnalyticsCards";
import { EmptyState } from "../../components/ui/FeedbackStates";
import { useTranslation, SUPPORTED_LANGUAGES } from "../../lib/i18n";
import { setPortalTokens, clearPortalTokens } from "../../lib/api/portal-client.js";
import { Check, Circle } from "lucide-react";

const DynamicModuleLoader = () => (
  <div style={{ padding: 32, textAlign: "center", color: "var(--color-text-muted)", fontSize: 13 }}>
    Loading operational module...
  </div>
);

const ExecutiveCommandHub = dynamic(
  () => import("../../components/portal/ExecutiveCommandHub").then((m) => m.ExecutiveCommandHub || m.default),
  { loading: DynamicModuleLoader }
);
const InventoryStockManager = dynamic(
  () => import("../../components/portal/InventoryStockManager").then((m) => m.InventoryStockManager || m.default),
  { loading: DynamicModuleLoader }
);
const DeploymentsManager = dynamic(
  () => import("../../components/portal/DeploymentsManager").then((m) => m.DeploymentsManager || m.default),
  { loading: DynamicModuleLoader }
);
const LaptopConfigSheet = dynamic(
  () => import("../../components/portal/LaptopConfigSheet").then((m) => m.LaptopConfigSheet || m.default),
  { loading: DynamicModuleLoader }
);
const LossFaultDashboard = dynamic(
  () => import("../../components/portal/LossFaultDashboard").then((m) => m.LossFaultDashboard || m.default),
  { loading: DynamicModuleLoader }
);
const StaffRosterManager = dynamic(() => import("../../components/portal/StaffRosterManager"), {
  loading: DynamicModuleLoader,
});
const AttendanceShiftTracker = dynamic(() => import("../../components/portal/AttendanceShiftTracker"), {
  loading: DynamicModuleLoader,
});
const ExpenseManagementHub = dynamic(() => import("../../components/portal/ExpenseManagementHub"), {
  loading: DynamicModuleLoader,
});
const FirstLoginGate = dynamic(() => import("../../components/portal/FirstLoginGate"), {
  loading: DynamicModuleLoader,
});
const InquiryPipelineManager = dynamic(() => import("../../components/portal/InquiryPipelineManager"), {
  loading: DynamicModuleLoader,
});
const CustomerBookingsManager = dynamic(() => import("../../components/portal/CustomerBookingsManager"), {
  loading: DynamicModuleLoader,
});
const CameraCatalogManager = dynamic(() => import("../../components/portal/CameraCatalogManager"), {
  loading: DynamicModuleLoader,
});
const RateMatrixManager = dynamic(() => import("../../components/portal/RateMatrixManager"), {
  loading: DynamicModuleLoader,
});
const BillingGstManager = dynamic(() => import("../../components/portal/BillingGstManager"), {
  loading: DynamicModuleLoader,
});
const AuditAlertCenter = dynamic(() => import("../../components/portal/AuditAlertCenter"), {
  loading: DynamicModuleLoader,
});
const TenantsManager = dynamic(() => import("../../components/portal/TenantsManager"), {
  loading: DynamicModuleLoader,
});
const DelegatesManager = dynamic(() => import("../../components/portal/DelegatesManager"), {
  loading: DynamicModuleLoader,
});
const AuthorityDashboard = dynamic(() => import("../../components/portal/AuthorityDashboard"), {
  loading: DynamicModuleLoader,
});
const LiveStreamQuadViewer = dynamic(() => import("../../components/portal/LiveStreamQuadViewer"), {
  loading: DynamicModuleLoader,
});
const ProfilePasswordView = dynamic(() => import("../../components/portal/ProfilePasswordView"), {
  loading: DynamicModuleLoader,
});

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
  const [authMode, setAuthMode] = useState("password"); // 'password' | 'pin' | 'otp'
  const [password, setPassword] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [challengeId, setChallengeId] = useState("");
  const [loginFocus, setLoginFocus] = useState("identifier"); // 'identifier' | 'password' | 'otp'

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

  // Check existing session metadata on load (JWT remains exclusively in HttpOnly ds_session cookie)
  useEffect(() => {
    try {
      window.localStorage.removeItem("ds_vault_session");
      const saved = window.sessionStorage.getItem("ds_portal_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.user) {
          setSession({ user: parsed.user });
        }
      }
    } catch {}

    const onSessionExpired = () => {
      try {
        window.sessionStorage.removeItem("ds_portal_user");
      } catch {}
      setSession(null);
      setStep(1);
      setAuthError("Your session expired. Please sign in again.");
    };
    window.addEventListener("ds:session-expired", onSessionExpired);
    return () => window.removeEventListener("ds:session-expired", onSessionExpired);
  }, []);

  // OTP Cooldown Timer
  useEffect(() => {
    if (otpCooldown <= 0) return;
    const interval = setInterval(() => {
      setOtpCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpCooldown]);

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
      if (!res.ok) throw new Error(data.error || "Failed to request code.");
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
      } else if (authMode === "pin") {
        payload.pin = pinCode;
        payload.mode = "pin";
      } else if (challengeId) {
        // Owner 2-Step OTP challenge completes via /api/v1/auth/login with tempToken + otp
        endpoint = "/api/v1/auth/login";
        payload.tempToken = challengeId;
        payload.otp = otpCode;
      } else {
        endpoint = "/api/v1/auth/otp/verify";
        payload.code = otpCode;
      }

      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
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
        setAuthSuccess(data.message || "Two-step verification code sent to owner email.");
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
      setPortalTokens(data.tokens);
      window.sessionStorage.setItem("ds_portal_user", JSON.stringify({ user: data.user }));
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
        credentials: "include",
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
      setPortalTokens(data.tokens);
      window.sessionStorage.setItem("ds_portal_user", JSON.stringify({ user: data.user }));
      setChangeToken(null);
    } catch (err) {
      setChangeError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/v1/auth/logout", {
        method: "POST",
        headers: session?.accessToken ? { Authorization: `Bearer ${session.accessToken}` } : {},
      });
    } catch {}
    clearPortalTokens();
    setSession(null);
    setStep(1);
    setPassword("");
    setOtpCode("");
    window.localStorage.removeItem("ds_vault_session");
    window.sessionStorage.removeItem("ds_portal_user");
  };

  const handleGateCompleted = (activationData) => {
    if (session) {
      const updated = {
        ...session,
        user: { ...session.user, accountState: "ACTIVE" },
        accessToken: activationData.accessToken || session.accessToken,
      };
      setSession(updated);
      window.sessionStorage.setItem("ds_portal_user", JSON.stringify({ user: updated.user }));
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
                {newPassword.length >= 12 ? (
                  <Check
                    size={14}
                    strokeWidth={2.8}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                ) : (
                  <Circle
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                )}{" "}
                At least 12 characters long
              </span>
              <span
                style={{
                  color: /[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? "var(--color-success)" : "inherit",
                }}
              >
                {/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword) ? (
                  <Check
                    size={14}
                    strokeWidth={2.8}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                ) : (
                  <Circle
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                )}{" "}
                Upper and lowercase letters
              </span>
              <span
                style={{
                  color:
                    /[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword) ? "var(--color-success)" : "inherit",
                }}
              >
                {/[0-9]/.test(newPassword) && /[^A-Za-z0-9]/.test(newPassword) ? (
                  <Check
                    size={14}
                    strokeWidth={2.8}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                ) : (
                  <Circle
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    style={{ verticalAlign: "-2px", marginRight: 5 }}
                  />
                )}{" "}
                Numbers and symbols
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

  // VIEW 1: NOT AUTHENTICATED -> STEP 1 & STEP 2 LOGIN (06 §5.3 + Figma 02 · Operations portal)
  if (!session) {
    return (
      <div
        className="ds-login-shell"
        style={{
          minHeight: "100vh",
          background: "var(--color-bg)",
          color: "var(--color-text)",
          fontFamily: "var(--font-sans)",
          display: "flex",
          flexDirection: "column",
          padding: "24px clamp(12px, 4vw, 64px) 48px",
        }}
      >
        {/* Authentication Header */}
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            paddingBottom: 32,
          }}
        >
          <div className="ds-login-brand">
            <span className="ds-login-brand-mark" aria-hidden="true">
              <Image src="/logo.png" alt="" width={22} height={30} />
            </span>
            <span>
              <span style={{ display: "block", fontSize: 15, fontWeight: 700, letterSpacing: "0.08em" }}>
                DREAM SOLUTIONS
              </span>
              <span
                style={{
                  display: "block",
                  fontSize: 10,
                  color: "var(--color-text-muted)",
                  letterSpacing: "0.12em",
                  fontWeight: 600,
                  marginTop: 2,
                }}
              >
                PRIVATE OPERATIONS PORTAL
              </span>
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <label className="ds-lang-field">
              <span className="sr-only">Language</span>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language">
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </label>

            <ThemeSwitch variant="segmented" />
          </div>
        </header>

        {/* Secure Workspace Split Grid */}
        <div
          style={{
            flex: 1,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 310px), 1fr))",
            gap: "clamp(24px, 5vw, 72px)",
            alignItems: "center",
            maxWidth: 1240,
            width: "100%",
            margin: "0 auto",
          }}
        >
          {/* Left Security Context */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <p className="ds-eyebrow" style={{ margin: 0 }}>
              OPERATIONS / IN FOCUS
            </p>
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(34px, 4.4vw, 56px)",
                lineHeight: 1.05,
                letterSpacing: "-0.03em",
                fontWeight: 700,
              }}
            >
              One workspace.
              <br />A clearer picture.
            </h1>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.6, color: "var(--color-text-muted)", maxWidth: 480 }}>
              Deployments, people and assets. Connected by role-based operational controls.
            </p>
            <div className="ds-figma-card" style={{ padding: 24, maxWidth: 500 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ color: "var(--color-primary)" }} aria-hidden="true">
                  ◉
                </span>
                <span className="ds-eyebrow" style={{ margin: 0 }}>
                  SECURE ACCESS
                </span>
              </div>
              <div
                style={{
                  borderRadius: 12,
                  background: "var(--color-bg)",
                  border: "1px solid var(--color-border-subtle)",
                  marginBottom: 14,
                  overflow: "hidden",
                  position: "relative",
                  height: 180,
                }}
              >
                <img
                  src="/assets/showcase/ptz-dome-studio.jpg"
                  alt="Surveillance Operations Dome"
                  width={1280}
                  height={720}
                  style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9, display: "block" }}
                />
              </div>
              <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 8 }}>Identity → Verification → Workspace</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: "var(--color-text-muted)" }}>
                Credentials, device binding, and permissions follow verified session roles.
              </p>
            </div>
          </div>

          {/* Right Authentication Card with Scanning Ring */}
          {(() => {
            const turnedAway = step === 2 && authMode === "password" && loginFocus === "password" && !showPassword;
            return (
              <ScanningRingFrame active={!turnedAway} turnedAway={turnedAway} focusedField={loginFocus}>
                <Card
                  className="ds-glass-panel ds-figma-card"
                  style={{
                    maxWidth: 480,
                    width: "100%",
                    boxShadow: "var(--shadow-2)",
                    padding: "28px 28px",
                  }}
                >
                  {/* Focus State Status Banner (zero fake camera drawing) */}
                  <div
                    aria-live="polite"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      padding: "10px 14px",
                      borderRadius: 12,
                      background: "var(--color-bg)",
                      border: "1px solid var(--color-border-subtle)",
                      marginBottom: 18,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "var(--color-surface)",
                        border: `2px solid ${turnedAway ? "var(--color-border)" : "var(--color-signal)"}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        transition: "border-color 240ms var(--ease-standard)",
                      }}
                    >
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          background: turnedAway ? "var(--color-border-strong)" : "var(--color-primary)",
                          opacity: turnedAway ? 0.35 : 1,
                          transition: "opacity 200ms var(--ease-standard)",
                        }}
                      />
                    </div>
                    <div style={{ fontSize: 13 }}>
                      <div style={{ fontWeight: 700, color: "var(--color-text)" }}>
                        {turnedAway
                          ? "Privacy shield active"
                          : step === 2 && authMode === "otp"
                            ? "Focus ring ready for 6-digit code"
                            : "Viewfinder security active"}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                        {turnedAway ? "Password input is masked." : "Encrypted portal authentication"}
                      </div>
                    </div>
                  </div>
                  {step === 1 ? (
                    /* STEP 1: IDENTIFIER */
                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 14,
                        }}
                      >
                        <span className="ds-eyebrow" style={{ margin: 0 }}>
                          SECURE SIGN IN
                        </span>
                        <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>Step 1 of 2</span>
                      </div>
                      <h2 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>
                        {t("auth.loginTitle") || "Welcome back."}
                      </h2>
                      <p style={{ margin: "0 0 20px", fontSize: 14, color: "var(--color-text-muted)" }}>
                        Enter your identifier to access the operations portal.
                      </p>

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

                      <form
                        onSubmit={handleContinueIdentifier}
                        style={{ display: "flex", flexDirection: "column", gap: 14 }}
                      >
                        <Field label={t("auth.userIdLabel") || "Email Address or Mobile Number"} required>
                          <Input
                            type="text"
                            required
                            placeholder="e.g. dreamsolution97@gmail.com"
                            value={identifier}
                            onFocus={() => setLoginFocus("identifier")}
                            onChange={(e) => setIdentifier(e.target.value)}
                          />
                        </Field>

                        <Button type="submit" variant="primary" size="default" fullWidth style={{ marginTop: 8 }}>
                          Continue →
                        </Button>
                      </form>
                    </div>
                  ) : (
                    /* STEP 2: CHOOSE PASSWORD OR EMAIL OTP (06 §5.3) */
                    <div>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: 16,
                        }}
                      >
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

                      {/* Sign-in Tabs: Password vs PIN vs Email code */}
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginBottom: 16 }}>
                        <Button
                          variant={authMode === "password" ? "primary" : "secondary"}
                          size="sm"
                          fullWidth
                          onClick={() => setAuthMode("password")}
                        >
                          Password
                        </Button>
                        <Button
                          variant={authMode === "pin" ? "primary" : "secondary"}
                          size="sm"
                          fullWidth
                          onClick={() => setAuthMode("pin")}
                        >
                          PIN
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
                          Email OTP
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
                                  onFocus={() => setLoginFocus("password")}
                                  onBlur={() => setLoginFocus("idle")}
                                  onChange={(e) => setPassword(e.target.value)}
                                  onKeyDown={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
                                  placeholder="Enter your password"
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
                              <div
                                role="status"
                                style={{ fontSize: 12, fontWeight: 600, color: "var(--color-warning)", marginTop: 6 }}
                              >
                                Caps Lock is active
                              </div>
                            )}
                          </div>
                        ) : authMode === "pin" ? (
                          /* PIN Tab (Owner, Admin, Staff) */
                          <div>
                            <Field label={t("auth.pinLabel") || "Security PIN (4-8 digits)"} required>
                              <div style={{ position: "relative" }}>
                                <Input
                                  type={showPassword ? "text" : "password"}
                                  inputMode="numeric"
                                  autoComplete="off"
                                  pattern="[0-9]{4,8}"
                                  maxLength={8}
                                  required
                                  value={pinCode}
                                  onFocus={() => setLoginFocus("password")}
                                  onBlur={() => setLoginFocus("idle")}
                                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
                                  placeholder="Enter your PIN"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  aria-label={showPassword ? "Hide PIN" : "Show PIN"}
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
                          </div>
                        ) : (
                          /* Email OTP Tab */
                          <div onFocus={() => setLoginFocus("otp")}>
                            <Field label={t("auth.otpTitle") || "6-Digit Verification Code"} required>
                              <OtpBoxes
                                length={6}
                                value={otpCode}
                                onChange={setOtpCode}
                                hasError={Boolean(authError)}
                              />
                            </Field>

                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: 8,
                              }}
                            >
                              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                {otpCooldown > 0 && (
                                  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                                    <circle
                                      cx="12"
                                      cy="12"
                                      r="9"
                                      fill="none"
                                      stroke="var(--color-border-subtle)"
                                      strokeWidth="2.5"
                                    />
                                    <circle
                                      cx="12"
                                      cy="12"
                                      r="9"
                                      fill="none"
                                      stroke="var(--color-signal)"
                                      strokeWidth="2.5"
                                      strokeDasharray="56.5"
                                      strokeDashoffset={56.5 * (1 - Math.min(1, otpCooldown / 60))}
                                      transform="rotate(-90 12 12)"
                                    />
                                  </svg>
                                )}
                                <span style={{ fontSize: 12, color: "var(--color-text-muted)" }}>
                                  {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : "Didn't receive code?"}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={handleRequestOtp}
                                disabled={otpCooldown > 0 || loading}
                                style={{
                                  minHeight: 44,
                                  background: "none",
                                  border: "none",
                                  color: otpCooldown > 0 ? "var(--color-text-disabled)" : "var(--color-primary)",
                                  fontSize: 13,
                                  cursor: otpCooldown > 0 ? "not-allowed" : "pointer",
                                  fontWeight: 600,
                                  padding: "0 6px",
                                }}
                              >
                                {t("auth.otpResend") || "Resend code"}
                              </button>
                            </div>
                          </div>
                        )}

                        <Button
                          type="submit"
                          variant="primary"
                          size="default"
                          loading={loading}
                          fullWidth
                          style={{ marginTop: 8 }}
                        >
                          Sign In →
                        </Button>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: 12,
                            color: "var(--color-text-muted)",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => setAuthMode("otp")}
                            style={{
                              background: "none",
                              border: "none",
                              color: "var(--color-primary)",
                              cursor: "pointer",
                              padding: 0,
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            {t("auth.forgotPin") || "Forgot PIN / Recovery"}
                          </button>
                          <span>15m lockout &amp; 24h recovery enforced</span>
                        </div>
                      </form>
                    </div>
                  )}

                  <div style={{ marginTop: 18, textAlign: "center", fontSize: 12, color: "var(--color-text-muted)" }}>
                    Encrypted session custody under official administration of M/S Dream Solutions.
                  </div>
                </Card>
              </ScanningRingFrame>
            );
          })()}
        </div>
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
        <GateStepper user={session.user} token={session.accessToken} onGateCompleted={handleGateCompleted} />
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
      {activeSection === "hub" && <ExecutiveCommandHub user={session.user} onNavigate={setActiveSection} />}

      {activeSection === "stock" && <InventoryStockManager user={session.user} />}

      {(activeSection === "deployments" || activeSection === "manifest") && <DeploymentsManager user={session.user} />}

      {activeSection === "config" && <LaptopConfigSheet />}

      {activeSection === "loss" && <LossFaultDashboard user={session.user} />}

      {activeSection === "roster" && <StaffRosterManager />}

      {activeSection === "attendance" && <AttendanceShiftTracker />}

      {activeSection === "expenses" && (
        <ExpenseManagementHub activeRole={session.user?.role} currentEmployeeId={session.user?.id} />
      )}

      {activeSection === "gate" && <FirstLoginGate initialUser={session.user} onGateComplete={handleGateCompleted} />}

      {activeSection === "inquiries" && <InquiryPipelineManager onConvertLead={() => setActiveSection("bookings")} />}

      {activeSection === "bookings" && (
        <CustomerBookingsManager onNavigateToInvoice={() => setActiveSection("billing")} />
      )}

      {activeSection === "cameras" && <CameraCatalogManager />}

      {activeSection === "rates" && <RateMatrixManager />}

      {activeSection === "billing" && <BillingGstManager />}

      {activeSection === "audit" && <AuditAlertCenter />}

      {activeSection === "tenants" && <TenantsManager />}

      {activeSection === "delegates" && <DelegatesManager />}

      {activeSection === "authority" && <AuthorityDashboard user={session.user} />}

      {activeSection === "feeds" && <LiveStreamQuadViewer user={session.user} />}

      {activeSection === "profile" && <ProfilePasswordView user={session.user} />}

      {![
        "hub",
        "stock",
        "deployments",
        "manifest",
        "config",
        "loss",
        "roster",
        "attendance",
        "expenses",
        "gate",
        "inquiries",
        "bookings",
        "cameras",
        "rates",
        "billing",
        "audit",
        "tenants",
        "delegates",
        "authority",
        "feeds",
        "profile",
      ].includes(activeSection) && (
        <Card title={activeSection.toUpperCase()} subtitle="Module ready for live operations">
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
