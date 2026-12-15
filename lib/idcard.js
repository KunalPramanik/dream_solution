import { CO } from "./data";

export async function makeIDCardPDF(emp, origin = "") {
  const { jsPDF } = await import("jspdf");

  // Standard vertical ID card badge: 54mm width x 86mm height (portrait)
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: [54, 86],
  });

  const verifyUrl = `${origin || "https://dreamsolutions.in"}/verify/id/${emp.id}`;

  // Card Background: dark tech look #04080c
  doc.setFillColor(4, 8, 12);
  doc.rect(0, 0, 54, 86, "F");

  // Header banner: cyan accent line
  doc.setFillColor(0, 229, 255);
  doc.rect(0, 0, 54, 3, "F");

  // Company Name
  doc.setTextColor(0, 229, 255);
  doc.setFontSize(8);
  doc.setFont("helvetica", "bold");
  doc.text("M/S DREAM SOLUTIONS", 27, 8, { align: "center" });

  doc.setTextColor(180, 200, 220);
  doc.setFontSize(5);
  doc.setFont("helvetica", "normal");
  doc.text("CCTV, RENTAL & IT MANAGEMENT", 27, 11, { align: "center" });

  // Photo slot (centered box 22mm x 22mm)
  const photoX = 16;
  const photoY = 14;
  const photoW = 22;
  const photoH = 22;

  let photoAdded = false;
  if (emp.photoUrl && emp.photoUrl.startsWith("data:image")) {
    try {
      doc.addImage(emp.photoUrl, "JPEG", photoX, photoY, photoW, photoH);
      photoAdded = true;
    } catch {}
  }

  if (!photoAdded) {
    doc.setDrawColor(0, 229, 255);
    doc.setFillColor(15, 28, 42);
    doc.rect(photoX, photoY, photoW, photoH, "FD");
    doc.setTextColor(0, 229, 255);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("DS", 27, 28, { align: "center" });
  }

  // Employee Name
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont("helvetica", "bold");
  const name = (emp.name || "Technician").slice(0, 22);
  doc.text(name, 27, 40, { align: "center" });

  // Employee ID Badge
  doc.setFillColor(0, 229, 255);
  doc.roundedRect(12, 42, 30, 4.5, 1, 1, "F");
  doc.setTextColor(4, 8, 12);
  doc.setFontSize(6.5);
  doc.setFont("helvetica", "bold");
  doc.text(`ID: ${emp.id}`, 27, 45.2, { align: "center" });

  // Job Purpose & Role
  doc.setTextColor(127, 149, 168);
  doc.setFontSize(5);
  doc.setFont("helvetica", "normal");
  doc.text("PURPOSE", 27, 49.5, { align: "center" });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(5.5);
  doc.setFont("helvetica", "bold");
  const purpose = (emp.purpose || "Field Installation & Service").slice(0, 32);
  doc.text(purpose, 27, 52.5, { align: "center" });

  // Validity Dates
  doc.setTextColor(127, 149, 168);
  doc.setFontSize(5);
  doc.setFont("helvetica", "normal");
  doc.text("VALID DATES", 27, 56.5, { align: "center" });

  doc.setTextColor(255, 159, 28); // Amber accent
  doc.setFontSize(5.5);
  doc.setFont("helvetica", "bold");
  const dates = `${emp.from || "Start"} to ${emp.to || "End"}`;
  doc.text(dates, 27, 59.5, { align: "center" });

  // QR Code Area: 14mm x 14mm box
  doc.setFillColor(255, 255, 255);
  doc.rect(20, 62, 14, 14, "F");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(4);
  doc.text("SCAN TO VERIFY", 27, 65, { align: "center" });

  // Draw QR border pattern
  doc.setDrawColor(0, 0, 0);
  doc.rect(22, 66, 10, 8);
  doc.setFontSize(3.5);
  doc.text(emp.id, 27, 71, { align: "center" });

  // Signatory & Address
  doc.setTextColor(127, 149, 168);
  doc.setFontSize(4.2);
  doc.setFont("helvetica", "normal");
  doc.text("Authorized Signatory: Gopal Chakraborty (Proprietor)", 27, 79, { align: "center" });
  doc.text("Purbasthali, Purba Bardhaman, WB 713513", 27, 82, { align: "center" });

  // Bottom cyan accent line
  doc.setFillColor(0, 229, 255);
  doc.rect(0, 84, 54, 2, "F");

  return doc;
}
