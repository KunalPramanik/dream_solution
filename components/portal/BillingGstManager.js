"use client";

import React, { useState, useEffect, useRef } from "react";
import { portalFetch } from "../../lib/api/portal-client.js";
import { Modal } from "../ui/Modal";
import { Field } from "../ui/Field";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";

const DOC_TYPES = [
  { value: "TAX_INVOICE", label: "Tax Invoice (GST)" },
  { value: "PROFORMA", label: "Proforma Invoice" },
  { value: "DELIVERY_CHALLAN", label: "Delivery Challan" },
  { value: "QUOTATION", label: "Standard Quotation" },
  { value: "TENDER_QUOTATION", label: "Govt / Election Tender Quotation (BOQ)" },
  { value: "CUSTOM_BILL", label: "Custom Bill / Receipt" },
];

const DOC_TITLE_MAP = {
  TAX_INVOICE: "TAX INVOICE",
  PROFORMA: "PROFORMA INVOICE",
  DELIVERY_CHALLAN: "DELIVERY CHALLAN",
  QUOTATION: "QUOTATION",
  TENDER_QUOTATION: "TENDER QUOTATION / BOQ",
  CUSTOM_BILL: "BILL / RECEIPT",
};

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function openPrintablePdf(doc) {
  const title = DOC_TITLE_MAP[doc.documentType] || String(doc.documentType || "DOCUMENT").toUpperCase();
  const rowsHtml = (doc.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${escapeHtml(it.description)}</td>
        <td style="text-align:center;">${escapeHtml(it.hsnSac || "998525")}</td>
        <td style="text-align:center;">${Number(it.quantity || 0)} ${escapeHtml(it.unit || "Nos")}</td>
        <td style="text-align:right;">₹${Number(it.rateRupees || 0).toFixed(2)}</td>
        <td style="text-align:center;">${Number(it.gstPercent || 0)}%</td>
        <td style="text-align:right;font-weight:600;">₹${Number(it.totalRupees || 0).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  const customFieldsHtml = (doc.customFields || []).length
    ? `<div style="margin:12px 0;padding:10px;border:1px solid #cbd5e1;border-radius:6px;background:#f8fafc;display:grid;grid-template-columns:repeat(2,1fr);gap:6px 16px;font-size:12px;">
        ${(doc.customFields || [])
          .map((cf) => `<div><strong>${escapeHtml(cf.label)}:</strong> ${escapeHtml(cf.value)}</div>`)
          .join("")}
      </div>`
    : "";

  const stampSvg = doc.includeStamp
    ? doc.customStampDataUrl
      ? `<img src="${doc.customStampDataUrl}" alt="Company Stamp" style="max-width:110px;max-height:110px;object-fit:contain;display:block;margin:0 auto 4px;" />`
      : `<svg width="108" height="108" viewBox="0 0 120 120" style="display:block;margin:0 auto 4px;">
        <circle cx="60" cy="60" r="54" fill="none" stroke="#0f766e" stroke-width="3"/>
        <circle cx="60" cy="60" r="46" fill="none" stroke="#0f766e" stroke-width="1.2" stroke-dasharray="3 2"/>
        <text x="60" y="38" text-anchor="middle" font-size="9" font-weight="700" fill="#0f766e">M/S DREAM SOLUTIONS</text>
        <text x="60" y="63" text-anchor="middle" font-size="10" font-weight="800" fill="#0f766e">AUTHORIZED</text>
        <text x="60" y="77" text-anchor="middle" font-size="8" font-weight="700" fill="#0f766e">PURBA BARDHAMAN</text>
        <text x="60" y="92" text-anchor="middle" font-size="7.5" fill="#0f766e">WB • INDIA</text>
      </svg>`
    : "";

  const signatureHtml = doc.includeSignature
    ? doc.customSignatureDataUrl
      ? `<img src="${doc.customSignatureDataUrl}" alt="Signature" style="max-width:160px;max-height:56px;object-fit:contain;display:block;margin:4px auto;" />`
      : `<div style="font-family:'Brush Script MT',cursive,serif;font-size:22px;color:#0f172a;margin:6px 0 2px;">${escapeHtml(doc.signatoryName || "Gopal Chakraborty")}</div>`
    : `<div style="height:28px;"></div>`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(doc.documentNumber)} - ${escapeHtml(title)}</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0f172a; margin: 24px; }
    .header { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid #0f766e; padding-bottom:14px; margin-bottom:16px; }
    .badge { background:#0f766e; color:#fff; padding:6px 14px; border-radius:6px; font-weight:700; font-size:13px; letter-spacing:0.06em; }
    table { width:100%; border-collapse:collapse; margin-top:14px; font-size:12px; }
    th, td { border:1px solid #cbd5e1; padding:8px; }
    th { background:#f1f5f9; text-align:left; font-size:11px; text-transform:uppercase; }
    .totals { width:300px; margin-left:auto; margin-top:14px; font-size:13px; }
    .totals div { display:flex; justify-content:space-between; padding:4px 0; }
    .grand { border-top:2px solid #0f172a; font-weight:800; font-size:15px; padding-top:6px !important; }
    .footer { display:flex; justify-content:space-between; align-items:flex-end; margin-top:32px; padding-top:16px; border-top:1px solid #cbd5e1; font-size:11px; }
    @media print { body { margin: 12mm; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1 style="margin:0;font-size:20px;color:#0f766e;">M/S DREAM SOLUTIONS</h1>
      <div style="font-size:12px;color:#334155;margin-top:4px;">CCTV Rental, Election Webcasting, Permanent Surveillance &amp; IT Infrastructure</div>
      <div style="font-size:11px;color:#475569;margin-top:2px;">Kasthasali, Purbasthali, Purba Bardhaman, West Bengal - 713513</div>
      <div style="font-size:11px;color:#475569;">GSTIN: ${escapeHtml(doc.company?.gstin || "19AAAFD1234A1Z5")} • Email: dreamsolution97@gmail.com</div>
    </div>
    <div style="text-align:right;">
      <div class="badge">${escapeHtml(title)}</div>
      <div style="font-size:13px;font-weight:700;margin-top:8px;">No: ${escapeHtml(doc.documentNumber)}</div>
      <div style="font-size:12px;color:#475569;">Date: ${escapeHtml(doc.documentDate)}</div>
      ${doc.dueDate ? `<div style="font-size:12px;color:#475569;">Valid/Due: ${escapeHtml(doc.dueDate)}</div>` : ""}
      ${doc.tenderRef ? `<div style="font-size:12px;color:#0f766e;font-weight:600;">Tender/Memo: ${escapeHtml(doc.tenderRef)}</div>` : ""}
    </div>
  </div>

  <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;font-size:12px;margin-bottom:10px;">
    <div style="padding:10px;border:1px solid #cbd5e1;border-radius:6px;">
      <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Bill To / Department</div>
      <div style="font-size:14px;font-weight:700;margin-top:3px;">${escapeHtml(doc.clientName)}</div>
      ${doc.billingAddress ? `<div style="color:#334155;margin-top:2px;">${escapeHtml(doc.billingAddress)}</div>` : ""}
      ${doc.clientGstin ? `<div style="margin-top:2px;"><strong>GSTIN:</strong> ${escapeHtml(doc.clientGstin)}</div>` : ""}
      ${doc.clientPhone ? `<div><strong>Phone:</strong> ${escapeHtml(doc.clientPhone)}</div>` : ""}
    </div>
    <div style="padding:10px;border:1px solid #cbd5e1;border-radius:6px;">
      <div style="font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700;">Document Reference</div>
      <div><strong>Place of Supply:</strong> ${escapeHtml(doc.placeOfSupply || "19 (West Bengal)")}</div>
      ${doc.referenceNo ? `<div><strong>PO / Work Order Ref:</strong> ${escapeHtml(doc.referenceNo)}</div>` : ""}
      ${doc.notes ? `<div style="margin-top:4px;color:#334155;">${escapeHtml(doc.notes)}</div>` : ""}
    </div>
  </div>

  ${customFieldsHtml}

  <table>
    <thead>
      <tr>
        <th style="width:36px;text-align:center;">#</th>
        <th>Item / Service Description</th>
        <th style="width:80px;text-align:center;">HSN/SAC</th>
        <th style="width:90px;text-align:center;">Qty</th>
        <th style="width:95px;text-align:right;">Rate</th>
        <th style="width:60px;text-align:center;">GST</th>
        <th style="width:110px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="totals">
    <div><span>Taxable Subtotal:</span><span>₹${Number(doc.subtotalRupees || 0).toFixed(2)}</span></div>
    <div><span>Total GST:</span><span>₹${Number(doc.totalGstRupees || 0).toFixed(2)}</span></div>
    <div class="grand"><span>Grand Total:</span><span>₹${Number(doc.grandTotalRupees || 0).toFixed(2)}</span></div>
  </div>

  <div class="footer">
    <div style="max-width:60%;">
      <div style="font-weight:700;margin-bottom:4px;">Terms &amp; Conditions:</div>
      <div style="white-space:pre-line;color:#475569;">${escapeHtml(doc.terms || "")}</div>
    </div>
    <div style="text-align:center;min-width:190px;">
      ${stampSvg}
      ${signatureHtml}
      <div style="border-top:1px solid #334155;padding-top:4px;font-weight:700;">${escapeHtml(doc.signatoryName || "Gopal Chakraborty")}</div>
      <div style="color:#475569;">${escapeHtml(doc.signatoryTitle || "Authorized Signatory")}</div>
    </div>
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  const win = window.open("", "_blank", "width=920,height=780");
  if (!win) {
    alert("Please allow pop-ups to preview and download the PDF.");
    return;
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export default function BillingGstManager() {
  const [activeTab, setActiveTab] = useState("documents"); // "documents" | "ledger"
  const [documents, setDocuments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [ageingReport, setAgeingReport] = useState(null);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmountRupees, setPaymentAmountRupees] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [transactionRef, setTransactionRef] = useState("");

  // Document Creation Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [docType, setDocType] = useState("TAX_INVOICE");
  const [customDocType, setCustomDocType] = useState("");
  const [docForm, setDocForm] = useState({
    documentNumber: "",
    documentDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    referenceNo: "",
    tenderRef: "",
    clientName: "",
    clientGstin: "",
    clientPhone: "",
    billingAddress: "",
    placeOfSupply: "19 (West Bengal)",
    includeSignature: true,
    includeStamp: true,
    signatoryName: "Gopal Chakraborty",
    signatoryTitle: "Proprietor, M/S Dream Solutions",
    notes: "",
    terms:
      "1. Goods/equipment remain property of M/S Dream Solutions during rental period.\n2. Payment due within 15 days from date of bill/invoice.",
  });
  const [lineItems, setLineItems] = useState([
    {
      description: "4MP IR IP Camera Rental & Webcasting",
      hsnSac: "998525",
      unit: "Nos",
      quantity: 10,
      rateRupees: 450,
      gstPercent: 18,
    },
  ]);
  const [customFields, setCustomFields] = useState([{ label: "", value: "" }]);
  const [customSignatureDataUrl, setCustomSignatureDataUrl] = useState("");
  const [customStampDataUrl, setCustomStampDataUrl] = useState("");
  const [captureTarget, setCaptureTarget] = useState(null); // { kind: "signature" | "stamp", mode: "draw" | "camera" }
  const drawCanvasRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    try {
      const savedSig = window.localStorage.getItem("ds_custom_signature") || "";
      const savedStamp = window.localStorage.getItem("ds_custom_stamp") || "";
      if (savedSig) setCustomSignatureDataUrl(savedSig);
      if (savedStamp) setCustomStampDataUrl(savedStamp);
    } catch {}
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  const saveAssetDataUrl = (kind, dataUrl) => {
    if (kind === "signature") {
      setCustomSignatureDataUrl(dataUrl);
      try {
        window.localStorage.setItem("ds_custom_signature", dataUrl);
      } catch {}
    } else {
      setCustomStampDataUrl(dataUrl);
      try {
        window.localStorage.setItem("ds_custom_stamp", dataUrl);
      } catch {}
    }
  };

  const handleUploadAsset = (kind, file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        saveAssetDataUrl(kind, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const startCameraCapture = async (kind) => {
    stopCameraStream();
    setCaptureTarget({ kind, mode: "camera" });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch (err) {
      alert("Camera access unavailable: " + (err?.message || "Permission denied"));
      setCaptureTarget(null);
    }
  };

  const snapCameraPhoto = () => {
    if (!videoRef.current || !captureTarget) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 320;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    saveAssetDataUrl(captureTarget.kind, canvas.toDataURL("image/png"));
    stopCameraStream();
    setCaptureTarget(null);
  };

  const getCanvasPoint = (e) => {
    const canvas = drawCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startDraw = (e) => {
    if (!drawCanvasRef.current) return;
    isDrawingRef.current = true;
    const ctx = drawCanvasRef.current.getContext("2d");
    const pt = getCanvasPoint(e);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const moveDraw = (e) => {
    if (!isDrawingRef.current || !drawCanvasRef.current) return;
    const ctx = drawCanvasRef.current.getContext("2d");
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const saveCanvasDrawing = () => {
    if (!drawCanvasRef.current || !captureTarget) return;
    saveAssetDataUrl(captureTarget.kind, drawCanvasRef.current.toDataURL("image/png"));
    setCaptureTarget(null);
  };

  const reloadData = async () => {
    try {
      const [docsRes, invRes, ageRes] = await Promise.all([
        portalFetch("/api/v1/billing/documents").catch(() => ({ documents: [] })),
        portalFetch("/api/v1/billing/invoices"),
        portalFetch("/api/v1/billing/ageing"),
      ]);
      setDocuments(docsRes.documents || []);
      setInvoices(invRes.invoices || invRes.items || []);
      setAgeingReport(ageRes.report || ageRes.ageing || ageRes);
    } catch (e) {
      if (e?.status !== 401) console.error(e);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    try {
      const resolvedType = docType === "__custom__" ? customDocType.trim() || "CUSTOM_BILL" : docType;
      const res = await portalFetch("/api/v1/billing/documents", {
        method: "POST",
        body: JSON.stringify({
          ...docForm,
          customSignatureDataUrl,
          customStampDataUrl,
          documentType: resolvedType,
          items: lineItems,
          customFields: customFields.filter((cf) => cf.label.trim()),
        }),
      });
      setShowCreateModal(false);
      await reloadData();
      if (res?.document) {
        openPrintablePdf(res.document);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    const paise = Math.round(Number(paymentAmountRupees) * 100);

    try {
      await portalFetch("/api/v1/billing/invoices", {
        method: "POST",
        body: JSON.stringify({
          action: "payment",
          invoiceId: selectedInvoice.id,
          invoiceNumber: selectedInvoice.invoiceNumber,
          amountPaise: paise,
          paymentMethod,
          transactionRef,
        }),
      });
      setShowPaymentModal(false);
      setPaymentAmountRupees("");
      setTransactionRef("");
      setSelectedInvoice(null);
      await reloadData();
      alert("Payment recorded successfully.");
    } catch (err) {
      alert(err.message);
    }
  };

  const shareViaWhatsApp = (doc) => {
    const title = DOC_TITLE_MAP[doc.documentType] || doc.documentType;
    const text =
      `*M/S Dream Solutions — ${title}*\n` +
      `Doc No: ${doc.documentNumber}\n` +
      `Date: ${doc.documentDate}\n` +
      `Client: ${doc.clientName}\n` +
      `Total Amount: ₹${Number(doc.grandTotalRupees || 0).toFixed(2)}\n` +
      (doc.tenderRef ? `Tender/Ref: ${doc.tenderRef}\n` : "") +
      `Thank you for your business.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  const previewSubtotal = lineItems.reduce((s, it) => s + Number(it.quantity || 0) * Number(it.rateRupees || 0), 0);
  const previewGst =
    docType === "DELIVERY_CHALLAN"
      ? 0
      : lineItems.reduce(
          (s, it) => s + (Number(it.quantity || 0) * Number(it.rateRupees || 0) * Number(it.gstPercent || 0)) / 100,
          0
        );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Top Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 16,
          width: "100%",
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: 14,
          padding: "16px 20px",
        }}
      >
        <div style={{ flex: "1 1 280px" }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "var(--color-text)" }}>
            🧾 Billing, Challan, Quotations &amp; Tender Studio
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--color-text-muted)" }}>
            Create GST Tax Invoices, Delivery Challans, Quotations &amp; Tender BOQs with digital signature, stamp, PDF
            download &amp; WhatsApp share.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, marginLeft: "auto", flexWrap: "wrap" }}>
          <Button
            type="button"
            variant={activeTab === "documents" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setActiveTab("documents")}
          >
            All Documents ({documents.length})
          </Button>
          <Button
            type="button"
            variant={activeTab === "ledger" ? "secondary" : "outline"}
            size="sm"
            onClick={() => setActiveTab("ledger")}
          >
            GST Ledger &amp; Ageing ({invoices.length})
          </Button>
          <Button type="button" variant="primary" size="md" onClick={() => setShowCreateModal(true)}>
            + Create Bill / Challan / Quotation
          </Button>
        </div>
      </div>

      {/* Receivables Ageing Strip */}
      {ageingReport && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
          <div
            style={{
              padding: 14,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 11, color: "var(--color-text-muted)", fontWeight: 600 }}>TOTAL RECEIVABLES</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                color: "var(--color-text)",
                marginTop: 4,
              }}
            >
              ₹{((ageingReport.totalOutstandingPaise || 0) / 100).toFixed(2)}
            </div>
          </div>
          <div
            style={{
              padding: 14,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 11, color: "var(--color-success)", fontWeight: 600 }}>CURRENT (0-30 DAYS)</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                color: "var(--color-success)",
                marginTop: 4,
              }}
            >
              ₹{((ageingReport.buckets?.days_0_30_paise || 0) / 100).toFixed(2)}
            </div>
          </div>
          <div
            style={{
              padding: 14,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 11, color: "var(--color-warning)", fontWeight: 600 }}>31-60 DAYS OVERDUE</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                color: "var(--color-warning)",
                marginTop: 4,
              }}
            >
              ₹{((ageingReport.buckets?.days_31_60_paise || 0) / 100).toFixed(2)}
            </div>
          </div>
          <div
            style={{
              padding: 14,
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              borderRadius: 12,
            }}
          >
            <div style={{ fontSize: 11, color: "var(--color-danger)", fontWeight: 600 }}>90+ DAYS CRITICAL</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                fontFamily: "var(--font-mono)",
                color: "var(--color-danger)",
                marginTop: 4,
              }}
            >
              ₹{((ageingReport.buckets?.days_90_plus_paise || 0) / 100).toFixed(2)}
            </div>
          </div>
        </div>
      )}

      {/* Documents Studio Table */}
      {activeTab === "documents" && (
        <div
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 14,
            overflowX: "auto",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Doc No &amp; Type</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Client / Department</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Items</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Total Amount</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Sign &amp; Stamp</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)", textAlign: "right" }}>
                  PDF &amp; Share
                </th>
              </tr>
            </thead>
            <tbody>
              {documents.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 28, textAlign: "center", color: "var(--color-text-muted)" }}>
                    No bills, challans, or quotations created yet. Click{" "}
                    <strong>+ Create Bill / Challan / Quotation</strong> above.
                  </td>
                </tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ fontWeight: 700, fontFamily: "var(--font-mono)", color: "var(--color-primary)" }}>
                        {doc.documentNumber}
                      </div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {DOC_TITLE_MAP[doc.documentType] || doc.documentType} • {doc.documentDate}
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{doc.clientName}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {doc.tenderRef || doc.clientGstin || doc.billingAddress || "—"}
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px", color: "var(--color-text)" }}>
                      {(doc.items || []).length} line(s)
                    </td>
                    <td
                      style={{
                        padding: "10px 14px",
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        color: "var(--color-text)",
                      }}
                    >
                      ₹{Number(doc.grandTotalRupees || 0).toFixed(2)}
                    </td>
                    <td style={{ padding: "10px 14px", fontSize: 11, color: "var(--color-text-muted)" }}>
                      {doc.includeSignature ? "✓ Sign" : "No Sign"} • {doc.includeStamp ? "✓ Stamp" : "No Stamp"}
                    </td>
                    <td style={{ padding: "10px 14px", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: 6 }}>
                        <Button type="button" size="sm" variant="primary" onClick={() => openPrintablePdf(doc)}>
                          📄 PDF
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => shareViaWhatsApp(doc)}>
                          📤 WhatsApp
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* GST Invoice Ledger Table */}
      {activeTab === "ledger" && (
        <div
          style={{
            background: "var(--color-surface)",
            border: "1px solid var(--color-border)",
            borderRadius: 14,
            overflowX: "auto",
          }}
        >
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, textAlign: "left" }}>
            <thead>
              <tr style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Invoice Number</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Customer / Entity</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Taxable Value</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>GST Tax</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Grand Total</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Balance Due</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)" }}>Status</th>
                <th style={{ padding: "10px 14px", color: "var(--color-text-muted)", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: 28, textAlign: "center", color: "var(--color-text-muted)" }}>
                    No GST invoices generated yet.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} style={{ borderBottom: "1px solid var(--color-border-subtle)" }}>
                    <td
                      style={{
                        padding: "10px 14px",
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        color: "var(--color-primary)",
                      }}
                    >
                      <div>{inv.invoiceNumber}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {new Date(inv.invoiceDate).toLocaleDateString("en-IN")}
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{inv.customerName}</div>
                      <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>
                        {inv.customerGstin || "UNREGISTERED"}
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px", fontFamily: "var(--font-mono)" }}>
                      ₹{((inv.taxableAmountPaise || 0) / 100).toFixed(2)}
                    </td>
                    <td style={{ padding: "10px 14px", fontFamily: "var(--font-mono)" }}>
                      ₹{((inv.taxAmountPaise || 0) / 100).toFixed(2)}
                    </td>
                    <td style={{ padding: "10px 14px", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
                      ₹{((inv.grandTotalPaise || 0) / 100).toFixed(2)}
                    </td>
                    <td
                      style={{
                        padding: "10px 14px",
                        fontFamily: "var(--font-mono)",
                        fontWeight: 700,
                        color: "var(--color-danger)",
                      }}
                    >
                      ₹{((inv.balanceAmountPaise || 0) / 100).toFixed(2)}
                    </td>
                    <td style={{ padding: "10px 14px" }}>{inv.status}</td>
                    <td style={{ padding: "10px 14px", textAlign: "right" }}>
                      {inv.balanceAmountPaise > 0 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => {
                            setSelectedInvoice(inv);
                            setPaymentAmountRupees((inv.balanceAmountPaise / 100).toFixed(2));
                            setShowPaymentModal(true);
                          }}
                        >
                          Record Pay
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Bill / Challan / Quotation / Tender Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Bill / Challan / Quotation / Tender BOQ"
        maxWidth={780}
      >
        <form onSubmit={handleCreateDocument} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Document Type" required style={{ marginBottom: 0 }}>
              <Select
                value={docType}
                onChange={setDocType}
                allowCustom
                customValue={customDocType}
                onCustomChange={setCustomDocType}
                customOptionLabel="+ Custom Document Type (Add Manual)"
                customPlaceholder="e.g. Work Completion Certificate"
                placeholder=""
                options={DOC_TYPES}
              />
            </Field>
            <Field label="Document Number (Optional Auto)" style={{ marginBottom: 0 }}>
              <Input
                placeholder="Auto-generated if blank"
                value={docForm.documentNumber}
                onChange={(e) => setDocForm({ ...docForm, documentNumber: e.target.value })}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Document Date" required style={{ marginBottom: 0 }}>
              <Input
                type="date"
                required
                value={docForm.documentDate}
                onChange={(e) => setDocForm({ ...docForm, documentDate: e.target.value })}
              />
            </Field>
            <Field label="Valid Until / Due Date" style={{ marginBottom: 0 }}>
              <Input
                type="date"
                value={docForm.dueDate}
                onChange={(e) => setDocForm({ ...docForm, dueDate: e.target.value })}
              />
            </Field>
            <Field label="Tender / Memo / PO Ref" style={{ marginBottom: 0 }}>
              <Input
                placeholder="e.g. ECI/WB/2026/T-12"
                value={docForm.tenderRef}
                onChange={(e) => setDocForm({ ...docForm, tenderRef: e.target.value })}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Client / Department Name" required style={{ marginBottom: 0 }}>
              <Input
                required
                placeholder="e.g. Office of the District Magistrate, Purba Bardhaman"
                value={docForm.clientName}
                onChange={(e) => setDocForm({ ...docForm, clientName: e.target.value })}
              />
            </Field>
            <Field label="Client GSTIN (Optional)" style={{ marginBottom: 0 }}>
              <Input
                placeholder="e.g. 19AABCU9603R1ZM"
                value={docForm.clientGstin}
                onChange={(e) => setDocForm({ ...docForm, clientGstin: e.target.value })}
              />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 12, alignItems: "start" }}>
            <Field label="Billing / Site Address" style={{ marginBottom: 0 }}>
              <Input
                placeholder="Full address, PS, District, PIN"
                value={docForm.billingAddress}
                onChange={(e) => setDocForm({ ...docForm, billingAddress: e.target.value })}
              />
            </Field>
            <Field label="Client Phone" style={{ marginBottom: 0 }}>
              <Input
                placeholder="10-digit phone"
                value={docForm.clientPhone}
                onChange={(e) => setDocForm({ ...docForm, clientPhone: e.target.value })}
              />
            </Field>
          </div>

          {/* Line Items */}
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)" }}>
                LINE ITEMS / BOQ SCHEDULE
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  setLineItems([
                    ...lineItems,
                    { description: "", hsnSac: "998525", unit: "Nos", quantity: 1, rateRupees: 0, gstPercent: 18 },
                  ])
                }
              >
                + Add Line Item
              </Button>
            </div>
            {lineItems.map((it, idx) => (
              <div
                key={idx}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2.4fr 0.9fr 0.7fr 0.9fr 0.7fr auto",
                  gap: 6,
                  alignItems: "center",
                }}
              >
                <Input
                  required
                  placeholder="Description"
                  value={it.description}
                  onChange={(e) => {
                    const next = [...lineItems];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setLineItems(next);
                  }}
                />
                <Input
                  placeholder="HSN/SAC"
                  value={it.hsnSac}
                  onChange={(e) => {
                    const next = [...lineItems];
                    next[idx] = { ...next[idx], hsnSac: e.target.value };
                    setLineItems(next);
                  }}
                />
                <Input
                  type="number"
                  min={1}
                  placeholder="Qty"
                  value={it.quantity}
                  onChange={(e) => {
                    const next = [...lineItems];
                    next[idx] = { ...next[idx], quantity: Number(e.target.value) };
                    setLineItems(next);
                  }}
                />
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Rate ₹"
                  value={it.rateRupees}
                  onChange={(e) => {
                    const next = [...lineItems];
                    next[idx] = { ...next[idx], rateRupees: Number(e.target.value) };
                    setLineItems(next);
                  }}
                />
                <Input
                  type="number"
                  min={0}
                  max={28}
                  placeholder="GST%"
                  value={it.gstPercent}
                  onChange={(e) => {
                    const next = [...lineItems];
                    next[idx] = { ...next[idx], gstPercent: Number(e.target.value) };
                    setLineItems(next);
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => lineItems.length > 1 && setLineItems(lineItems.filter((_, i) => i !== idx))}
                >
                  ✕
                </Button>
              </div>
            ))}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 16,
                fontSize: 12,
                paddingTop: 4,
                color: "var(--color-text)",
              }}
            >
              <span>
                Subtotal: <strong>₹{previewSubtotal.toFixed(2)}</strong>
              </span>
              <span>
                GST: <strong>₹{previewGst.toFixed(2)}</strong>
              </span>
              <span style={{ color: "var(--color-primary)" }}>
                Grand Total: <strong>₹{(previewSubtotal + previewGst).toFixed(2)}</strong>
              </span>
            </div>
          </div>

          {/* Custom Fields */}
          <div
            style={{
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: "var(--color-primary)" }}>
                CUSTOM DOCUMENT FIELDS (VEHICLE NO / SITE / BOOTH / OFFICER)
              </span>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setCustomFields([...customFields, { label: "", value: "" }])}
              >
                + Add Custom Field
              </Button>
            </div>
            {customFields.map((cf, idx) => (
              <div
                key={idx}
                style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr auto", gap: 8, alignItems: "center" }}
              >
                <Input
                  placeholder="Field Label (e.g. Vehicle No.)"
                  value={cf.label}
                  onChange={(e) => {
                    const next = [...customFields];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setCustomFields(next);
                  }}
                />
                <Input
                  placeholder="Value (e.g. WB-42-AB-1234)"
                  value={cf.value}
                  onChange={(e) => {
                    const next = [...customFields];
                    next[idx] = { ...next[idx], value: e.target.value };
                    setCustomFields(next);
                  }}
                />
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setCustomFields(customFields.filter((_, i) => i !== idx))}
                >
                  ✕
                </Button>
              </div>
            ))}
          </div>

          {/* Signature & Company Stamp (System Upload, Camera, Manual Draw) */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              padding: 12,
              borderRadius: 10,
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border-subtle)",
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "center" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    color: "var(--color-text)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={docForm.includeSignature}
                    onChange={(e) => setDocForm({ ...docForm, includeSignature: e.target.checked })}
                  />
                  Include Signature
                </label>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    color: "var(--color-text)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={docForm.includeStamp}
                    onChange={(e) => setDocForm({ ...docForm, includeStamp: e.target.checked })}
                  />
                  Include Company Stamp
                </label>
              </div>
              <Input
                placeholder="Signatory Name"
                value={docForm.signatoryName}
                onChange={(e) => setDocForm({ ...docForm, signatoryName: e.target.value })}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              {/* Own Signature Controls */}
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--color-text-muted)" }}>
                  OWN SIGNATURE (SYSTEM / CAMERA / MANUAL)
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <label
                    style={{
                      fontSize: 11,
                      padding: "4px 8px",
                      borderRadius: 6,
                      border: "1px solid var(--color-border)",
                      cursor: "pointer",
                      color: "var(--color-text)",
                    }}
                  >
                    📁 Upload
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleUploadAsset("signature", e.target.files?.[0])}
                    />
                  </label>
                  <Button type="button" size="sm" variant="outline" onClick={() => startCameraCapture("signature")}>
                    📷 Camera
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      stopCameraStream();
                      setCaptureTarget({ kind: "signature", mode: "draw" });
                    }}
                  >
                    ✍️ Draw
                  </Button>
                  {customSignatureDataUrl && (
                    <Button type="button" size="sm" variant="ghost" onClick={() => saveAssetDataUrl("signature", "")}>
                      Clear
                    </Button>
                  )}
                </div>
                {customSignatureDataUrl && (
                  <img
                    src={customSignatureDataUrl}
                    alt="Saved signature"
                    style={{ maxHeight: 44, objectFit: "contain", background: "#fff", padding: 4, borderRadius: 4 }}
                  />
                )}
              </div>

              {/* Own Stamp Controls */}
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-border-subtle)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, color: "var(--color-text-muted)" }}>
                  OWN STAMP (SYSTEM / CAMERA / MANUAL)
                </div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  <label
                    style={{
                      fontSize: 11,
                      padding: "4px 8px",
                      borderRadius: 6,
                      border: "1px solid var(--color-border)",
                      cursor: "pointer",
                      color: "var(--color-text)",
                    }}
                  >
                    📁 Upload
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleUploadAsset("stamp", e.target.files?.[0])}
                    />
                  </label>
                  <Button type="button" size="sm" variant="outline" onClick={() => startCameraCapture("stamp")}>
                    📷 Camera
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      stopCameraStream();
                      setCaptureTarget({ kind: "stamp", mode: "draw" });
                    }}
                  >
                    ✍️ Draw
                  </Button>
                  {customStampDataUrl && (
                    <Button type="button" size="sm" variant="ghost" onClick={() => saveAssetDataUrl("stamp", "")}>
                      Clear
                    </Button>
                  )}
                </div>
                {customStampDataUrl && (
                  <img
                    src={customStampDataUrl}
                    alt="Saved stamp"
                    style={{ maxHeight: 48, objectFit: "contain", background: "#fff", padding: 4, borderRadius: 4 }}
                  />
                )}
              </div>
            </div>

            {/* Inline Draw Pad or Camera Capture */}
            {captureTarget && captureTarget.mode === "draw" && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-primary)",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6, color: "var(--color-text)" }}>
                  Draw {captureTarget.kind === "signature" ? "Signature" : "Stamp"} Below:
                </div>
                <canvas
                  ref={drawCanvasRef}
                  width={420}
                  height={130}
                  onMouseDown={startDraw}
                  onMouseMove={moveDraw}
                  onMouseUp={endDraw}
                  onMouseLeave={endDraw}
                  onTouchStart={startDraw}
                  onTouchMove={moveDraw}
                  onTouchEnd={endDraw}
                  style={{
                    width: "100%",
                    height: 130,
                    background: "#fff",
                    borderRadius: 6,
                    border: "1px solid var(--color-border)",
                    touchAction: "none",
                    cursor: "crosshair",
                  }}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                  <Button type="button" size="sm" variant="outline" onClick={() => setCaptureTarget(null)}>
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      const c = drawCanvasRef.current;
                      if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
                    }}
                  >
                    Clear Pad
                  </Button>
                  <Button type="button" size="sm" variant="primary" onClick={saveCanvasDrawing}>
                    Save Drawing
                  </Button>
                </div>
              </div>
            )}

            {captureTarget && captureTarget.mode === "camera" && (
              <div
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--color-surface)",
                  border: "1px solid var(--color-primary)",
                }}
              >
                <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 6, color: "var(--color-text)" }}>
                  Camera Capture ({captureTarget.kind === "signature" ? "Signature" : "Stamp"}):
                </div>
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  style={{ width: "100%", maxHeight: 200, borderRadius: 6, background: "#000" }}
                />
                <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      stopCameraStream();
                      setCaptureTarget(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="button" size="sm" variant="primary" onClick={snapCameraPhoto}>
                    Snap &amp; Save
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
            <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save &amp; Generate PDF
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal
        isOpen={Boolean(showPaymentModal && selectedInvoice)}
        onClose={() => setShowPaymentModal(false)}
        title="Record Invoice Payment"
        maxWidth={440}
      >
        {selectedInvoice && (
          <form onSubmit={handleRecordPayment} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ padding: 12, background: "var(--color-surface-2)", borderRadius: 8, fontSize: 12 }}>
              <div>
                Invoice: <strong style={{ color: "var(--color-primary)" }}>{selectedInvoice.invoiceNumber}</strong>
              </div>
              <div>
                Balance Due:{" "}
                <strong style={{ color: "var(--color-danger)" }}>
                  ₹{(selectedInvoice.balanceAmountPaise / 100).toFixed(2)}
                </strong>
              </div>
            </div>
            <Field label="Payment Amount (₹ INR)" required style={{ marginBottom: 0 }}>
              <Input
                type="number"
                step="0.01"
                value={paymentAmountRupees}
                onChange={(e) => setPaymentAmountRupees(e.target.value)}
                required
              />
            </Field>
            <Field label="Payment Method" required style={{ marginBottom: 0 }}>
              <Select
                value={paymentMethod}
                onChange={setPaymentMethod}
                placeholder=""
                options={[
                  { value: "UPI", label: "UPI / Instant Transfer" },
                  { value: "NEFT", label: "NEFT / RTGS Bank Transfer" },
                  { value: "CASH", label: "Cash Deposit" },
                  { value: "RAZORPAY", label: "Razorpay Gateway" },
                ]}
              />
            </Field>
            <Field label="Transaction Reference / UTR" required style={{ marginBottom: 0 }}>
              <Input
                value={transactionRef}
                onChange={(e) => setTransactionRef(e.target.value)}
                placeholder="e.g. UTR-982104928"
                required
              />
            </Field>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 6 }}>
              <Button type="button" variant="outline" onClick={() => setShowPaymentModal(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Confirm Payment
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
