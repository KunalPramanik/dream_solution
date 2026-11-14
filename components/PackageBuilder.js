"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Cal from "./Cal";
import { F, Icons } from "./UI";
import { uid, useForm } from "../lib/store";
import {
  CO,
  ITEMS,
  BRANDS,
  CAMERA_BRANDS,
  IT_BRANDS,
  FIRE_SAFETY_BRANDS,
  STORAGE_BRANDS,
  CAMERA_RESOLUTIONS,
  MEMORY_CARDS,
  IT_CONFIG_OPTIONS,
  ELEC_PER_CAM,
  DEPOSIT_PCT,
  ADVANCE_PCT,
  SERVICES,
} from "../lib/data";
import { daysBetween } from "../lib/time";

const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function PackageBuilder() {
  const searchParams = useSearchParams();

  const [av, setAv] = useState({ total: 16, booked: {} });
  useEffect(() => {
    fetch("/api/public")
      .then((r) => r.json())
      .then(setAv)
      .catch(() => {});
  }, []);

  const [c, u] = useForm({
    name: "",
    mobile: "",
    email: "",
    loc: "",
    own: "",
    hp: "",
    projectType: "General Commercial / Residential",
  });

  const [mode, setMode] = useState("Rent");
  const [scale, setScale] = useState("Single");
  const [rec, setRec] = useState("NVR");
  const [brand, setBrand] = useState("CP Plus");
  const [cameraMp, setCameraMp] = useState("4MP");
  const [memCard, setMemCard] = useState("None");
  const [elec, setElec] = useState("With electrician");
  const [itBrand, setItBrand] = useState("HP");
  const [fireBrand, setFireBrand] = useState("Agni");
  const [eqCategory, setEqCategory] = useState("all");

  // Helper classification for 3D equipment boxes
  const getItemMeta = (k) => {
    if (["cam", "rec", "hdd", "monitor"].includes(k)) {
      return {
        cat: "cctv",
        badge: "[SURVEILLANCE]",
        color: "var(--a)",
        desc: "High-definition optical capture & continuous multi-channel local recording.",
      };
    }
    if (["laptop", "desktop", "printer"].includes(k)) {
      return {
        cat: "it",
        badge: "[COMPUTING / IT]",
        color: "var(--b)",
        desc: "Workstation for multi-screen surveillance streaming, monitoring & official data entry.",
      };
    }
    if (["smoke", "heat", "mcp", "panel", "hooter", "gas", "pa"].includes(k)) {
      return {
        cat: "fire",
        badge: "[FIRE SAFETY]",
        color: "var(--r)",
        desc: "Government & WBFS compliant fire detection, strobe alarm, and safety notification.",
      };
    }
    return {
      cat: "power",
      badge: "[POWER / INFRA]",
      color: "var(--g)",
      desc: "Uninterrupted power backup, weatherproof enclosures, and certified cabling.",
    };
  };

  // IT Hardware Config State
  const [itConfig, setItConfig] = useState({
    processor: "Intel Core i5 (Recommended for NVR & Webcasting)",
    ram: "16 GB DDR4/DDR5 (Recommended for 16-Ch Webcasting)",
    storage: "512 GB High-Speed NVMe SSD (Recommended)",
    gpu: "Integrated UHD / Radeon Graphics",
    os: "Windows 11 Pro 64-bit",
    purpose: "CCTV Control Room Live Multi-Screen Monitoring",
  });

  const [q, setQ] = useState({
    cam: 4,
    rec: 1,
    hdd: 1,
    monitor: 1,
    ups: 0,
    box: 0,
    laptop: 0,
    desktop: 0,
    printer: 0,
    smoke: 0,
    heat: 0,
    mcp: 0,
    panel: 0,
    hooter: 0,
    gas: 0,
    pa: 0,
  });

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [done, setDone] = useState(null);
  const [err, setErr] = useState("");
  const [payStatus, setPayStatus] = useState("");
  const [paying, setPaying] = useState(false);
  const [prefilledService, setPrefilledService] = useState(null);

  // Parse URL query parameters to auto-select fields
  useEffect(() => {
    if (!searchParams) return;

    const sParam = searchParams.get("service");
    const modeParam = searchParams.get("mode");
    const scaleParam = searchParams.get("scale");
    const recParam = searchParams.get("rec");
    const mpParam = searchParams.get("mp");
    const brandParam = searchParams.get("brand");
    const camParam = searchParams.get("cam");
    const laptopParam = searchParams.get("laptop");
    const desktopParam = searchParams.get("desktop");

    if (modeParam && ["Rent", "Permanent"].includes(modeParam)) setMode(modeParam);
    if (scaleParam && ["Single", "Bulk"].includes(scaleParam)) setScale(scaleParam);
    if (recParam) {
      if (recParam.toLowerCase().includes("wifi")) setRec("WiFi cameras (no recorder)");
      else if (recParam.toLowerCase() === "dvr") setRec("DVR");
      else setRec("NVR");
    }
    if (mpParam && CAMERA_RESOLUTIONS.some((r) => r.mp.toLowerCase() === mpParam.toLowerCase())) {
      setCameraMp(mpParam.toUpperCase());
    }
    if (brandParam && BRANDS.some((b) => b.toLowerCase() === brandParam.toLowerCase())) {
      const match = BRANDS.find((b) => b.toLowerCase() === brandParam.toLowerCase());
      if (match) setBrand(match);
    }

    if (sParam) {
      const srv = SERVICES.find((s) => s.id === sParam || s.t.toLowerCase().includes(sParam.toLowerCase()));
      if (srv) {
        setPrefilledService(srv.t);
        if (srv.defaultMode) setMode(srv.defaultMode);
        if (srv.defaultScale) setScale(srv.defaultScale);
        if (srv.defaultSys) setRec(srv.defaultSys);
        if (srv.defaultMp) setCameraMp(srv.defaultMp);

        if (sParam === "election-surveillance") {
          u("projectType")({ target: { value: "Election Surveillance (All India)" } });
          setQ((prev) => ({ ...prev, cam: 16, rec: 2, monitor: 2, ups: 2, laptop: 1 }));
          setBrand("CP Plus");
        } else if (sParam === "exam-surveillance") {
          u("projectType")({ target: { value: "Exam CCTV & Webcasting (West Bengal & Pan-India)" } });
          setQ((prev) => ({ ...prev, cam: 24, rec: 2, monitor: 2, ups: 2, laptop: 2 }));
          setBrand("CP Plus");
          setCameraMp("5MP");
        } else if (sParam === "it-rental") {
          u("projectType")({ target: { value: "IT Hardware Rental" } });
          setQ((prev) => ({ ...prev, cam: 0, rec: 0, hdd: 0, laptop: 4, desktop: 2, printer: 1, monitor: 2 }));
        } else if (sParam === "factory-industrial") {
          u("projectType")({ target: { value: "Factory & Heavy Industrial" } });
          setQ((prev) => ({ ...prev, cam: 8, rec: 1, hdd: 2, monitor: 1, ups: 1, box: 2 }));
          setBrand("Hikvision");
          setCameraMp("5MP");
        } else if (sParam === "home-installation") {
          u("projectType")({ target: { value: "Residential Home / Villa" } });
          setQ((prev) => ({ ...prev, cam: 4, rec: 1, hdd: 1, box: 1 }));
          setBrand("TrueView");
          setCameraMp("4MP");
        } else if (sParam === "puja-event") {
          u("projectType")({ target: { value: "Puja Pandal & Cultural Mela" } });
          setQ((prev) => ({ ...prev, cam: 8, rec: 1, monitor: 2, ups: 1 }));
        }
      }
    }

    if (camParam) setQ((prev) => ({ ...prev, cam: Math.max(0, parseInt(camParam, 10) || 0) }));
    if (laptopParam) setQ((prev) => ({ ...prev, laptop: Math.max(0, parseInt(laptopParam, 10) || 0) }));
    if (desktopParam) setQ((prev) => ({ ...prev, desktop: Math.max(0, parseInt(desktopParam, 10) || 0) }));
  }, [searchParams]);

  const total = av.total || 16;
  const booked = av.booked || {};

  const days = mode === "Rent" && from ? daysBetween(from, to) : 1;
  const wifi = rec === "WiFi cameras (no recorder)";
  const eff = (k) => (wifi && (k === "rec" || k === "hdd") ? 0 : q[k] || 0);

  // Dynamic rates & active brands configured by Owner
  const effectiveItems = ITEMS.map((i) => ({
    ...i,
    rent: av.customRates?.[i.k]?.rent ?? i.rent,
    buy: av.customRates?.[i.k]?.buy ?? i.buy,
  }));

  const availableCameraBrands = av.activeBrands?.cctv?.length ? av.activeBrands.cctv : CAMERA_BRANDS;
  const availableItBrands = av.activeBrands?.it?.length ? av.activeBrands.it : IT_BRANDS;
  const availableFireBrands = av.activeBrands?.fire?.length ? av.activeBrands.fire : FIRE_SAFETY_BRANDS;
  const availableStorageBrands = av.activeBrands?.storage?.length ? av.activeBrands.storage : STORAGE_BRANDS;

  // Calculate hardware lines
  const lines = effectiveItems.map((i) => ({
    l: i.k === "cam" ? `${i.l} [${cameraMp} · ${brand}]` : i.l,
    n: eff(i.k),
    a: eff(i.k) * (mode === "Rent" ? i.rent * days : i.buy),
  })).filter((x) => x.n > 0);

  // Add memory card line if chosen
  const selectedMem = MEMORY_CARDS.find((m) => m.size === memCard) || MEMORY_CARDS[0];
  if (selectedMem && selectedMem.size !== "None") {
    const memQty = q.cam > 0 ? q.cam : 1;
    const memPrice = mode === "Rent" ? selectedMem.rent * days : selectedMem.buy;
    lines.push({
      l: `Memory Card: ${selectedMem.label}`,
      n: memQty,
      a: memPrice * memQty,
    });
  }

  const elecFee = elec === "With electrician" ? (q.cam || 0) * ELEC_PER_CAM : 0;
  const sub = lines.reduce((s, x) => s + x.a, 0) + elecFee;
  const dep = mode === "Rent" ? (sub * DEPOSIT_PCT) / 100 : 0;
  const adv = (sub * ADVANCE_PCT) / 100;

  // Calculate minimum available cameras across selected dates in IST
  let free = total;
  if (mode === "Rent" && from) {
    const d1 = new Date(from + "T00:00:00+05:30");
    const d2 = new Date((to || from) + "T00:00:00+05:30");
    for (let d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().slice(0, 10);
      free = Math.min(free, total - (booked[k] || 0));
    }
  }
  const short = mode === "Rent" && from && (q.cam || 0) > free;

  const currentResolutionInfo =
    CAMERA_RESOLUTIONS.find((r) => r.mp === cameraMp) || CAMERA_RESOLUTIONS[2];

  const itRequired = (q.laptop || 0) > 0 || (q.desktop || 0) > 0;

  const summary = (b) => {
    let out = `Booking ${b.id}\nMode: ${b.mode} (${b.scale})\nBrand: ${b.brand} | Resolution: ${b.cameraMp}\nSystem: ${b.rec}\nProject Type: ${b.projectType || "General"}\n`;
    if (b.memCard && b.memCard !== "None") out += `Memory Card: ${b.memCard}\n`;
    if (b.itBrand && (b.q.laptop > 0 || b.q.desktop > 0)) out += `IT Hardware Brand: ${b.itBrand}\n`;
    if (b.fireBrand && (b.q.smoke > 0 || b.q.heat > 0 || b.q.panel > 0)) out += `Fire Safety Brand: ${b.fireBrand}\n`;
    if (b.itConfig && (b.q.laptop > 0 || b.q.desktop > 0)) {
      out += `IT Specs: ${b.itConfig.processor}, ${b.itConfig.ram}, ${b.itConfig.storage}, GPU: ${b.itConfig.gpu}, OS: ${b.itConfig.os}, Purpose: ${b.itConfig.purpose}\n`;
    }
    out += `Items: ${lines.map((x) => x.n + " x " + x.l).join(", ")}\nElectrician: ${b.elec}\nDates: ${b.from || "-"} to ${b.to || "-"}\nLocation: ${b.loc || "-"}\nOwn equipment: ${b.own || "-"}\nEstimate: ${inr(b.sub)} | Deposit: ${inr(b.dep)} | Advance: ${inr(b.adv)}`;
    return out;
  };

  const go = async () => {
    if (!c.name.trim() || c.mobile.replace(/\D/g, "").length !== 10) {
      setErr("Enter your name and a valid 10-digit mobile number.");
      return;
    }
    if (mode === "Rent" && !from) {
      setErr("Please pick rental dates on the calendar.");
      return;
    }
    setErr("");

    const b = {
      id: uid("BK"),
      name: c.name.trim(),
      mobile: c.mobile.replace(/\D/g, "").slice(-10),
      email: c.email.trim(),
      loc: c.loc,
      own: c.own,
      mode,
      scale,
      rec,
      brand,
      itBrand,
      fireBrand,
      cameraMp,
      memCard,
      itConfig: itRequired ? { ...itConfig, brand: itBrand } : null,
      projectType: c.projectType,
      elec,
      q: { ...q },
      from,
      to,
      sub,
      dep,
      adv,
      status: "New",
      t: new Date().toISOString(),
    };

    try {
      const r = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "book", data: b, hp: c.hp }),
      }).then((x) => x.json());
      b.id = r.id || b.id;
      setDone(b);
    } catch {
      setDone(b);
    }
  };

  const payAdvance = async (b) => {
    setPaying(true);
    setPayStatus("Connecting to payment service...");
    try {
      const r = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: b.adv,
          ref: b.id,
          customerName: b.name,
          customerMobile: b.mobile,
        }),
      }).then((res) => res.json());

      if (r.demo) {
        setPayStatus(
          `Demo mode: Order ${r.ref} advance ${inr(r.amount)}. Live payments require Razorpay credentials in .env.local.`
        );
      } else if (r.id) {
        setPayStatus(`Order generated: ${r.id}. Initializing payment window...`);
        if (typeof window !== "undefined" && window.Razorpay) {
          const rzp = new window.Razorpay({
            key: r.keyId,
            amount: r.amount,
            currency: r.currency,
            name: CO.name,
            description: `Advance for Booking ${b.id}`,
            order_id: r.id,
            handler: async (resp) => {
              const v = await fetch("/api/pay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...resp, ref: b.id }),
              }).then((res) => res.json());
              if (v.ok) {
                setPayStatus("Advance payment successful! Your booking is confirmed.");
              }
            },
            prefill: { name: b.name, contact: b.mobile, email: b.email },
            theme: { color: "#00e5ff" },
          });
          rzp.open();
        } else {
          setPayStatus(`Order created (${r.id}). Razorpay checkout ready.`);
        }
      } else {
        setPayStatus(r.error || "Payment gateway temporarily unavailable.");
      }
    } catch {
      setPayStatus("Payment connection error. Please try again or pay after delivery.");
    } finally {
      setPaying(false);
    }
  };

  if (done) {
    const waUrl = `/go/whatsapp?ref=${done.id}&topic=booking&text=${encodeURIComponent(`Hello Dream Solutions,\n${summary(done)}`)}`;
    const mailUrl = `mailto:${CO.email}?subject=${encodeURIComponent("Booking " + done.id)}&body=${encodeURIComponent(summary(done))}`;

    return (
      <div className="hud">
        <span className="tag">BOOKING RECORDED · {done.id}</span>
        <h3>Thank you, {done.name}!</h3>
        <p className="l">
          Estimated total: <b>{inr(done.sub)}</b>. Refundable security deposit: <b>{inr(done.dep)}</b>. Advance to confirm:{" "}
          <b>{inr(done.adv)}</b>.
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
          <button className="btn" onClick={() => payAdvance(done)} disabled={paying} style={{ minHeight: 44 }}>
            {paying ? "Connecting..." : "Pay Advance Online"}
          </button>
        </div>

        {payStatus && (
          <p
            className="mono"
            style={{ background: "rgba(0,229,255,0.08)", padding: 12, border: "1px solid var(--line)" }}
          >
            {payStatus}
          </p>
        )}

        <pre style={{ marginTop: 16 }}>{summary(done)}</pre>
      </div>
    );
  }

  return (
    <div className="hud">
      {prefilledService && (
        <div
          style={{
            background: "rgba(0, 229, 255, 0.12)",
            border: "1px solid var(--a)",
            padding: "10px 14px",
            marginBottom: 16,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <span style={{ fontSize: 13, color: "var(--fg)" }}>
            ⚡ Pre-filled from Service: <b style={{ color: "var(--a)" }}>{prefilledService}</b>. You can customize any
            field below.
          </span>
          <button
            type="button"
            className="btn o"
            style={{ fontSize: 11, padding: "4px 8px", minHeight: 28, margin: 0 }}
            onClick={() => setPrefilledService(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* CORE SPECIFICATIONS */}
      <div className="fg">
        <F l="Mode" v={mode} s={setMode} o={["Rent", "Permanent"]} />
        <F l="Quantity type" v={scale} s={setScale} o={["Single", "Bulk"]} />
        <F
          l="Project / Scope Type"
          v={c.projectType}
          s={u("projectType")}
          o={[
            "General Commercial / Residential",
            "Election Surveillance (All India)",
            "Exam CCTV & Webcasting (West Bengal & Pan-India)",
            "Factory & Heavy Industrial",
            "Puja Pandal & Cultural Mela",
            "IT Hardware Rental",
          ]}
        />
        <F l="Camera Brand" v={brand} s={setBrand} o={availableCameraBrands} />
        {(q.laptop > 0 || q.desktop > 0) && (
          <F l="Computer / IT Brand" v={itBrand} s={setItBrand} o={availableItBrands} />
        )}
        {(q.smoke > 0 || q.heat > 0 || q.panel > 0 || q.mcp > 0 || q.hooter > 0) && (
          <F l="Fire & Safety Brand" v={fireBrand} s={setFireBrand} o={availableFireBrands} />
        )}
        <F
          l="Camera Resolution (Megapixel)"
          v={cameraMp}
          s={setCameraMp}
          o={CAMERA_RESOLUTIONS.map((r) => r.mp)}
        />
        <F l="Recorder System" v={rec} s={setRec} o={["NVR", "DVR", "WiFi cameras (no recorder)"]} />
        <F
          l="Memory Card Option"
          v={memCard}
          s={setMemCard}
          o={MEMORY_CARDS.map((m) => m.size)}
        />
        <F l="Electrician Support" v={elec} s={setElec} o={["With electrician", "Without electrician"]} />
      </div>

      {/* Resolution Explanation Callout */}
      <div
        style={{
          marginTop: 12,
          padding: "10px 14px",
          background: "rgba(255, 255, 255, 0.03)",
          borderLeft: "3px solid var(--a)",
          fontSize: 13,
        }}
      >
        <span style={{ color: "var(--a)", fontWeight: 600 }}>{currentResolutionInfo.label}</span>:{" "}
        <span style={{ color: "var(--fg)" }}>{currentResolutionInfo.details}</span>{" "}
        <span style={{ color: "var(--mut)" }}>
          (Best for: {currentResolutionInfo.bestFor} · Lens: {currentResolutionInfo.lens})
        </span>
      </div>

      {/* HARDWARE SPECIFICATIONS & 3D QUANTITY CARDS */}
      <div style={{ marginTop: 28, marginBottom: 12 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 14 }}>
          <div>
            <h4 style={{ margin: "0 0 4px", fontSize: 18, color: "var(--fg)" }}>Hardware Configuration & Inventory Allocation</h4>
            <span style={{ fontSize: 12, color: "var(--mut)" }}>
              Customize quantities across all equipment categories with instant rate calculation
            </span>
          </div>

          {/* Category Filter Switcher */}
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", background: "rgba(0,0,0,0.3)", padding: 3, borderRadius: 6, border: "1px solid var(--line)" }}>
            {[
              { id: "all", label: "All Items" },
              { id: "cctv", label: "CCTV & Optics" },
              { id: "it", label: "IT & Computing" },
              { id: "fire", label: "Fire & Safety" },
              { id: "power", label: "Power & Cables" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setEqCategory(cat.id)}
                style={{
                  padding: "6px 12px",
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  background: eqCategory === cat.id ? "rgba(0, 229, 255, 0.2)" : "transparent",
                  color: eqCategory === cat.id ? "var(--a)" : "var(--mut)",
                  border: eqCategory === cat.id ? "1px solid var(--a)" : "1px solid transparent",
                  borderRadius: 4,
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Glassmorphic Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: 16,
          }}
        >
          {effectiveItems
            .filter((i) => eqCategory === "all" || getItemMeta(i.k).cat === eqCategory)
            .map((i) => {
              const meta = getItemMeta(i.k);
              const qty = q[i.k] || 0;
              const isSelected = qty > 0;
              const title = i.k === "cam" ? `Cameras (${cameraMp} · ${brand})` : i.l;

              return (
                <div
                  key={i.k}
                  style={{
                    background: isSelected ? "rgba(10, 24, 38, 0.9)" : "rgba(8, 16, 26, 0.72)",
                    backdropFilter: "blur(14px)",
                    WebkitBackdropFilter: "blur(14px)",
                    border: isSelected ? `1px solid ${meta.color}` : "1px solid rgba(0, 229, 255, 0.16)",
                    borderRadius: 8,
                    padding: "16px 16px 14px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    minHeight: 200,
                    boxShadow: isSelected
                      ? `0 12px 30px -4px ${meta.color}25, inset 0 1px 0 rgba(255,255,255,0.12)`
                      : "0 6px 18px rgba(0, 0, 0, 0.4)",
                    transition: "transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s, box-shadow 0.2s",
                    position: "relative",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-4px) perspective(600px) rotateX(1deg)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "none";
                  }}
                >
                  {/* Top Header: Badge & Status */}
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                      <span
                        className="mono"
                        style={{
                          fontSize: 9,
                          letterSpacing: "1px",
                          color: meta.color,
                          fontWeight: 700,
                          background: `${meta.color}15`,
                          padding: "2px 6px",
                          borderRadius: 3,
                          border: `1px solid ${meta.color}35`,
                        }}
                      >
                        {meta.badge}
                      </span>
                      {isSelected && (
                        <span
                          className="mono"
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "var(--fg)",
                            background: `${meta.color}30`,
                            padding: "2px 8px",
                            borderRadius: 10,
                          }}
                        >
                          x{qty} SELECTED
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: "var(--fg)",
                        lineHeight: 1.35,
                        marginBottom: 6,
                      }}
                    >
                      {title}
                    </div>

                    {/* Description */}
                    <p
                      style={{
                        fontSize: 11,
                        color: "var(--mut)",
                        margin: "0 0 10px",
                        lineHeight: 1.45,
                      }}
                    >
                      {meta.desc}
                    </p>

                    {/* Price rates */}
                    <div
                      className="mono"
                      style={{
                        fontSize: 11,
                        color: "var(--fg)",
                        marginBottom: 12,
                        background: "rgba(0,0,0,0.25)",
                        padding: "4px 8px",
                        borderRadius: 4,
                        display: "inline-block",
                      }}
                    >
                      Rent: <b style={{ color: "var(--a)" }}>{inr(i.rent)}/day</b> · Sale: <b style={{ color: "var(--b)" }}>{inr(i.buy)}</b>
                    </div>
                  </div>

                  {/* Bottom Counter Row (Fixed to Bottom across all cards) */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                      paddingTop: 10,
                      marginTop: 6,
                    }}
                  >
                    <span style={{ fontSize: 11, color: "var(--mut)", textTransform: "uppercase" }}>Quantity</span>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => setQ({ ...q, [i.k]: Math.max(0, qty - 1) })}
                        style={{
                          width: 32,
                          height: 32,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(255, 255, 255, 0.06)",
                          border: "1px solid rgba(255, 255, 255, 0.15)",
                          color: "var(--fg)",
                          fontSize: 16,
                          fontWeight: 700,
                          borderRadius: 4,
                          cursor: "pointer",
                        }}
                      >
                        -
                      </button>

                      <input
                        type="number"
                        min="0"
                        value={qty}
                        onChange={(e) => setQ({ ...q, [i.k]: Math.max(0, +e.target.value || 0) })}
                        style={{
                          width: 54,
                          height: 32,
                          textAlign: "center",
                          fontSize: 14,
                          fontWeight: 700,
                          padding: "2px 4px",
                          background: "var(--card-solid)",
                          border: isSelected ? `1px solid ${meta.color}` : "1px solid var(--line)",
                          borderRadius: 4,
                          color: "var(--fg)",
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => setQ({ ...q, [i.k]: qty + 1 })}
                        style={{
                          width: 32,
                          height: 32,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: "rgba(0, 229, 255, 0.12)",
                          border: "1px solid var(--a)",
                          color: "var(--a)",
                          fontSize: 16,
                          fontWeight: 700,
                          borderRadius: 4,
                          cursor: "pointer",
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* DYNAMIC IT HARDWARE SPECIFICATION PANEL */}
      {itRequired && (
        <div
          className="hud"
          style={{
            marginTop: 20,
            background: "rgba(0, 229, 255, 0.04)",
            border: "1px solid var(--line)",
            padding: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span className="tag">IT HARDWARE CONFIGURATION</span>
            <span style={{ fontSize: 12, color: "var(--mut)" }}>
              Customized specifications for {q.laptop > 0 ? `${q.laptop} Laptop(s)` : ""}{" "}
              {q.desktop > 0 ? `${q.desktop} Desktop(s)` : ""}
            </span>
          </div>

          <div className="fg">
            <F
              l="Processor (CPU)"
              v={itConfig.processor}
              s={(val) => setItConfig({ ...itConfig, processor: val })}
              o={IT_CONFIG_OPTIONS.processors}
            />
            <F
              l="Memory (RAM)"
              v={itConfig.ram}
              s={(val) => setItConfig({ ...itConfig, ram: val })}
              o={IT_CONFIG_OPTIONS.rams}
            />
            <F
              l="Storage (SSD / Drive)"
              v={itConfig.storage}
              s={(val) => setItConfig({ ...itConfig, storage: val })}
              o={IT_CONFIG_OPTIONS.storages}
            />
            <F
              l="Dedicated Graphics (GPU)"
              v={itConfig.gpu}
              s={(val) => setItConfig({ ...itConfig, gpu: val })}
              o={IT_CONFIG_OPTIONS.gpus}
            />
            <F
              l="Operating System"
              v={itConfig.os}
              s={(val) => setItConfig({ ...itConfig, os: val })}
              o={IT_CONFIG_OPTIONS.oses}
            />
            <F
              l="Primary Purpose / Deployment"
              v={itConfig.purpose}
              s={(val) => setItConfig({ ...itConfig, purpose: val })}
              o={IT_CONFIG_OPTIONS.purposes}
            />
          </div>
        </div>
      )}

      {scale === "Bulk" && (
        <p className="mono" style={{ marginTop: 12, color: "var(--b)" }}>
          Notice: For bulk requirements across multiple exam venues, polling booths, or factory blocks, our team provides custom tiered discounts.
        </p>
      )}

      {mode === "Rent" && (
        <>
          <h3 style={{ marginTop: 24, fontSize: 18 }}>Pick Rental Dates (Live camera availability shown)</h3>
          <Cal
            from={from}
            to={to}
            booked={booked}
            total={total}
            onPick={(a, b) => {
              setFrom(a);
              setTo(b);
            }}
          />
          {short && (
            <p style={{ color: "var(--r)", marginTop: 8 }}>
              Note: Only {free} cameras currently uncommitted on these dates. We will allocate extra units from our regional warehouse upon review.
            </p>
          )}
        </>
      )}

      {/* CUSTOMER DETAILS & LOCATION */}
      <div className="fg" style={{ marginTop: 20 }}>
        {/* Honeypot field trap */}
        <input
          type="text"
          name="website"
          value={c.hp}
          onChange={u("hp")}
          style={{ display: "none" }}
          tabIndex={-1}
          autoComplete="off"
        />
        <F l="Your Name *" v={c.name} s={u("name")} ph="Full name of person or officer" />
        <F l="Mobile Number *" v={c.mobile} s={u("mobile")} t="tel" ph="10-digit mobile" />
        <F l="Email Address" v={c.email} s={u("email")} t="email" ph="name@example.com" />
        <F
          full
          l="Installation / Delivery Address (Purba Bardhaman, West Bengal, or Pan-India location)"
          v={c.loc}
          s={u("loc")}
          ph="School/College, Examination Center, Polling Booth, Factory, Town, PIN code"
        />
        <F
          full
          l="Customised: Customer's Own Equipment (Bring your own DVR, monitor, etc.)"
          v={c.own}
          s={u("own")}
          t="area"
          ph="List any existing equipment you already possess that you wish to integrate"
        />
      </div>

      <pre style={{ marginTop: 16 }}>
        {lines.map((x) => `${x.n} x ${x.l}: ${inr(x.a)}`).join("\n")}
        {elecFee ? `\nElectrician: ${inr(elecFee)}` : ""}
        {`\nEstimated Total: ${inr(sub)}${mode === "Rent" ? ` (${days} day${days > 1 ? "s" : ""})\nRefundable Security Deposit: ${inr(dep)}` : ""}\nAdvance to Confirm: ${inr(adv)}\n(All estimates subject to final site inspection)`}
      </pre>

      {err && <p style={{ color: "var(--r)", margin: "10px 0" }}>{err}</p>}
      <button className="btn" onClick={go} style={{ minHeight: 44, marginTop: 10 }}>
        Request Booking &amp; Estimate
      </button>
    </div>
  );
}
