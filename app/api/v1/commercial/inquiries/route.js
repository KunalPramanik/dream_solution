import {
  captureWebsiteInquiry,
  getInquiries,
  updateInquiryStatus,
  generateWhatsAppReply,
} from "../../../../../lib/commercial/inquiry-pipeline.js";
import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const service = searchParams.get("service");

    const list = getInquiries({ status, service });
    return json({ success: true, count: list.length, inquiries: list });
  } catch (err) {
    return json({ error: "Error fetching inquiries." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, phone, email, service, scale, dates, address, budget, source, captchaToken, honeypot } = body;

    if (honeypot) {
      return json({ success: true, message: "Thank you! Your surveillance inquiry has been logged." }, { status: 201 });
    }

    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";

    const inquiry = captureWebsiteInquiry({
      name,
      phone,
      email,
      service,
      scale,
      dates,
      address,
      budget,
      source,
      captchaToken: captchaToken || undefined,
      clientIp,
    });

    return json(
      {
        success: true,
        message: inquiry.isDuplicate
          ? "Inquiry received. A previous request was recently logged; our team is consolidating your files."
          : "Thank you! Your surveillance inquiry has been logged.",
        inquiry,
      },
      { status: 201 }
    );
  } catch (err) {
    return json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Error submitting inquiry." },
      { status: err.status || 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const body = await req.json();
    const { action = "status", inquiryId, newStatus } = body;

    if (!inquiryId) {
      return json({ error: "inquiryId is required." }, { status: 400 });
    }

    if (action === "whatsapp_reply") {
      const waPackage = generateWhatsAppReply(inquiryId);
      if (!waPackage) {
        return json({ error: "Inquiry not found." }, { status: 404 });
      }
      return json({ success: true, whatsapp: waPackage });
    }

    if (!newStatus) {
      return json({ error: "newStatus is required." }, { status: 400 });
    }

    const updated = updateInquiryStatus(inquiryId, newStatus);
    if (!updated) {
      return json({ error: "Inquiry not found." }, { status: 404 });
    }

    return json({ success: true, message: `Inquiry transitioned to ${newStatus}.`, inquiry: updated });
  } catch (err) {
    return json({ error: "Error updating inquiry." }, { status: 500 });
  }
}
