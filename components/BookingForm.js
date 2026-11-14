"use client";
import { useState, useEffect } from "react";
import { CO, BRANDS } from "../lib/data";
import { Icons } from "./UI";

export default function BookingForm() {
  const [brandsList, setBrandsList] = useState(BRANDS);
  const [f, setF] = useState({
    n: "",
    m: "",
    e: "",
    s: "Camera rental",
    b: "Any",
    mp: "4MP (2K Quad HD)",
    q: "4",
    d1: "",
    d2: "",
    a: "",
    t: "",
    hp: "",
  });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [bookingId, setBookingId] = useState("");

  useEffect(() => {
    fetch("/api/public")
      .then((r) => r.json())
      .then((d) => {
        if (d?.activeBrands) {
          const list = [
            ...(d.activeBrands.cctv || []),
            ...(d.activeBrands.it || []),
            ...(d.activeBrands.fire || []),
            ...(d.activeBrands.storage || []),
          ];
          if (list.length) setBrandsList(list);
        }
      })
      .catch(() => {});
  }, []);

  const u = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const summaryText = `Service: ${f.s}\nBrand: ${f.b}\nResolution: ${f.mp}\nQuantity: ${f.q}\nDates: ${f.d1 || "-"} to ${f.d2 || "-"}\nLocation: ${f.a || "-"}\nNotes: ${f.t || "-"}`;
  const prefilledMsg = `Hello Dream Solutions,\n\nI would like to book a service.\nName: ${f.n || "-"}\n${summaryText}\n\nThank you.`;

  // WhatsApp button points exclusively to the secure server route
  const waUrl = `/go/whatsapp?ref=${bookingId || "BK"}&topic=booking&text=${encodeURIComponent(prefilledMsg)}`;
  const mailUrl = `mailto:${CO.email}?subject=${encodeURIComponent("Booking Inquiry: " + f.s)}&body=${encodeURIComponent(prefilledMsg)}`;

  const go = async () => {
    if (!f.n.trim() || f.m.replace(/\D/g, "").length !== 10) {
      setErr("Please enter your name and a valid 10-digit mobile number.");
      return;
    }
    setErr("");

    try {
      const res = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "req",
          hp: f.hp,
          data: {
            type: "Contact booking",
            name: f.n,
            mobile: f.m,
            email: f.e,
            issue: `${f.s} / ${f.b} (${f.mp}) x${f.q}`,
            addr: f.a,
            notes: f.t,
          },
        }),
      });
      const data = await res.json();
      if (data.id) setBookingId(data.id);
      setSent(true);
    } catch {
      setErr("Network error. Please try again or write directly to our email.");
    }
  };

  return (
    <div className="hud">
      {!sent ? (
        <>
          <form className="fg" onSubmit={(e) => e.preventDefault()}>
            {/* Honeypot field for bot protection */}
            <input
              type="text"
              name="website"
              value={f.hp}
              onChange={u("hp")}
              style={{ display: "none" }}
              tabIndex={-1}
              autoComplete="off"
            />
            <label>
              Name *<input value={f.n} onChange={u("n")} placeholder="Your name" required />
            </label>
            <label>
              Mobile *<input type="tel" value={f.m} onChange={u("m")} placeholder="10-digit mobile" required />
            </label>
            <label>
              Email<input type="email" value={f.e} onChange={u("e")} placeholder="your.email@example.com" />
            </label>
            <label>
              Service
              <select value={f.s} onChange={u("s")}>
                {[
                  "Camera rental",
                  "Election surveillance & webcasting (All India)",
                  "Exam CCTV surveillance & webcasting (West Bengal & Pan-India)",
                  "Permanent home installation",
                  "Factory & industrial installation",
                  "Puja / event rental",
                  "Fire alarm & smoke detection systems (Sale/Rent)",
                  "Highway naka & police checkpost surveillance",
                  "Laptop / desktop / IT hardware rental",
                  "Public address (PA) & emergency evacuation audio",
                  "CCTV repair, AMC & system overhaul",
                  "Website / app development",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Brand
              <select value={f.b} onChange={u("b")}>
                {["Any", ...brandsList].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Camera Resolution
              <select value={f.mp} onChange={u("mp")}>
                {[
                  "2MP (1080p Full HD)",
                  "3MP (2K Lite)",
                  "4MP (2K Quad HD)",
                  "5MP (Super HD - Exams & Elections)",
                  "8MP (4K Ultra HD)",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Quantity<input type="number" min="1" value={f.q} onChange={u("q")} />
            </label>
            <label>
              From<input type="date" value={f.d1} onChange={u("d1")} />
            </label>
            <label>
              To<input type="date" value={f.d2} onChange={u("d2")} />
            </label>
            <label className="full">
              Installation Location<input value={f.a} onChange={u("a")} placeholder="Town, district, examination center, or booth location" />
            </label>
            <label className="full">
              Specific Requirements / Notes<textarea rows={2} value={f.t} onChange={u("t")} placeholder="Camera placement, duration, live webcasting needs, or special gear" />
            </label>
          </form>
          {err && <p style={{ color: "var(--r)", marginTop: 8 }}>{err}</p>}
          <button className="btn" onClick={go} style={{ minHeight: 44 }}>
            Submit request
          </button>
          <p className="l mono" style={{ fontSize: 13, marginTop: 14 }}>
            Prefer email? Write to <a href={"mailto:" + CO.email}>{CO.email}</a>
          </p>
        </>
      ) : (
        <div>
          <span className="tag">REQUEST RECEIVED {bookingId ? `· ${bookingId}` : ""}</span>
          <h3>Thank you, {f.n}!</h3>
          <p className="l">
            Your request has been logged. Our team will review equipment availability and contact you shortly. You may also connect directly via WhatsApp or email.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, margin: "14px 0" }}>
            <a className="btn wa" href={waUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44 }}>
              <Icons.WhatsApp /> Connect on WhatsApp
            </a>
            <a className="btn o" href={mailUrl} style={{ minHeight: 44 }}>
              Send by Email
            </a>
            <button className="btn o" onClick={() => setSent(false)} style={{ minHeight: 44 }}>
              Edit Details
            </button>
          </div>
          <pre>{summaryText}</pre>
        </div>
      )}
    </div>
  );
}
