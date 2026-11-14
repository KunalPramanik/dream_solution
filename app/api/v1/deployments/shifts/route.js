import {
  recordShiftEvent,
  listShiftEvents,
  exportShiftComplianceCSV,
} from "../../../../../lib/deployments/shift-tracker.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const staffId = searchParams.get("staffId");
    const venueId = searchParams.get("venueId");
    const district = searchParams.get("district");
    const format = searchParams.get("format");

    if (format === "csv") {
      const csv = exportShiftComplianceCSV({ venueId, district });
      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="shift-compliance-report.csv"',
        },
      });
    }

    const events = listShiftEvents({ staffId, venueId, district });
    return Response.json({ success: true, count: events.length, events });
  } catch (err) {
    return Response.json({ error: err.message, code: "SHIFT_FETCH_ERROR" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const actorId = request.headers.get("x-user-id") || body.staffId;

    const event = recordShiftEvent({
      ...body,
      staffId: actorId,
    });

    return Response.json({ success: true, event }, { status: 201 });
  } catch (err) {
    return Response.json({ error: err.message, code: "SHIFT_RECORD_FAILED" }, { status: 400 });
  }
}
