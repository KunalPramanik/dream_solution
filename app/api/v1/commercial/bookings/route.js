import { requireAuth } from "../../../../../lib/auth/require-auth.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import { notify } from "../../../../../lib/server.js";
import { dispatchWithRetry } from "../../../../../lib/queue/notification-dlq.js";
import {
  createBooking,
  getBookingsList,
  updateBookingStatus,
  checkStockAvailability,
  generateDeliveryChallan,
  calculateOverdueReturn,
  exportBookingsToCSV,
} from "../../../../../lib/commercial/bookings-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const status = searchParams.get("status");
    const format = searchParams.get("format");

    if (action === "check_availability") {
      const itemsRaw = searchParams.get("items");
      const rentalStart = searchParams.get("rentalStart");
      const rentalEnd = searchParams.get("rentalEnd");

      if (!rentalStart || !rentalEnd || !itemsRaw) {
        return json({ error: "rentalStart, rentalEnd, and items (JSON) are required." }, { status: 400 });
      }

      const items = JSON.parse(itemsRaw);
      const result = checkStockAvailability(items, rentalStart, rentalEnd);
      return json({ success: true, availability: result });
    }

    const list = getBookingsList({ status });

    if (format === "csv") {
      const csv = exportBookingsToCSV(list);
      return new Response(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="dream_solutions_bookings.csv"',
        },
      });
    }

    return json({ success: true, count: list.length, bookings: list });
  } catch (err) {
    return json({ error: "Error retrieving bookings." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const auth = await requireAuth(req, {
      roles: [Roles.OWNER, Roles.TECHNICAL_ADMIN, Roles.STOCK_MANAGER],
    });
    if (!auth.ok) return auth.response;
    const caller = auth.user;
    const body = await req.json();

    const booking = createBooking({
      ...body,
      actorId: caller.id,
    });

    return json(
      {
        success: true,
        message: `Booking ${booking.id} confirmed with verified stock availability.`,
        booking,
      },
      { status: 201 }
    );
  } catch (err) {
    return json(
      { error: Number.isInteger(err?.status) && err.status < 500 ? err.message : "Error creating booking." },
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
    const caller = auth.user;
    const body = await req.json();
    const { action, bookingId, newStatus, receiverName, receiverSignature, serialNumbersIssued, actualReturnDate } =
      body;

    if (!bookingId) {
      return json({ error: "bookingId is required." }, { status: 400 });
    }

    if (action === "status") {
      if (!newStatus) {
        return json({ error: "newStatus is required." }, { status: 400 });
      }
      const updated = updateBookingStatus(bookingId, newStatus, caller.id);
      const customerPhone = updated.customerPhone || updated.clientMobile;
      const customerEmail = updated.customerEmail || updated.clientEmail;
      const msg =
        newStatus === "CONFIRMED"
          ? `Dear ${updated.customerName || "Customer"}, your booking ${updated.id} is CONFIRMED by M/S Dream Solutions. Our team will contact you for dispatch.`
          : newStatus === "CANCELLED"
            ? `Dear ${updated.customerName || "Customer"}, your booking ${updated.id} could not be confirmed and has been CANCELLED. Contact M/S Dream Solutions for assistance.`
            : `Dear ${updated.customerName || "Customer"}, your booking ${updated.id} status is now ${newStatus}. - M/S Dream Solutions`;

      const sentChannels = [];
      if (customerPhone) {
        await notify(msg, { owner: false, to: customerPhone, ch: "sms" }).catch(() => {});
        sentChannels.push("sms");
      }
      if (customerEmail && process.env.EMAIL_WEBHOOK_URL) {
        await dispatchWithRetry("email", customerEmail, () =>
          fetch(process.env.EMAIL_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ to: customerEmail, subject: `Booking ${updated.id} — ${newStatus}`, message: msg }),
          })
        ).catch(() => {});
        sentChannels.push("email");
      }

      return json({
        success: true,
        message: `Booking ${updated.id} updated to ${newStatus}.`,
        booking: updated,
        sentChannels,
      });
    }

    if (action === "issue_challan") {
      const challan = generateDeliveryChallan(bookingId, {
        receiverName,
        receiverSignature,
        serialNumbersIssued,
        actorId: caller.id,
      });
      return json({
        success: true,
        message: `Delivery challan ${challan.challanId} issued and acknowledged.`,
        challan,
      });
    }

    if (action === "calculate_overdue") {
      if (!actualReturnDate) {
        return json({ error: "actualReturnDate is required for overdue calculation." }, { status: 400 });
      }
      const overdueRes = calculateOverdueReturn(bookingId, actualReturnDate);
      return json({
        success: true,
        message: "Overdue return penalty computed.",
        overdue: overdueRes,
      });
    }

    return json({ error: "Invalid action. Supported: 'issue_challan' | 'calculate_overdue'." }, { status: 400 });
  } catch (err) {
    return json({ error: "Error updating booking." }, { status: 500 });
  }
}
