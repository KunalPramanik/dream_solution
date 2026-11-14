import { generateWeeklyOwnerSummary } from "../../../../../lib/command/command-service.js";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = searchParams.get("format");

    const summary = generateWeeklyOwnerSummary();

    if (format === "html") {
      return new Response(summary.emailHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    if (format === "whatsapp" || format === "text") {
      return new Response(summary.whatsAppText, {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
      });
    }

    return Response.json({ success: true, ...summary });
  } catch (err) {
    return Response.json({ error: err.message, code: "WEEKLY_SUMMARY_ERROR" }, { status: 500 });
  }
}
