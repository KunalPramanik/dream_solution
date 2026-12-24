"use client";
import React, { useState } from "react";
import Link from "next/link";
import { CO, SERVICES } from "../../lib/data";
import { Icons } from "../UI";
import { CallbackModal } from "../CallbackModal";

const WB_DISTRICTS = [
  "Purba Bardhaman (Headquarters)",
  "Paschim Bardhaman",
  "Kolkata",
  "North 24 Parganas",
  "South 24 Parganas",
  "Howrah",
  "Hooghly",
  "Nadia",
  "Murshidabad",
  "Birbhum",
  "Bankura",
  "Purulia",
  "Jhargram",
  "Paschim Medinipur",
  "Purba Medinipur",
  "Malda",
  "Uttar Dinajpur",
  "Dakshin Dinajpur",
  "Jalpaiguri",
  "Alipurduar",
  "Cooch Behar",
  "Darjeeling",
  "Kalimpong",
  "Other States across India",
];

export default function ContactPageContent() {
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    org: "",
    district: "Purba Bardhaman (Headquarters)",
    service: "Election Surveillance & Webcasting",
    scale: "Single",
    message: "",
    honeypot: "",
  });

  const [errors, setErrors] = useState({});

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = "Full name is required.";
    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (cleanPhone.length !== 10) {
      errs.phone = "Please enter a valid 10-digit Indian mobile number.";
    }
    if (formData.email && !/^\S+@\S+\.\S+$/.test(formData.email)) {
      errs.email = "Please enter a valid email address.";
    }
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valErrors = validate();
    if (Object.keys(valErrors).length > 0) {
      setErrors(valErrors);
      return;
    }

    setSubmitting(true);
    setSubmitResult(null);

    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.replace(/\D/g, ""),
        email: formData.email.trim() || undefined,
        service: formData.service,
        scale: formData.scale,
        address: `${formData.org ? formData.org + ", " : ""}${formData.district}`,
        budget: formData.message.trim() || "Website Contact Form Submission",
        source: "website_contact_page",
        honeypot: formData.honeypot,
      };

      const res = await fetch("/api/v1/commercial/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitResult({
          ok: true,
          id: data.inquiry?.id || "INQ-" + Date.now().toString().slice(-6),
          msg: data.message || "Your inquiry has been successfully recorded in our central ledger.",
        });
        // Reset form
        setFormData({
          name: "",
          phone: "",
          email: "",
          org: "",
          district: "Purba Bardhaman (Headquarters)",
          service: "Election Surveillance & Webcasting",
          scale: "Single",
          message: "",
          honeypot: "",
        });
      } else {
        setSubmitResult({
          ok: false,
          msg: data.error || "Unable to submit inquiry. Please try again or request a call back directly.",
        });
      }
    } catch {
      setSubmitResult({
        ok: false,
        msg: "Network connection error. Please verify your internet or tap Request Call Back.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div
        className="contact-layout-grid"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))",
          gap: "clamp(24px, 3.5vw, 40px)",
          alignItems: "start",
          marginTop: 20,
        }}
      >
        {/* Left Column: Official Inquiry & Technical Consultation Form */}
        <div
          className="hud"
          style={{
            padding: "clamp(20px, 3vw, 32px)",
            borderRadius: "var(--radius-lg, 12px)",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <span className="tag" style={{ margin: 0 }}>
              OFFICIAL INQUIRY FORM
            </span>
            <span style={{ fontSize: 12, color: "var(--color-primary, #0b5fd1)", fontWeight: 700 }}>
              SLA: 30-Min Response
            </span>
          </div>

          <h3 style={{ margin: "0 0 8px", fontSize: "clamp(20px, 2.5vw, 24px)", color: "var(--fg)" }}>
            Send Us Your Project Requirements
          </h3>
          <p style={{ margin: "0 0 24px", color: "var(--mut)", fontSize: 14, lineHeight: 1.6 }}>
            Submit your surveillance, webcasting, or IT equipment specifications. Our technical dispatch team logs your
            request directly into the commercial ledger and contacts you with an itemized quote.
          </p>

          {submitResult && (
            <div
              style={{
                padding: "16px 20px",
                borderRadius: "var(--radius-md, 8px)",
                background: submitResult.ok
                  ? "var(--color-success-bg, rgba(37, 211, 102, 0.12))"
                  : "var(--color-danger-bg, rgba(255, 123, 123, 0.12))",
                border: `1px solid ${submitResult.ok ? "var(--color-success, #0f7b3f)" : "var(--color-danger, #c0262d)"}`,
                marginBottom: 24,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <span
                  style={{
                    fontSize: 18,
                    color: submitResult.ok ? "var(--color-success, #0f7b3f)" : "var(--color-danger, #c0262d)",
                  }}
                >
                  {submitResult.ok ? "✓" : "⚠"}
                </span>
                <span style={{ fontWeight: 700, fontSize: 15, color: "var(--fg)" }}>
                  {submitResult.ok ? "Inquiry Registered Successfully" : "Submission Notice"}
                </span>
              </div>
              <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "var(--fg)", lineHeight: 1.5 }}>
                {submitResult.msg}
              </p>
              {submitResult.ok && (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 12,
                    marginTop: 12,
                    paddingTop: 10,
                    borderTop: "1px dashed var(--line)",
                  }}
                >
                  <span className="mono" style={{ fontSize: 12, color: "var(--a)" }}>
                    Reference: <b>{submitResult.id}</b>
                  </span>
                  <a
                    className="btn wa"
                    href={`/go/whatsapp?topic=inquiry&ref=${encodeURIComponent(submitResult.id)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 12, padding: "6px 14px", minHeight: 34, textDecoration: "none" }}
                  >
                    Confirm via WhatsApp →
                  </a>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Honeypot field */}
            <input
              type="text"
              name="honeypot"
              value={formData.honeypot}
              onChange={handleChange}
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
            />

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  Full Name <span style={{ color: "var(--r)" }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Subrata Ghosh"
                  required
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: `1px solid ${errors.name ? "var(--color-danger, #c0262d)" : "var(--line)"}`,
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
                {errors.name && <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--r)" }}>{errors.name}</p>}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  10-Digit Mobile Number <span style={{ color: "var(--r)" }}>*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  name="phone"
                  value={formData.phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    handleChange({ target: { name: "phone", value: digits } });
                  }}
                  placeholder="9876543210"
                  required
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: `1px solid ${errors.phone ? "var(--color-danger, #c0262d)" : "var(--line)"}`,
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
                {errors.phone && <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--r)" }}>{errors.phone}</p>}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  Email Address <span style={{ fontSize: 11, color: "var(--mut)" }}>(Optional)</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@company.com"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: `1px solid ${errors.email ? "var(--color-danger, #c0262d)" : "var(--line)"}`,
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
                {errors.email && <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--r)" }}>{errors.email}</p>}
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  Organization / Entity Name <span style={{ fontSize: 11, color: "var(--mut)" }}>(Optional)</span>
                </label>
                <input
                  type="text"
                  name="org"
                  value={formData.org}
                  onChange={handleChange}
                  placeholder="e.g. WB Examination Board, Pandal, Factory"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: "1px solid var(--line)",
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  District / Operational Location
                </label>
                <select
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: "1px solid var(--line)",
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                >
                  {WB_DISTRICTS.map((dist) => (
                    <option key={dist} value={dist}>
                      {dist}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                  Service Line
                </label>
                <select
                  name="service"
                  value={formData.service}
                  onChange={handleChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-md, 8px)",
                    border: "1px solid var(--line)",
                    background: "var(--card-solid)",
                    color: "var(--fg)",
                    fontSize: 14,
                    boxSizing: "border-box",
                  }}
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.t}>
                      {s.t}
                    </option>
                  ))}
                  <option value="Custom Technical Architecture">Custom Technical Architecture</option>
                </select>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                Deployment Arrangement
              </label>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                {[
                  { id: "Rent", label: "Short-Term Rental (Daily / Event Basis)" },
                  { id: "Permanent", label: "Permanent Installation & Wiring" },
                  { id: "AMC", label: "Annual Maintenance Contract (AMC)" },
                ].map((type) => (
                  <label
                    key={type.id}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 13,
                      color: "var(--fg)",
                      cursor: "pointer",
                      padding: "8px 12px",
                      borderRadius: "var(--radius-md, 8px)",
                      border: "1px solid var(--line)",
                      background: formData.scale === type.id ? "rgba(0, 229, 255, 0.08)" : "transparent",
                    }}
                  >
                    <input
                      type="radio"
                      name="scale"
                      value={type.id}
                      checked={formData.scale === type.id}
                      onChange={handleChange}
                    />
                    {type.label}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, marginBottom: 6, color: "var(--fg)" }}>
                Project Details / Camera Count / Specific Needs
              </label>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={4}
                placeholder="Describe your site layout, camera count (e.g. 8 cameras, 16 cameras), election booths, dates, or specific cabling requirements..."
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "var(--radius-md, 8px)",
                  border: "1px solid var(--line)",
                  background: "var(--card-solid)",
                  color: "var(--fg)",
                  fontSize: 14,
                  boxSizing: "border-box",
                  fontFamily: "inherit",
                  resize: "vertical",
                }}
              />
            </div>

            <button
              type="submit"
              className="btn"
              disabled={submitting}
              style={{
                minHeight: 46,
                padding: "12px 24px",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.04em",
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.7 : 1,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                marginTop: 6,
              }}
            >
              {submitting ? "Transmitting Inquiry to Ledger..." : "Submit Technical Inquiry →"}
            </button>
          </form>
        </div>

        {/* Right Column: Direct Channels, Emergency Helpdesk & Office Locations */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Card 1: Fast Immediate Call Back Trigger */}
          <div
            className="ds-glass-panel"
            style={{
              padding: 24,
              borderRadius: 16,
              border: "1px solid var(--color-primary)",
            }}
          >
            <span className="tag" style={{ margin: 0, marginBottom: 8, display: "inline-block" }}>
              FASTEST RESPONSE
            </span>
            <h4 style={{ margin: "0 0 8px", fontSize: 18, color: "var(--color-text)" }}>Need an Immediate Callback?</h4>
            <p style={{ margin: "0 0 16px", fontSize: 15, color: "var(--color-text-muted)", lineHeight: 1.5 }}>
              Proprietor <b>{CO.owner}</b> or an on-duty field surveillance engineer will call you directly to discuss
              feasibility, stock availability, and same-day dispatch.
            </p>
            <button
              type="button"
              className="ds-btn-signal"
              onClick={() => setCallbackOpen(true)}
              style={{
                width: "100%",
                minHeight: 44,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                fontSize: 14,
              }}
            >
              <Icons.Phone width={16} height={16} /> Request Instant Call Back
            </button>
            <style>{`
              .ds-btn-signal:active, .ds-btn-glass:active {
                transform: scale(0.98);
              }
              @keyframes dsPinPulse {
                0% { transform: scale(0.95); opacity: 0.75; }
                70% { transform: scale(1.65); opacity: 0; }
                100% { transform: scale(1.65); opacity: 0; }
              }
              @media (prefers-reduced-motion: reduce) {
                .ds-pin-pulse-ring { animation: none !important; opacity: 0.35 !important; }
              }
            `}</style>
          </div>

          {/* Card 2: Registered Headquarters & Key Contacts */}
          <div className="hud" style={{ padding: 24, borderRadius: "var(--radius-lg, 12px)" }}>
            <h4
              style={{
                margin: "0 0 14px",
                fontSize: 16,
                color: "var(--a)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              Corporate Administration
            </h4>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: "var(--mut)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Managing Proprietor
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "var(--fg)", marginTop: 2 }}>{CO.owner}</div>
              <div style={{ fontSize: 12, color: "var(--a)" }}>
                {CO.title} · {CO.name}
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  aria-hidden="true"
                  style={{
                    position: "relative",
                    width: 14,
                    height: 14,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    className="ds-pin-pulse-ring"
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: "50%",
                      border: "2px solid var(--color-signal)",
                      animation: "dsPinPulse 2.2s ease-out infinite",
                    }}
                  />
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "var(--color-signal)",
                    }}
                  />
                </span>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--color-text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.05em",
                  }}
                >
                  Headquarters Address
                </div>
              </div>
              <div style={{ fontSize: 15, color: "var(--color-text)", lineHeight: 1.5, marginTop: 4 }}>
                {CO.address}
              </div>
              <div style={{ fontSize: 12, color: "var(--mut)", marginTop: 4 }}>
                Landmark: Near Purbasthali Railway Station (Bandel-Katwa Main Line)
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: "var(--mut)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                Official Email Correspondence
              </div>
              <div style={{ fontSize: 13.5, color: "var(--fg)", marginTop: 2 }}>
                <a href={`mailto:${CO.email}`} style={{ color: "var(--a)", textDecoration: "none" }}>
                  {CO.email}
                </a>
              </div>
              <div style={{ fontSize: 12, color: "var(--mut)", marginTop: 2 }}>
                Enterprise inquiries:{" "}
                <a href={`mailto:${CO.altEmail}`} style={{ color: "var(--fg)", textDecoration: "none" }}>
                  {CO.altEmail}
                </a>
              </div>
            </div>

            <div
              style={{ paddingTop: 14, borderTop: "1px solid var(--line)", display: "flex", gap: 10, flexWrap: "wrap" }}
            >
              <a
                className="btn wa"
                href="/go/whatsapp?topic=general"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  flex: 1,
                  minHeight: 40,
                  fontSize: 13,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  textDecoration: "none",
                }}
              >
                WhatsApp Desk
              </a>
              <Link
                href="/packages"
                className="btn o"
                style={{
                  flex: 1,
                  minHeight: 40,
                  fontSize: 13,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  textDecoration: "none",
                }}
              >
                Build Package
              </Link>
            </div>
          </div>

          {/* Card 3: 24/7 Field SLA & Deployment Assurance */}
          <div className="hud" style={{ padding: 24, borderRadius: "var(--radius-lg, 12px)" }}>
            <h4 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--fg)" }}>Field SLA &amp; Support Guarantee</h4>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.7, color: "var(--mut)" }}>
              <li>
                <b style={{ color: "var(--fg)" }}>4-Hour On-Site Service:</b> Rapid dispatch for camera or network
                breakdowns across Purba Bardhaman, Nadia, Hooghly, and Kolkata.
              </li>
              <li>
                <b style={{ color: "var(--fg)" }}>Election &amp; Exam Redundancy:</b> On-site standby operators equipped
                with hot-swappable cameras, dual 4G SIM failover routers, and high-capacity UPS power.
              </li>
              <li>
                <b style={{ color: "var(--fg)" }}>100% Genuine Hardware:</b> Authorized CP Plus, TrueView, and Hikvision
                systems with manufacturer serial numbers and surveillance-grade HDDs.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Call Back Modal */}
      <CallbackModal isOpen={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </>
  );
}
