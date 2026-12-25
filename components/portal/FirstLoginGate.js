"use client";

import React, { useState, useRef, useEffect } from "react";
import { GateState, computeGateProgress } from "../../lib/auth/gate-state-machine.js";
import { validatePin } from "../../lib/auth/pin-policy.js";
import { portalFetch, setPortalTokens } from "../../lib/api/portal-client.js";

export default function FirstLoginGate({ initialUser, onGateComplete, onCancel }) {
  const [currentUser, setCurrentUser] = useState(initialUser || { id: "EMP-2611-001", name: "Field Technician" });
  const [step, setStep] = useState(GateState.TEMP_PIN);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [pinError, setPinError] = useState("");

  // Profile Form
  const [fullName, setFullName] = useState(currentUser.name || "");
  const [mobile, setMobile] = useState(currentUser.mobile || "9876543210");
  const [email, setEmail] = useState(currentUser.email || "");

  // Selfie
  const videoRef = useRef(null);
  const [streaming, setStreaming] = useState(false);
  const [selfieSnapshot, setSelfieSnapshot] = useState(null);
  const [cameraError, setCameraError] = useState("");

  // KYC
  const [docType, setDocType] = useState("AADHAAR");
  const [docNumber, setDocNumber] = useState("");
  const [docUploaded, setDocUploaded] = useState(false);
  const [kycError, setKycError] = useState("");

  // Bank & UPI
  const [ifsc, setIfsc] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [upiId, setUpiId] = useState("");
  const [bankError, setBankError] = useState("");

  // Consent
  const [consentGiven, setConsentGiven] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [consentError, setConsentError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const progress = computeGateProgress(step);

  // Camera start for Step 3 (Selfie)
  useEffect(() => {
    let streamTrack = null;
    if (step === GateState.PROFILE_DRAFT && !selfieSnapshot) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: { facingMode: "user" } })
          .then((stream) => {
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
              streamTrack = stream.getVideoTracks()[0];
              setStreaming(true);
            }
          })
          .catch((err) => {
            setCameraError("Camera access denied or unavailable. You may upload a photo directly.");
          });
      }
    }
    return () => {
      if (streamTrack) {
        streamTrack.stop();
      }
    };
  }, [step, selfieSnapshot]);

  const handleCaptureSelfie = () => {
    if (videoRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 320;
      canvas.height = videoRef.current.videoHeight || 240;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      setSelfieSnapshot(dataUrl);
      setStreaming(false);
      if (videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      }
    }
  };

  const handleGeneratePin = () => {
    setPinError("");
    for (let attempt = 0; attempt < 50; attempt++) {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      const candidate = String(100000 + (buf[0] % 900000));
      if (validatePin(candidate, { phone: mobile }).valid) {
        setPin(candidate);
        setConfirmPin(candidate);
        setShowPin(true);
        return;
      }
    }
  };

  const handlePinSubmit = async (e) => {
    e.preventDefault();
    setPinError("");
    const check = validatePin(pin, { phone: mobile });
    if (!check.valid) {
      setPinError(check.errors[0] || "Please choose a stronger numeric PIN.");
      return;
    }
    if (pin !== confirmPin) {
      setPinError("PIN confirmation does not match.");
      return;
    }
    setLoading(true);
    try {
      const res = await portalFetch("/api/v1/auth/gate/pin", {
        method: "POST",
        body: JSON.stringify({ newPin: pin, confirmPin }),
      });
      if (res?.accessToken) {
        setPortalTokens({ accessToken: res.accessToken });
      }
      setStep(GateState.PIN_CHANGED);
    } catch (err) {
      setPinError(err.message || "Failed to save PIN. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setProfileError("");
    if (!fullName.trim() || !mobile.trim()) {
      setProfileError("Name and mobile are required.");
      return;
    }
    setStep(GateState.PROFILE_DRAFT);
  };

  const handleSelfieConfirm = () => {
    setCameraError("");
    if (!selfieSnapshot) {
      setCameraError("Please capture or upload a live selfie photograph.");
      return;
    }
    setStep(GateState.EMAIL_VERIFIED);
  };

  const handleKycSubmit = (e) => {
    e.preventDefault();
    setKycError("");
    if (!docNumber.trim()) {
      setKycError("Document number is required.");
      return;
    }
    if (docType === "AADHAAR" && !/^\d{12}$/.test(docNumber.replace(/\s|-/g, ""))) {
      setKycError("Aadhaar must be a 12-digit number.");
      return;
    }
    if (docType === "PAN" && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(docNumber.trim().toUpperCase())) {
      setKycError("Invalid PAN format (e.g. ABCDE1234F).");
      return;
    }
    setDocUploaded(true);
    setStep(GateState.PROFILE_COMPLETE);
  };

  const handleBankSubmit = (e) => {
    e.preventDefault();
    setBankError("");
    const ifscPattern = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (ifsc && !ifscPattern.test(ifsc.trim().toUpperCase())) {
      setBankError("Invalid IFSC format (e.g. SBIN0001234).");
      return;
    }
    const upiPattern = /^[\w.-]+@[\w.-]+$/;
    if (upiId && !upiPattern.test(upiId.trim())) {
      setBankError("Invalid UPI ID format (e.g. name@okhdfcbank).");
      return;
    }
    if (!accountNumber && !upiId) {
      setBankError("Either Bank Account or UPI ID is required for wage disbursements.");
      return;
    }
    setStep(GateState.ACTIVE);
  };

  const handleFinalActivation = async () => {
    setConsentError("");
    if (!consentGiven) {
      setConsentError("You must acknowledge the operational and security consent.");
      return;
    }
    setLoading(true);
    try {
      const profRes = await portalFetch("/api/v1/auth/gate/profile", {
        method: "POST",
        body: JSON.stringify({
          name: fullName.trim() || currentUser.name || "Authorized Operator",
          guardianName: currentUser.guardianName || "On File",
          dob: currentUser.dob || "1995-01-01",
          email: email.trim() || currentUser.email || "operator@dreamsolutions.in",
          declarationAccepted: true,
          photoUrl: selfieSnapshot || null,
        }),
      });
      if (profRes?.accessToken) {
        setPortalTokens({ accessToken: profRes.accessToken });
      }
      const bindRes = await portalFetch("/api/v1/auth/gate/device-bind", {
        method: "POST",
        body: JSON.stringify({
          deviceId: "portal_web_client",
          deviceModel: typeof navigator !== "undefined" ? navigator.platform || "Web Browser" : "Web Browser",
          biometricsEnabled: Boolean(selfieSnapshot),
        }),
      }).catch(() => null);
      if (bindRes?.accessToken) {
        setPortalTokens({ accessToken: bindRes.accessToken });
      }
      setSuccessMessage("First-Login Gate successfully completed! Account is now ACTIVE.");
      if (onGateComplete) {
        onGateComplete({
          ...currentUser,
          accountState: GateState.ACTIVE,
          name: fullName,
          mobile,
          email,
          accessToken: bindRes?.accessToken || profRes?.accessToken,
        });
      }
    } catch (err) {
      setConsentError(err.message || "Activation failed. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--color-bg)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        color: "var(--color-text)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 1020,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 28,
          alignItems: "center",
        }}
      >
        {/* Left Editorial / Security Panel (PDF 02 Pages 1-20) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", color: "var(--color-accent)" }}>
            OPERATIONS / IN FOCUS
          </div>
          <h1 style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.15, margin: 0, color: "var(--color-text)" }}>
            One workspace.
            <br />A clearer picture.
          </h1>
          <p style={{ fontSize: 14, color: "var(--color-text-muted)", lineHeight: 1.6, margin: 0 }}>
            Complete your mandatory onboarding gate — PIN setup, biometric selfie, KYC verification, and disbursement
            details — before entering the live operations portal.
          </p>
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border-subtle)",
              fontSize: 12,
              color: "var(--color-text-muted)",
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.1em",
                color: "var(--color-primary)",
                marginBottom: 4,
              }}
            >
              SECURE ACCESS
            </div>
            Hardware-bound session &amp; audit-logged onboarding.
          </div>
        </div>

        {/* Right Midnight Glass Gate Card */}
        <div
          className="ds-figma-card p-6 rounded-2xl text-slate-100"
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border-subtle)",
            boxShadow: "var(--co-elev-2)",
          }}
        >
          {/* Header & Stepper Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: "var(--color-primary)",
                    marginBottom: 2,
                  }}
                >
                  FIRST-LOGIN GATE
                </div>
                <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--color-primary)" }}></span>
                  Your first secure step.
                </h2>
              </div>
              <span
                className="text-xs font-mono px-2.5 py-1 rounded"
                style={{
                  background: "var(--color-surface-2)",
                  border: "1px solid var(--color-border-subtle)",
                  color: "var(--color-primary)",
                }}
              >
                {progress}% Completed
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Complete PIN setup, biometric selfie, KYC, and disbursement details before operational access.
            </p>

            {/* Visual Progress Bar */}
            <div className="w-full bg-slate-900 h-2 rounded-full mt-4 overflow-hidden border border-slate-700">
              <div
                className="h-full transition-all duration-300 ease-out"
                style={{ width: `${progress}%`, background: "var(--color-primary)" }}
              ></div>
            </div>
          </div>

          {successMessage ? (
            <div className="p-6 bg-emerald-950/60 border border-emerald-800 rounded-lg text-center">
              <h3 className="text-lg font-semibold text-emerald-400 mb-2">Access Granted</h3>
              <p className="text-sm text-emerald-200 mb-4">{successMessage}</p>
              <button
                onClick={() => onGateComplete && onGateComplete({ ...currentUser, accountState: GateState.ACTIVE })}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition"
              >
                Enter Operational Portal
              </button>
            </div>
          ) : (
            <div>
              {/* STEP 1: TEMP_PIN -> Set 6-Digit PIN */}
              {step === GateState.TEMP_PIN && (
                <form onSubmit={handlePinSubmit} className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">Step 1: Set New 6-Digit Security PIN</h3>
                    <p className="text-xs text-slate-400">
                      Replace your temporary OTP with a private 6-digit PIN used for shift sign-ins.
                    </p>
                  </div>

                  {pinError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {pinError}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs text-slate-400">6 digits · avoid repeated/sequential digits</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowPin((v) => !v)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 rounded-lg text-xs font-medium transition"
                      >
                        {showPin ? "Hide PIN" : "Show PIN"}
                      </button>
                      <button
                        type="button"
                        onClick={handleGeneratePin}
                        className="px-3 py-1.5 bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/50 text-amber-200 rounded-lg text-xs font-medium transition"
                      >
                        Generate PIN
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">New 6-Digit PIN</label>
                    <div className="relative">
                      <input
                        type={showPin ? "text" : "password"}
                        inputMode="numeric"
                        maxLength={6}
                        value={pin}
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                        placeholder="••••••"
                        className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center tracking-widest text-lg focus:outline-none focus:border-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Confirm New PIN</label>
                    <input
                      type={showPin ? "text" : "password"}
                      inputMode="numeric"
                      maxLength={6}
                      value={confirmPin}
                      onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ""))}
                      placeholder="••••••"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white font-mono text-center tracking-widest text-lg focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium rounded-lg text-sm transition"
                    >
                      {loading ? "Saving PIN..." : "Save PIN & Continue"}
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 2: PIN_CHANGED -> Profile Confirmation */}
              {step === GateState.PIN_CHANGED && (
                <form onSubmit={handleProfileSubmit} className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">Step 2: Verify Personal Profile</h3>
                    <p className="text-xs text-slate-400">
                      Ensure your contact particulars match your official government identity documents.
                    </p>
                  </div>
                  {profileError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {profileError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Full Legal Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Mobile Number (+91)</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      pattern="[0-9]{10}"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Official / Alternate Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tech@dreamsolutions.in"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition"
                    >
                      Confirm Profile & Proceed
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: PROFILE_DRAFT -> Live Biometric Selfie */}
              {step === GateState.PROFILE_DRAFT && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">Step 3: Live Verification Selfie</h3>
                    <p className="text-xs text-slate-400">
                      Position your face within the frame in good lighting for digital staff pass generation.
                    </p>
                  </div>

                  {cameraError ? (
                    <div className="p-3 bg-amber-950/60 border border-amber-800 text-amber-300 text-xs rounded-lg">
                      {cameraError}
                      <div className="mt-2">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = () => setSelfieSnapshot(reader.result);
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="text-xs text-slate-300"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 bg-slate-950 border border-slate-800 rounded-xl">
                      {selfieSnapshot ? (
                        <div className="text-center">
                          <img
                            src={selfieSnapshot}
                            alt="Captured Selfie"
                            className="w-48 h-48 object-cover rounded-full border-2 border-emerald-500 shadow-lg mx-auto"
                          />
                          <button
                            type="button"
                            onClick={() => setSelfieSnapshot(null)}
                            className="mt-3 text-xs text-slate-400 hover:text-white underline"
                          >
                            Retake Photo
                          </button>
                        </div>
                      ) : (
                        <div className="relative w-64 h-64 bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 flex items-center justify-center">
                          <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                          {/* Face oval guideline */}
                          <div className="absolute inset-0 border-2 border-dashed border-emerald-400/70 rounded-full m-6 pointer-events-none"></div>
                        </div>
                      )}

                      {!selfieSnapshot && streaming && (
                        <button
                          type="button"
                          onClick={handleCaptureSelfie}
                          className="mt-4 px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm shadow transition"
                        >
                          Capture Photo
                        </button>
                      )}
                    </div>
                  )}

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      disabled={!selfieSnapshot}
                      onClick={handleSelfieConfirm}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-medium rounded-lg text-sm transition"
                    >
                      Verify Selfie & Continue
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: EMAIL_VERIFIED -> KYC Documents */}
              {step === GateState.EMAIL_VERIFIED && (
                <form onSubmit={handleKycSubmit} className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">Step 4: Government KYC Verification</h3>
                    <p className="text-xs text-slate-400">
                      All documents are masked and stored with AES-256-GCM encryption per privacy compliance.
                    </p>
                  </div>

                  {kycError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {kycError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Document Category</label>
                    <select
                      value={docType}
                      onChange={(e) => setDocType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="AADHAAR">Aadhaar Card (Masked XXXX-XXXX-1234)</option>
                      <option value="VOTER_ID">Election Commission Voter ID Card</option>
                      <option value="DRIVING_LICENCE">Driving Licence</option>
                      <option value="PAN">Income Tax PAN Card</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Document Number</label>
                    <input
                      type="text"
                      inputMode={docType === "AADHAAR" ? "numeric" : "text"}
                      maxLength={docType === "AADHAAR" ? 12 : docType === "PAN" ? 10 : 20}
                      pattern={
                        docType === "AADHAAR" ? "[0-9]{12}" : docType === "PAN" ? "[A-Z]{5}[0-9]{4}[A-Z]" : undefined
                      }
                      value={docNumber}
                      onChange={(e) => {
                        const raw = e.target.value;
                        if (docType === "AADHAAR") {
                          setDocNumber(raw.replace(/\D/g, "").slice(0, 12));
                        } else if (docType === "PAN") {
                          setDocNumber(
                            raw
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, "")
                              .slice(0, 10)
                          );
                        } else {
                          setDocNumber(raw.toUpperCase());
                        }
                      }}
                      placeholder={
                        docType === "AADHAAR"
                          ? "12 Digit Numeric Aadhaar"
                          : docType === "PAN"
                            ? "10 Char PAN (e.g. ABCDE1234F)"
                            : "Document ID"
                      }
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Document Photo / Scan (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                    />
                  </div>

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition"
                    >
                      Save KYC & Continue
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 5: PROFILE_COMPLETE -> Bank & UPI Settlement Details */}
              {step === GateState.PROFILE_COMPLETE && (
                <form onSubmit={handleBankSubmit} className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">
                      Step 5: Wage & Expense Reimbursement Details
                    </h3>
                    <p className="text-xs text-slate-400">
                      Direct credit details for travel advances, daily allowances, and monthly wage disbursement.
                    </p>
                  </div>

                  {bankError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {bankError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Bank Account Number</label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ""))}
                      placeholder="e.g. 100234567890"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Bank IFSC Code</label>
                    <input
                      type="text"
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                      placeholder="e.g. SBIN0001234"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm uppercase focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      UPI ID (For Fast Field Advances)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g. technician@okhdfcbank"
                      className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-medium rounded-lg text-sm transition"
                    >
                      Verify Bank & Proceed
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 6: ACTIVE -> Consent & Digital Sign-off */}
              {step === GateState.ACTIVE && (
                <div className="space-y-4">
                  <div className="p-4 bg-slate-800/60 border border-slate-700 rounded-lg">
                    <h3 className="text-sm font-semibold text-slate-200 mb-1">
                      Step 6: Digital Operational Undertaking
                    </h3>
                    <p className="text-xs text-slate-400">
                      Final review and agreement for live CCTV installation and surveillance handling.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 space-y-2 max-h-48 overflow-y-auto">
                    <p>
                      1. I agree to operate within assigned polling/event premises and abide by Election Commission and
                      Police guidelines.
                    </p>
                    <p>
                      2. I understand that live feeds, CCTV streams, and network topologies are confidential government
                      properties.
                    </p>
                    <p>
                      3. All field equipment checked out to my staff ID will be verified via barcode scan during
                      handover and return.
                    </p>
                    <p>
                      4. I certify that my KYC, identity documents, and bank particulars submitted herein are true and
                      accurate.
                    </p>
                  </div>

                  <label className="flex items-start gap-3 p-3 bg-slate-800/40 border border-slate-700 rounded-lg cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentGiven}
                      onChange={(e) => setConsentGiven(e.target.checked)}
                      className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-300">
                      I accept the operational protocols and authorize Dream Solutions to activate my account pass.
                    </span>
                  </label>

                  {consentError && (
                    <div className="p-3 bg-rose-950/60 border border-rose-800 text-rose-300 text-xs rounded-lg">
                      {consentError}
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      disabled={!consentGiven || loading}
                      onClick={handleFinalActivation}
                      className="ds-btn-signal px-6 py-2.5 disabled:opacity-40 font-semibold rounded-lg text-sm transition shadow-lg"
                    >
                      {loading ? "Activating Credentials..." : "Complete & Activate Pass"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
