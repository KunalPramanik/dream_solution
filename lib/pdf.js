import { CO } from "./data";

export async function makePDF(v) {
  const { jsPDF } = await import("jspdf");
  const d = new jsPDF();
  let y = 20;
  const R = (n) => "Rs. " + Math.round(+n || 0).toLocaleString("en-IN");

  // Header
  d.setFont("helvetica", "bold");
  d.setFontSize(18);
  d.text(CO.name, 14, y);

  d.setFont("helvetica", "normal");
  d.setFontSize(10);
  y += 6;
  d.text(`${CO.owner} (${CO.title})`, 14, y);
  y += 5;
  d.text(CO.address, 14, y);
  y += 5;
  d.text("Email: " + CO.email, 14, y);
  y += 12;

  // Invoice Meta
  d.setFont("helvetica", "bold");
  d.setFontSize(14);
  d.text("INVOICE " + v.id, 14, y);
  d.setFont("helvetica", "normal");
  d.setFontSize(10);
  d.text("Date: " + v.date, 150, y);
  y += 8;

  d.text("Bill to: " + v.client + (v.mobile ? " (" + v.mobile + ")" : ""), 14, y);
  y += 5;
  d.text("Purpose: " + (v.purpose || "-"), 14, y);
  y += 8;

  // Table header
  d.setDrawColor(0, 180, 216);
  d.line(14, y, 196, y);
  y += 6;
  d.setFont("helvetica", "bold");
  d.text("Description", 14, y);
  d.text("Qty", 120, y);
  d.text("Rate", 140, y);
  d.text("Amount", 172, y);
  y += 3;
  d.line(14, y, 196, y);
  y += 6;

  // Items
  d.setFont("helvetica", "normal");
  (v.items || []).forEach((i) => {
    if (y > 265) {
      d.addPage();
      y = 20;
    }
    d.text(String(i.desc || "").slice(0, 60), 14, y);
    d.text(String(i.qty || 1), 120, y);
    d.text(R(i.rate || 0), 140, y);
    d.text(R((i.qty || 1) * (i.rate || 0)), 172, y);
    y += 6;
  });

  // Totals
  const paid = (v.payments || []).reduce((s, p) => s + +p.amt, 0);
  const due = v.total - paid;
  y += 4;
  d.line(120, y, 196, y);
  y += 6;

  d.text("Total", 120, y);
  d.text(R(v.total), 172, y);
  y += 6;

  d.text("Paid", 120, y);
  d.text(R(paid), 172, y);
  y += 6;

  d.setFont("helvetica", "bold");
  d.setFontSize(11);
  d.text("BALANCE DUE", 120, y);
  d.text(R(due), 172, y);
  d.setFont("helvetica", "normal");
  d.setFontSize(10);
  y += 10;

  // Payment history
  if (v.payments && v.payments.length) {
    d.text("Payments received:", 14, y);
    y += 6;
    v.payments.forEach((p) => {
      d.text(`${p.date}  ${p.method || "Payment"}  ${R(p.amt)}`, 14, y);
      y += 5;
    });
  }

  // Footer note
  d.setFontSize(9);
  d.setTextColor(100, 100, 100);
  d.text("Thank you for choosing " + CO.name + ". For queries: " + CO.email, 14, 285);

  return d;
}
