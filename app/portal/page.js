"use client";
import React, { useState, useEffect } from "react";
import GateStepper from "../../components/vault-lens/GateStepper";

export default function PortalPage() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Login form state
  const [identifier, setIdentifier] = useState("");
  const [pin, setPin] = useState("");
  const [authMode, setAuthMode] = useState("pin"); // 'pin' | 'otp'
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  // Check existing session on load
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ds_vault_session");
      if (saved) {
        const parsed = JSON.parse(saved);
        setSession(parsed);
      }
    } catch {}
  }, []);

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

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at 50% 20%, #121823 0%, #0a0e14 100%)",
        color: "#e8eef7",
        fontFamily: "Inter, sans-serif",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px 16px",
      }}
    >
      {/* Brand Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "linear-gradient(135deg, #2ee6d6, #6c7bff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 18,
              color: "#0a0e14",
              boxShadow: "0 0 20px rgba(46, 230, 214, 0.4)",
            }}
          >
            D
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, letterSpacing: "0.06em", color: "#e8eef7" }}>
            DREAM SOLUTIONS OPS
          </span>
        </div>
        <div style={{ fontSize: 11, color: "#8a98ad", marginTop: 4, letterSpacing: "0.08em", textTransform: "uppercase" }}>
          Vault Lens Security Command Center
        </div>
      </div>

      {/* VIEW 1: NOT AUTHENTICATED -> LOGIN FORM */}
      {!session && (
        <div
          style={{
            maxWidth: 420,
            width: "100%",
            background: "rgba(18, 24, 35, 0.95)",
            border: "1px solid rgba(46, 230, 214, 0.3)",
            borderRadius: 14,
            padding: "26px 24px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#2ee6d6", letterSpacing: "0.08em" }}>
              [OPERATOR AUTHENTICATION]
            </span>
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                onClick={() => setAuthMode("pin")}
                style={{
                  background: authMode === "pin" ? "#2ee6d6" : "transparent",
                  color: authMode === "pin" ? "#0a0e14" : "#8a98ad",
                  border: "1px solid rgba(46, 230, 214, 0.3)",
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "3px 8px",
                  cursor: "pointer",
                }}
              >
                PIN LOGIN
              </button>
              <button
                type="button"
                onClick={() => setAuthMode("otp")}
                style={{
                  background: authMode === "otp" ? "#2ee6d6" : "transparent",
                  color: authMode === "otp" ? "#0a0e14" : "#8a98ad",
                  border: "1px solid rgba(46, 230, 214, 0.3)",
                  borderRadius: 4,
                  fontSize: 10,
                  fontWeight: 800,
                  padding: "3px 8px",
                  cursor: "pointer",
                }}
              >
                OTP SIGN-IN
              </button>
            </div>
          </div>

          {authError && (
            <div
              style={{
                background: "rgba(255, 77, 94, 0.15)",
                border: "1px solid #ff4d5e",
                color: "#ff4d5e",
                padding: "8px 12px",
                borderRadius: 6,
                fontSize: 12,
                marginBottom: 14,
              }}
            >
              [ERROR] {authError}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <label style={{ fontSize: 11, color: "#8a98ad", display: "flex", flexDirection: "column", gap: 4 }}>
              Registered Mobile Number or Email
              <input
                type="text"
                required
                placeholder="e.g. 9832000000 or email"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                style={{
                  padding: "10px 12px",
                  borderRadius: 6,
                  background: "rgba(10, 14, 20, 0.85)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  color: "#e8eef7",
                  fontSize: 13,
                  outline: "none",
                }}
              />
            </label>

            {authMode === "pin" && (
              <label style={{ fontSize: 11, color: "#8a98ad", display: "flex", flexDirection: "column", gap: 4 }}>
                Secret PIN or Temporary PIN (4-6 digits)
                <input
                  type="password"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 6,
                    background: "rgba(10, 14, 20, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#e8eef7",
                    fontSize: 18,
                    textAlign: "center",
                    letterSpacing: "0.3em",
                    fontFamily: "ui-monospace, monospace",
                  }}
                />
              </label>
            )}

            {authMode === "otp" && (
              <label style={{ fontSize: 11, color: "#8a98ad", display: "flex", flexDirection: "column", gap: 4 }}>
                6-Digit Login OTP
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="000000"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 6,
                    background: "rgba(10, 14, 20, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.15)",
                    color: "#e8eef7",
                    fontSize: 18,
                    textAlign: "center",
                    letterSpacing: "0.3em",
                    fontFamily: "ui-monospace, monospace",
                  }}
                />
              </label>
            )}

            <button
              type="submit"
              disabled={loading || !identifier}
              style={{
                marginTop: 6,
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
              {loading ? "Authenticating Terminal..." : "Authenticate & Sign In →"}
            </button>
          </form>

          <div style={{ marginTop: 16, textAlign: "center", fontSize: 11, color: "#8a98ad" }}>
            New pass holders must use their single-use temporary PIN sent via SMS/WhatsApp.
          </div>
        </div>
      )}

      {/* VIEW 2: AUTHENTICATED BUT GATE INCOMPLETE -> MANDATORY GATE STEPPER */}
      {session && isGateRequired && (
        <GateStepper
          user={session.user}
          token={session.accessToken}
          onGateCompleted={handleGateCompleted}
        />
      )}

      {/* VIEW 3: AUTHENTICATED & ACTIVE -> DASHBOARD UNLOCKED */}
      {session && !isGateRequired && (
        <div
          style={{
            maxWidth: 720,
            width: "100%",
            background: "rgba(18, 24, 35, 0.95)",
            border: "1px solid rgba(61, 220, 132, 0.4)",
            borderRadius: 16,
            padding: "28px",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.7)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <div>
              <span style={{ fontSize: 10, fontWeight: 800, color: "#3ddc84", letterSpacing: "0.1em" }}>
                [OPERATIONAL CONSOLE ACTIVE]
              </span>
              <h2 style={{ margin: "4px 0 0", fontSize: 22, color: "#e8eef7" }}>
                Welcome, {session.user?.name}
              </h2>
              <div style={{ fontSize: 12, color: "#8a98ad", marginTop: 2 }}>
                Role: <b style={{ color: "#2ee6d6" }}>{session.user?.role?.toUpperCase()}</b> · ID: {session.user?.id}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              style={{
                background: "transparent",
                border: "1px solid rgba(255, 77, 94, 0.4)",
                color: "#ff4d5e",
                padding: "6px 14px",
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Disconnect
            </button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
            <div style={{ background: "rgba(10, 14, 20, 0.8)", padding: 14, borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 11, color: "#8a98ad" }}>Account Gate Status:</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#3ddc84", marginTop: 4 }}>VERIFIED ACTIVE</div>
            </div>
            <div style={{ background: "rgba(10, 14, 20, 0.8)", padding: 14, borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 11, color: "#8a98ad" }}>Assigned Jurisdiction:</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#2ee6d6", marginTop: 4 }}>
                {session.user?.jurisdiction?.district || "Statewide Pan-India"}
              </div>
            </div>
            <div style={{ background: "rgba(10, 14, 20, 0.8)", padding: 14, borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ fontSize: 11, color: "#8a98ad" }}>Terminal Binding:</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#e8eef7", marginTop: 4 }}>ENCRYPTED JWT</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
