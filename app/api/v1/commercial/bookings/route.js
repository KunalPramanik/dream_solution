import { verifyToken } from "../../../../../lib/auth/jwt-session.js";
import { findUserById } from "../../../../../lib/auth/user-store.js";
import { Roles } from "../../../../../lib/auth/rbac-rls.js";
import {
  createBooking,
  getBookingsList,
  checkStockAvailability,
  generateDeliveryChallan,
  calculateOverdueReturn,
  exportBookingsToCSV,
} from "../../../../../lib/commercial/bookings-ledger.js";

const json = (data, init) => Response.json(data, init);

export async function GET(req) {
  try {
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
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    const body = await req.json();

    const booking = createBooking({
      ...body,
      actorId: caller?.id || decoded.sub,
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
    return json({ error: err.message || "Error creating booking." }, { status: err.status || 500 });
  }
}

export async function PATCH(req) {
  try {
    const authHeader = req.headers.get("authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const decoded = verifyToken(token);

    if (!decoded || !decoded.sub) {
      return json({ error: "Authentication required." }, { status: 401 });
    }

    const caller = findUserById(decoded.sub);
    const body = await req.json();
    const { action, bookingId, receiverName, receiverSignature, serialNumbersIssued, actualReturnDate } = body;

    if (!bookingId) {
      return json({ error: "bookingId is required." }, { status: 400 });
    }

    if (action === "issue_challan") {
      const challan = generateDeliveryChallan(bookingId, {
        receiverName,
        receiverSignature,
        serialNumbersIssued,
        actorId: caller?.id || decoded.sub,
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
    return json({ error: err.message || "Error updating booking." }, { status: 500 });
  }
}
