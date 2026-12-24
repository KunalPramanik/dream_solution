import fs from "fs";
import path from "path";
import crypto from "crypto";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { createInvoice } from "../../../../../lib/billing/invoice-service.js";
import { COMPANY_GST_PROFILE } from "../../../../../lib/billing/gst-engine.js";

const DATA_FILE = path.join(process.cwd(), "data", "billing-documents.json");

const DOC_PREFIX = {
  TAX_INVOICE: "INV",
  PROFORMA: "PI",
  DELIVERY_CHALLAN: "DC",
  QUOTATION: "QTN",
  TENDER_QUOTATION: "TND",
  CUSTOM_BILL: "BILL",
};

function getStore() {
  if (!globalThis.__dsBillingDocs) {
    try {
      if (fs.existsSync(DATA_FILE)) {
        globalThis.__dsBillingDocs = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      } else {
        globalThis.__dsBillingDocs = [];
      }
    } catch {
      globalThis.__dsBillingDocs = [];
    }
  }
  return globalThis.__dsBillingDocs;
}

function saveStore(docs) {
  globalThis.__dsBillingDocs = docs;
  try {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(docs, null, 2), "utf8");
  } catch {}
}

export async function GET(request) {
  const auth = await requireAuth(request, {
    roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
  });
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const documentType = searchParams.get("documentType");
  const docs = getStore();
  const filtered = documentType && documentType !== "ALL" ? docs.filter((d) => d.documentType === documentType) : docs;

  return Response.json({ success: true, count: filtered.length, documents: filtered });
}

export async function POST(request) {
  const auth = await requireAuth(request, {
    roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN],
  });
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const docType = body.documentType || "TAX_INVOICE";
    const clientName = String(body.clientName || "").trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!clientName || items.length === 0) {
      return Response.json(
        { error: "Client/Department name and at least one line item are required." },
        { status: 400 }
      );
    }

    const normalizedItems = items.map((it) => {
      const qty = Number(it.quantity || 1);
      const rateRupees = Number(it.rateRupees ?? Number(it.unitPricePaise || 0) / 100);
      const gstPercent = docType === "DELIVERY_CHALLAN" ? 0 : Number(it.gstPercent ?? 18);
      const taxableRupees = qty * rateRupees;
      const gstRupees = (taxableRupees * gstPercent) / 100;
      return {
        description: String(it.description || "CCTV / IT Service"),
        hsnSac: String(it.hsnSac || "998525"),
        unit: String(it.unit || "Nos"),
        quantity: qty,
        rateRupees,
        unitPricePaise: Math.round(rateRupees * 100),
        gstPercent,
        taxableRupees,
        gstRupees,
        totalRupees: taxableRupees + gstRupees,
      };
    });

    const subtotalRupees = normalizedItems.reduce((s, it) => s + it.taxableRupees, 0);
    const totalGstRupees = normalizedItems.reduce((s, it) => s + it.gstRupees, 0);
    const grandTotalRupees = subtotalRupees + totalGstRupees;

    const docs = getStore();
    const prefix = DOC_PREFIX[docType] || "DOC";
    const now = new Date();
    const yymm = `${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}`;
    let documentNumber =
      String(body.documentNumber || "").trim() || `${prefix}-${yymm}-${String(docs.length + 1).padStart(4, "0")}`;

    let linkedInvoice = null;
    if (docType === "TAX_INVOICE") {
      try {
        linkedInvoice = createInvoice({
          clientName,
          clientGstin: body.clientGstin || null,
          placeOfSupply: body.placeOfSupply || "19",
          billingAddress: body.billingAddress || "",
          items: normalizedItems.map((it) => ({
            description: it.description,
            hsnSac: it.hsnSac,
            quantity: it.quantity,
            unitPricePaise: it.unitPricePaise,
            gstPercent: it.gstPercent,
          })),
          isGovernmentContract: Boolean(body.isGovernmentContract),
          dueDate: body.dueDate || null,
          issuedBy: auth.user.id,
        });
        documentNumber = linkedInvoice.invoiceNumber;
      } catch {}
    }

    const doc = {
      id: `DOC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      documentType: docType,
      documentNumber,
      documentDate: body.documentDate || now.toISOString().slice(0, 10),
      dueDate: body.dueDate || "",
      referenceNo: body.referenceNo || "",
      tenderRef: body.tenderRef || "",
      clientName,
      clientGstin: body.clientGstin ? String(body.clientGstin).toUpperCase() : "",
      clientPhone: body.clientPhone || "",
      clientEmail: body.clientEmail || "",
      billingAddress: body.billingAddress || "",
      placeOfSupply: body.placeOfSupply || "19 (West Bengal)",
      items: normalizedItems,
      customFields: Array.isArray(body.customFields)
        ? body.customFields.filter((cf) => cf?.label && String(cf.label).trim())
        : [],
      subtotalRupees,
      totalGstRupees,
      grandTotalRupees,
      includeSignature: body.includeSignature !== false,
      includeStamp: body.includeStamp !== false,
      customSignatureDataUrl: body.customSignatureDataUrl || "",
      customStampDataUrl: body.customStampDataUrl || "",
      signatoryName: body.signatoryName || "Gopal Chakraborty",
      signatoryTitle: body.signatoryTitle || "Proprietor, M/S Dream Solutions",
      notes: body.notes || "",
      terms:
        body.terms ||
        "1. Goods/equipment remain property of M/S Dream Solutions during rental period.\n2. Payment due within 15 days from date of bill/invoice.",
      company: COMPANY_GST_PROFILE,
      linkedInvoiceNumber: linkedInvoice?.invoiceNumber || null,
      createdBy: auth.user.id,
      createdAt: now.toISOString(),
    };

    const next = [doc, ...docs];
    saveStore(next);
    return Response.json({ success: true, document: doc }, { status: 201 });
  } catch (err) {
    return Response.json({ error: "Failed to create document." }, { status: 500 });
  }
}
