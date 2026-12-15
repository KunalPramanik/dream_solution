export const dynamic = "force-dynamic";

export async function GET(req) {
  const url = new URL(req.url);
  const ref = url.searchParams.get("ref") || "";
  const topic = url.searchParams.get("topic") || "general";
  const customText = url.searchParams.get("text") || "";

  // The owner's phone number is securely read ONLY on the server side
  const rawPhone = process.env.OWNER_PHONE || process.env.WA_PHONE_NUMBER || "";
  const cleanPhone = String(rawPhone).replace(/\D/g, "");
  const targetPhone = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;

  let message = customText;
  if (!message) {
    if (topic === "booking") {
      message = `Hello Dream Solutions, I would like to inquire regarding booking ${ref ? "ref: " + ref : ""}.`;
    } else if (topic === "request") {
      message = `Hello Dream Solutions, I would like to follow up on service request ${ref ? "ref: " + ref : ""}.`;
    } else if (topic === "billing" || topic === "invoice") {
      message = `Hello Dream Solutions, regarding invoice ${ref ? "ref: " + ref : ""}.`;
    } else {
      message = `Hello Dream Solutions, I have an inquiry regarding CCTV and IT services.`;
    }
  }

  if (!targetPhone) {
    return new Response(
      "<html><body style='font-family:sans-serif;background:#04080c;color:#fff;padding:40px;text-align:center;'><h2>WhatsApp Support</h2><p>Our WhatsApp gateway is temporarily updating. Please email us at dreamsolution97@gmail.com or use the Request a Call Back form.</p><a href='/' style='color:#00e5ff'>Return to Home</a></body></html>",
      {
        status: 200,
        headers: { "Content-Type": "text/html", "Cache-Control": "no-store, private" },
      }
    );
  }

  const waUrl = `https://wa.me/${targetPhone}?text=${encodeURIComponent(message.trim())}`;
  
  // Create 307 Temporary Redirect response with custom cache control headers
  return new Response(null, {
    status: 307,
    headers: {
      Location: waUrl,
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      Pragma: "no-cache",
      Expires: "0",
    },
  });
}
