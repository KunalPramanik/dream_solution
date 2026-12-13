"use client";
import { useState, useEffect } from "react";
import { Icons } from "./UI";

export function CallbackModal({ isOpen, onClose, defaultNote = "" }) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [time, setTime] = useState("Any time");
  const [note, setNote] = useState(defaultNote || "");
  const [hp, setHp] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (defaultNote && isOpen) {
      setNote(defaultNote);
    }
  }, [defaultNote, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || mobile.replace(/\D/g, "").length !== 10) {
      setStatus({ ok: false, msg: "Please enter your name and a valid 10-digit mobile number." });
      return;
    }

    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch("/api/callback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, mobile, time, note, hp }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setStatus({ ok: true, msg: "Request received! Our team will call you back." });
        setTimeout(() => {
          onClose();
          setName("");
          setMobile("");
          setStatus(null);
        }, 2200);
      } else {
        setStatus({ ok: false, msg: data.error || "Unable to submit request." });
      }
    } catch {
      setStatus({ ok: false, msg: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(4, 8, 12, 0.85)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
        padding: "16px",
      }}
      onClick={onClose}
    >
      <div
        className="ds-figma-card"
        style={{
          width: "100%",
          maxWidth: 480,
          background: "var(--color-surface)",
          padding: "28px 24px",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            background: "transparent",
            border: "none",
            color: "var(--mut)",
            cursor: "pointer",
            padding: 8,
            minWidth: 44,
            minHeight: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icons.Close />
        </button>

        <span className="tag">DIRECT CALL BACK</span>
        <h3 style={{ margin: "4px 0 14px", color: "var(--a)" }}>Request a Call Back</h3>
        <p className="l" style={{ fontSize: 14, marginBottom: 16 }}>
          Leave your number and preferred time. Proprietor Gopal Chakraborty or an authorized engineer will call you directly.
        </p>

        {status && (
          <p style={{ color: status.ok ? "var(--g)" : "var(--r)", fontSize: 14, margin: "8px 0" }}>
            {status.msg}
          </p>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Honeypot field trap */}
          <input
            type="text"
            name="website"
            value={hp}
            onChange={(e) => setHp(e.target.value)}
            style={{ display: "none" }}
            tabIndex={-1}
            autoComplete="off"
          />

          <label>
            Your Name *
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Subrata Ghosh"
            />
          </label>

          <label>
            Mobile Number *
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[0-9]{10}"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile"
            />
          </label>

          <label>
            Preferred Call Time
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="Any time">Any time (ASAP)</option>
              <option value="Morning (9 AM – 12 PM)">Morning (9 AM – 12 PM)</option>
              <option value="Afternoon (12 PM – 4 PM)">Afternoon (12 PM – 4 PM)</option>
              <option value="Evening (4 PM – 8 PM)">Evening (4 PM – 8 PM)</option>
            </select>
          </label>

          <label>
            Service Needed (Optional)
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. CCTV rental for Durga Puja, or repair"
            />
          </label>

          <button
            type="submit"
            className="btn"
            disabled={loading}
            style={{ marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            <Icons.Phone /> {loading ? "Sending..." : "Request Call"}
          </button>
        </form>
      </div>
    </div>
  );
}
