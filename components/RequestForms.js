"use client";
import { useState } from "react";
import { F, Icons } from "./UI";
import { uid, useForm } from "../lib/form-utils";
import { CO } from "../lib/data";

const T = {
  "Repair / Change": {
    f: [
      ["name", "Your Name *"],
      ["mobile", "Mobile Number *", "tel"],
      ["email", "Email Address", "email"],
      [
        "sys",
        "System Type",
        null,
        ["DVR System", "NVR System", "WiFi Cameras", "Camera Only", "Monitor / Display", "Wiring / Power", "Other"],
      ],
      ["brand", "Current Brand / Model (e.g. CP Plus, TrueView)"],
      ["issue", "Problem or Modifications Needed", "area"],
      ["addr", "Site Address", "area"],
      ["date", "Preferred Inspection Date", "date"],
    ],
  },
  "I am a technician": {
    f: [
      ["name", "Full Name *"],
      ["mobile", "Mobile Number *", "tel"],
      ["email", "Email Address", "email"],
      ["skills", "Skills (CCTV wiring, crimping, NVR setup, IP camera config)"],
      ["exp", "Years of Experience"],
      ["area", "Base Town / District (Purba Bardhaman, Nadia, Hooghly, etc.)"],
      ["avail", "Availability (Full-time, Part-time, On-call events)"],
    ],
  },
  "Company: work under Dream Solutions": {
    f: [
      ["name", "Company / Agency Name *"],
      ["person", "Contact Person *"],
      ["mobile", "Mobile Number *", "tel"],
      ["email", "Email Address", "email"],
      ["gst", "GSTIN (Optional)"],
      ["work", "Scope of Work / Capabilities", "area"],
      ["area", "Operational Districts"],
      ["team", "Field Team Size", "number"],
    ],
  },
  "Company: Dream Solutions works under us": {
    f: [
      ["name", "Organization / Principal Contractor *"],
      ["person", "Contact Person *"],
      ["mobile", "Mobile Number *", "tel"],
      ["email", "Email Address", "email"],
      ["scope", "Work Scope (e.g. Election webcasting, Industrial surveillance)", "area"],
      ["locs", "Project Locations"],
      ["cams", "Estimated Camera Count", "number"],
      ["time", "Expected Project Duration"],
      ["budget", "Estimated Budget / Tender Value"],
    ],
  },
};

export default function RequestForms() {
  const [tab, setTab] = useState("Repair / Change");
  const [f, u, set] = useForm({});
  const [done, setDone] = useState(null);
  const [err, setErr] = useState("");
  const [hp, setHp] = useState("");

  const fields = T[tab].f;

  const msg = (r) =>
    `Request ${r.id}: ${tab}\n` + fields.map((x) => `${x[1].replace("*", "").trim()}: ${r[x[0]] || "-"}`).join("\n");

  const go = async () => {
    if (!(f.name || "").trim() || (f.mobile || "").replace(/\D/g, "").length !== 10) {
      setErr("Enter your name and a valid 10-digit mobile number.");
      return;
    }
    setErr("");

    const finalData = { ...f };
    fields.forEach(([key, label, type, options]) => {
      if (options && !finalData[key]) {
        finalData[key] = options[0];
      }
    });

    const r = {
      ...finalData,
      id: uid("RQ"),
      type: tab,
      status: "New",
      t: new Date().toISOString(),
    };

    try {
      const res = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "req", data: r, hp }),
      });
      const data = await res.json();
      r.id = data.id || r.id;
      setDone(r);
    } catch {
      setDone(r);
    }
  };

  if (done) {
    const waUrl = `/go/whatsapp?ref=${done.id}&topic=request&text=${encodeURIComponent(`Hello Dream Solutions,\n${msg(done)}`)}`;
    const mailUrl = `mailto:${CO.email}?subject=${encodeURIComponent("Service Request: " + tab + " (" + done.id + ")")}&body=${encodeURIComponent(msg(done))}`;

    return (
      <div className="hud">
        <span className="tag">REQUEST RECORDED · {done.id}</span>
        <h3>Request received</h3>
        <p className="l">
          Your details have been submitted directly to Dream Solutions operations. We will review and reach out
          promptly.
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "16px 0" }}>
          <a
            className="btn wa"
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44 }}
          >
            <Icons.WhatsApp /> Connect on WhatsApp
          </a>
          <a className="btn o" href={mailUrl} style={{ minHeight: 44 }}>
            Send by Email
          </a>
          <button
            className="btn o"
            onClick={() => {
              setDone(null);
              set({});
            }}
            style={{ minHeight: 44 }}
          >
            Submit Another Request
          </button>
        </div>

        <pre style={{ marginTop: 14 }}>{msg(done)}</pre>
      </div>
    );
  }

  return (
    <div>
      <div className="tabs" role="tablist">
        {Object.keys(T).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={k === tab}
            className={k === tab ? "on" : ""}
            onClick={() => {
              setTab(k);
              set({});
              setErr("");
            }}
          >
            {k}
          </button>
        ))}
      </div>

      <div className="hud">
        {/* Honeypot trap */}
        <input
          type="text"
          name="website"
          value={hp}
          onChange={(e) => setHp(e.target.value)}
          style={{ display: "none" }}
          tabIndex={-1}
          autoComplete="off"
        />

        <div className="fg">
          {fields.map(([k, l, t, o]) => (
            <F key={tab + k} full={t === "area"} l={l} v={f[k] || (o ? o[0] : "")} s={u(k)} t={t || "text"} o={o} />
          ))}
        </div>

        {err && <p style={{ color: "var(--r)", marginTop: 10 }}>{err}</p>}
        <button className="btn" onClick={go} style={{ minHeight: 44, marginTop: 12 }}>
          Submit Request
        </button>
        <p className="l mono" style={{ fontSize: 13, marginTop: 14 }}>
          Prefer email? Write directly to <a href={"mailto:" + CO.email}>{CO.email}</a>
        </p>
      </div>
    </div>
  );
}
