"use client";
import React, { useState, useEffect } from "react";
import PinRuleChecklist from "./PinRuleChecklist";
import OtpBoxes from "./OtpBoxes";
import ProfileRing from "./ProfileRing";
import CascadingGeoDropdown from "./CascadingGeoDropdown";

export default function GateStepper({ user, token, onGateCompleted }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Step 1: PIN State
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  // Step 2: Profile State
  const [profile, setProfile] = useState({
    name: user?.name || "",
    guardianName: "",
    dob: "",
    gender: "Male",
    email: user?.email || "",
    emergencyContact: "",
    address: "",
    declarationAccepted: false,
    photoUrl: "",
  });

  // Step 3: Email OTP State
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Step 4: Device Binding State
  const [deviceModel, setDeviceModel] = useState("Web Workstation PWA");
  const [biometrics, setBiometrics] = useState(false);

  // Sync initial step based on user.accountState
  useEffect(() => {
    if (user?.accountState === "TEMP_PIN") setCurrentStep(1);
    else if (user?.accountState === "PIN_CHANGED") setCurrentStep(2);
    else if (user?.accountState === "PROFILE_DRAFT") setCurrentStep(3);
    else if (user?.accountState === "EMAIL_VERIFIED") setCurrentStep(4);
  }, [user]);

  // Cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  // Compute profile completion %
  const calculateProfileProgress = () => {
    let fields = 0;
    if (profile.name) fields++;
    if (profile.guardianName) fields++;
    if (profile.dob) fields++;
    if (profile.email) fields++;
    if (profile.emergencyContact) fields++;
    if (profile.declarationAccepted) fields++;
    return Math.round((fields / 6) * 100);
  };

  // STEP 1 HANDLER: Change PIN
  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/gate/pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ newPin, confirmPin }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update PIN");

      setSuccessMsg("Confidential PIN set successfully.");
      setTimeout(() => {
        setSuccessMsg("");
        setCurrentStep(2);
      }, 800);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 2 HANDLER: Profile Draft
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/gate/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save profile");

      setSuccessMsg("Profile details saved.");
      setTimeout(() => {
        setSuccessMsg("");
        setCurrentStep(3);
        handleSendEmailOtp(); // Auto-dispatch OTP
      }, 800);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 3A: Send Email OTP
  const handleSendEmailOtp = async () => {
    setErrorMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/gate/email-otp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send OTP");

      setOtpSent(true);
      setResendCooldown(data.cooldownSec || 60);
      setSuccessMsg(`Verification code sent to ${profile.email || user?.email}`);
      setTimeout(() => setSuccessMsg(""), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 3B: Verify Email OTP
  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/gate/email-otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: otpCode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      setSuccessMsg("Email successfully verified.");
      setTimeout(() => {
        setSuccessMsg("");
        setCurrentStep(4);
      }, 800);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 4: Device Binding & Activation
  const handleDeviceBind = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/v1/auth/gate/device-bind", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          deviceId: `DEV-${Math.random().toString(36).substring(2, 9).toUpperCase()}`,
          deviceModel,
          biometricsEnabled: biometrics,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Device activation failed");

      setSuccessMsg("First-login gate complete. Welcome to Dream Solutions Ops.");
      setTimeout(() => {
        if (onGateCompleted) onGateCompleted(data);
      }, 1000);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const STEPS = [
    { num: 1, label: "Set Confidential PIN", desc: "Replace temporary PIN" },
    { num: 2, label: "Complete KYC Profile", desc: "Identity & emergency details" },
    { num: 3, label: "Verify Official Email", desc: "6-digit OTP verification" },
    { num: 4, label: "Device Binding", desc: "Register workstation/phone" },
  ];

  return (
    <div
      style={{
        maxWidth: 640,
        width: "100%",
        background: "rgba(18, 24, 35, 0.95)",
        border: "1px solid rgba(46, 230, 214, 0.35)",
        borderRadius: 16,
        padding: "24px 28px",
        boxShadow: "0 20px 60px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
        color: "var(--text-primary, #e8eef7)",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* Header Banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div>
          <span
            style={{
              fontSize: 10,
              fontFamily: "ui-monospace, monospace",
              letterSpacing: "0.12em",
              color: "var(--color-primary, #2ee6d6)",
              fontWeight: 800,
              textTransform: "uppercase",
            }}
          >
            [SECURITY ENFORCEMENT GATE]
          </span>
          <h2 style={{ margin: "4px 0 0", fontSize: 20, fontWeight: 700, color: "var(--text-primary, #e8eef7)" }}>
            Account Onboarding Verification
          </h2>
        </div>
        <ProfileRing
          percent={currentStep === 4 ? 100 : (currentStep - 1) * 33 + Math.floor(calculateProfileProgress() / 3)}
        />
      </div>

      {/* 4-Plate Stepper Bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 24 }}>
        {STEPS.map((s) => {
          const isDone = currentStep > s.num;
          const isCurrent = currentStep === s.num;
          return (
            <div
              key={s.num}
              style={{
                padding: "8px 10px",
                borderRadius: 8,
                background: isCurrent
                  ? "rgba(46, 230, 214, 0.15)"
                  : isDone
                    ? "rgba(61, 220, 132, 0.1)"
                    : "rgba(255, 255, 255, 0.03)",
                border: isCurrent
                  ? "1px solid #2ee6d6"
                  : isDone
                    ? "1px solid #3ddc84"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                transition: "all 0.25s ease",
              }}
            >
              <div
                style={{ fontSize: 10, fontWeight: 800, color: isCurrent ? "#2ee6d6" : isDone ? "#3ddc84" : "#8a98ad" }}
              >
                {isDone ? "[✓ DONE]" : `STEP 0${s.num}`}
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: "var(--text-primary, #e8eef7)", marginTop: 2 }}>
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      {/* Notifications */}
      {errorMsg && (
        <div
          style={{
            background: "rgba(255, 77, 94, 0.15)",
            border: "1px solid var(--color-danger, #ff4d5e)",
            color: "var(--color-danger, #ff4d5e)",
            padding: "10px 14px",
            borderRadius: 6,
            fontSize: 12,
            marginBottom: 16,
          }}
        >
          [ERROR] {errorMsg}
        </div>
      )}
      {successMsg && (
        <div
          style={{
            background: "rgba(61, 220, 132, 0.15)",
            border: "1px solid var(--color-success, #3ddc84)",
            color: "var(--color-success, #3ddc84)",
            padding: "10px 14px",
            borderRadius: 6,
            fontSize: 12,
            marginBottom: 16,
          }}
        >
          [SUCCESS] {successMsg}
        </div>
      )}

      {/* STEP 1: CHANGE PIN */}
      {currentStep === 1 && (
        <form onSubmit={handlePinSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", margin: 0, lineHeight: 1.5 }}>
            To activate your operator ID, you must replace your temporary PIN with a personal 4-6 digit secret PIN.
          </p>

          <label
            style={{
              fontSize: 12,
              color: "var(--text-muted, #8a98ad)",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            Enter New Confidential PIN (4-6 digits)
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: 22,
                letterSpacing: "0.4em",
                textAlign: "center",
                padding: "10px",
                borderRadius: 8,
                background: "rgba(10, 14, 20, 0.8)",
                border: "1px solid rgba(46, 230, 214, 0.3)",
                color: "var(--text-primary, #e8eef7)",
              }}
            />
          </label>

          <label
            style={{
              fontSize: 12,
              color: "var(--text-muted, #8a98ad)",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}
          >
            Confirm New Confidential PIN
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
              placeholder="••••"
              style={{
                fontFamily: "ui-monospace, monospace",
                fontSize: 22,
                letterSpacing: "0.4em",
                textAlign: "center",
                padding: "10px",
                borderRadius: 8,
                background: "rgba(10, 14, 20, 0.8)",
                border: "1px solid rgba(46, 230, 214, 0.3)",
                color: "var(--text-primary, #e8eef7)",
              }}
            />
          </label>

          <PinRuleChecklist pin={newPin} tempPin={user?.tempPin} />

          <button
            type="submit"
            disabled={loading || newPin.length < 4 || newPin !== confirmPin}
            style={{
              marginTop: 10,
              padding: "12px",
              borderRadius: 8,
              background: "linear-gradient(135deg, #2ee6d6, #6c7bff)",
              color: "#0a0e14",
              fontWeight: 800,
              fontSize: 13,
              border: "none",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Verifying Policy & Saving..." : "Save PIN & Proceed to Profile →"}
          </button>
        </form>
      )}

      {/* STEP 2: PROFILE DETAILS */}
      {currentStep === 2 && (
        <form onSubmit={handleProfileSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-muted, #8a98ad)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              Full Name *
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  background: "rgba(10, 14, 20, 0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "var(--text-primary, #e8eef7)",
                  fontSize: 13,
                }}
              />
            </label>

            <label
              style={{
                fontSize: 11,
                color: "var(--text-muted, #8a98ad)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              Father's / Guardian Name *
              <input
                type="text"
                required
                value={profile.guardianName}
                onChange={(e) => setProfile({ ...profile, guardianName: e.target.value })}
                placeholder="Father's full name"
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  background: "rgba(10, 14, 20, 0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "var(--text-primary, #e8eef7)",
                  fontSize: 13,
                }}
              />
            </label>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-muted, #8a98ad)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              Date of Birth *
              <input
                type="date"
                required
                value={profile.dob}
                onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  background: "rgba(10, 14, 20, 0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "var(--text-primary, #e8eef7)",
                  fontSize: 13,
                }}
              />
            </label>

            <label
              style={{
                fontSize: 11,
                color: "var(--text-muted, #8a98ad)",
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              Official Email Address *
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                placeholder="staff@dreamsolutions.in"
                style={{
                  padding: "8px 12px",
                  borderRadius: 6,
                  background: "rgba(10, 14, 20, 0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "var(--text-primary, #e8eef7)",
                  fontSize: 13,
                }}
              />
            </label>
          </div>

          <label
            style={{
              fontSize: 11,
              color: "var(--text-muted, #8a98ad)",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            Emergency Contact Mobile
            <input
              type="tel"
              value={profile.emergencyContact}
              onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
              placeholder="e.g. 9832000000 (Spouse / Parent)"
              style={{
                padding: "8px 12px",
                borderRadius: 6,
                background: "rgba(10, 14, 20, 0.8)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "var(--text-primary, #e8eef7)",
                fontSize: 13,
              }}
            />
          </label>

          <div style={{ marginTop: 4, marginBottom: 4 }}>
            <label
              style={{
                fontSize: 11,
                color: "var(--color-primary, #2ee6d6)",
                display: "block",
                marginBottom: 6,
                fontFamily: "monospace",
              }}
            >
              [GEO-DEPLOYMENT] OPERATIONAL JURISDICTION &amp; ADDRESS *
            </label>
            <CascadingGeoDropdown
              value={profile.location}
              token={token}
              onChange={(geo) =>
                setProfile({
                  ...profile,
                  location: geo,
                  address: `${geo.villageName || ""}, ${geo.blockName || ""}, ${geo.districtName || ""}, PIN: ${geo.pin || ""}`,
                })
              }
            />
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 10,
              fontSize: 11,
              color: "var(--text-muted, #8a98ad)",
              cursor: "pointer",
              marginTop: 4,
            }}
          >
            <input
              type="checkbox"
              required
              checked={profile.declarationAccepted}
              onChange={(e) => setProfile({ ...profile, declarationAccepted: e.target.checked })}
              style={{ width: 16, height: 16, marginTop: 2 }}
            />
            <span>
              I solemnly declare that the provided information is true, and I accept full responsibility for all
              surveillance equipment and assigned government duty passes.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading || calculateProfileProgress() < 80}
            style={{
              marginTop: 10,
              padding: "12px",
              borderRadius: 8,
              background: "linear-gradient(135deg, #2ee6d6, #6c7bff)",
              color: "#0a0e14",
              fontWeight: 800,
              fontSize: 13,
              border: "none",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Saving Profile..." : "Save Profile & Verify Email →"}
          </button>
        </form>
      )}

      {/* STEP 3: EMAIL OTP */}
      {currentStep === 3 && (
        <form
          onSubmit={handleVerifyEmailOtp}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}
        >
          <p style={{ fontSize: 13, textAlign: "center", color: "var(--text-muted, #8a98ad)", margin: 0 }}>
            A 6-digit confirmation code has been dispatched to:
            <br />
            <b style={{ color: "var(--color-primary, #2ee6d6)" }}>{profile.email || user?.email}</b>
          </p>

          <OtpBoxes value={otpCode} onChange={setOtpCode} />

          <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
            <button
              type="button"
              disabled={resendCooldown > 0 || loading}
              onClick={handleSendEmailOtp}
              style={{
                background: "none",
                border: "none",
                color: resendCooldown > 0 ? "#8a98ad" : "#2ee6d6",
                fontSize: 12,
                cursor: resendCooldown > 0 ? "not-allowed" : "pointer",
              }}
            >
              {resendCooldown > 0 ? `Resend Code in ${resendCooldown}s` : "Didn't receive? Resend Code"}
            </button>

            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              style={{
                padding: "10px 24px",
                borderRadius: 8,
                background: "linear-gradient(135deg, #2ee6d6, #6c7bff)",
                color: "#0a0e14",
                fontWeight: 800,
                fontSize: 13,
                border: "none",
                cursor: loading ? "wait" : "pointer",
              }}
            >
              {loading ? "Verifying..." : "Confirm Email →"}
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: DEVICE BINDING */}
      {currentStep === 4 && (
        <form onSubmit={handleDeviceBind} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <p style={{ fontSize: 12, color: "var(--text-muted, #8a98ad)", margin: 0, lineHeight: 1.5 }}>
            To safeguard election and examination surveillance access, your account must be bound to this
            workstation/mobile device.
          </p>

          <div
            style={{
              padding: "12px",
              borderRadius: 8,
              background: "rgba(10, 14, 20, 0.8)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)" }}>Registered Terminal:</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--color-success, #3ddc84)", marginTop: 2 }}>
              {deviceModel}
            </div>
            <div style={{ fontSize: 11, color: "var(--text-muted, #8a98ad)", marginTop: 4 }}>
              Status: Verified Browser Fingerprint &amp; Geolocation Engine Ready
            </div>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontSize: 12,
              color: "var(--text-primary, #e8eef7)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={biometrics}
              onChange={(e) => setBiometrics(e.target.checked)}
              style={{ width: 16, height: 16 }}
            />
            <span>Enable Biometric / Fast Touch Verification for future logins</span>
          </label>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 10,
              padding: "12px",
              borderRadius: 8,
              background: "linear-gradient(135deg, #3ddc84, #2ee6d6)",
              color: "#0a0e14",
              fontWeight: 800,
              fontSize: 14,
              border: "none",
              cursor: loading ? "wait" : "pointer",
            }}
          >
            {loading ? "Binding Terminal..." : "Finish Gate & Unlock Console →"}
          </button>
        </form>
      )}
    </div>
  );
}
