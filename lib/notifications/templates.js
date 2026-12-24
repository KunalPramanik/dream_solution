/**
 * Tri-lingual (EN / BN / HI) email, OTP, booking confirmation & receipt templates.
 * Uses Intl formatting and strict HTML escaping (INSTRUCTIONS.md §16, SECURITY.md §5).
 * Note: BN and HI copy requires native-speaker sign-off before final launch (SPRINTS.md Sprint 11).
 */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(paise, lang = "en") {
  const locale = lang === "bn" ? "bn-IN" : lang === "hi" ? "hi-IN" : "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format((Number(paise) || 0) / 100);
}

const COPY = {
  en: {
    brand: "M/S Dream Solutions",
    bookingSubject: (ref) => `Booking Confirmation ${ref} — M/S Dream Solutions`,
    bookingHeading: "Your surveillance booking is recorded",
    receiptSubject: (ref) => `Payment Receipt ${ref} — M/S Dream Solutions`,
    receiptHeading: "Payment Receipt",
    otpSubject: "Your Dream Solutions Verification Code",
    otpHeading: "Verification Code",
    otpNote: "This code expires in 10 minutes. Never share it with anyone.",
    refLabel: "Reference",
    amountLabel: "Amount",
    statusLabel: "Status",
    footer: "M/S Dream Solutions · Surveillance Rental & Installation · West Bengal & Pan-India",
  },
  bn: {
    brand: "মেসার্স ড্রিম সলিউশনস",
    bookingSubject: (ref) => `বুকিং নিশ্চিতকরণ ${ref} — মেসার্স ড্রিম সলিউশনস`,
    bookingHeading: "আপনার বুকিং অনুরোধ নথিভুক্ত হয়েছে",
    receiptSubject: (ref) => `পেমেন্ট রসিদ ${ref} — মেসার্স ড্রিম সলিউশনস`,
    receiptHeading: "পেমেন্ট রসিদ",
    otpSubject: "আপনার ড্রিম সলিউশনস যাচাইকরণ কোড",
    otpHeading: "যাচাইকরণ কোড",
    otpNote: "এই কোডটি ১০ মিনিটের মধ্যে মেয়াদোত্তীর্ণ হবে। এটি কারও সাথে শেয়ার করবেন না।",
    refLabel: "রেফারেন্স",
    amountLabel: "পরিমাণ",
    statusLabel: "অবস্থা",
    footer: "মেসার্স ড্রিম সলিউশনস · সিসিটিভি ভাড়া ও ইনস্টলেশন",
  },
  hi: {
    brand: "मेसर्स ड्रीम सॉल्यूशंस",
    bookingSubject: (ref) => `बुकिंग पुष्टि ${ref} — मेसर्स ड्रीम सॉल्यूशंस`,
    bookingHeading: "आपका बुकिंग अनुरोध दर्ज कर लिया गया है",
    receiptSubject: (ref) => `भुगतान रसीद ${ref} — मेसर्स ड्रीम सॉल्यूशंस`,
    receiptHeading: "भुगतान रसीद",
    otpSubject: "आपका ड्रीम सॉल्यूशंस सत्यापन कोड",
    otpHeading: "सत्यापन कोड",
    otpNote: "यह कोड 10 मिनट में समाप्त हो जाएगा। इसे किसी के साथ साझा न करें।",
    refLabel: "संदर्भ संख्या",
    amountLabel: "राशि",
    statusLabel: "स्थिति",
    footer: "मेसर्स ड्रीम सॉल्यूशंस · सीसीटीवी रेंटल और इंस्टॉलेशन",
  },
};

function wrapGlassEmail(lang, title, bodyHtml) {
  const c = COPY[lang] || COPY.en;
  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<body style="margin:0;padding:24px;background:#EEF2F5;color:#101C2C;font-family:'Source Sans 3',system-ui,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #CFD8E2;border-radius:20px;padding:24px;">
    <div style="font-size:12px;font-weight:700;color:#1F5EFF;margin-bottom:8px;">${escapeHtml(c.brand)}</div>
    <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#101C2C;">${escapeHtml(title)}</h1>
    ${bodyHtml}
    <hr style="border:none;border-top:1px solid #CFD8E2;margin:20px 0 12px;" />
    <div style="font-size:12px;color:#51657A;">${escapeHtml(c.footer)}</div>
  </div>
</body>
</html>`;
}

export function renderBookingConfirmationEmail({
  lang = "en",
  bookingRef,
  customerName,
  amountPaise = 0,
  status = "New",
}) {
  const c = COPY[lang] || COPY.en;
  const amountText = formatMoney(amountPaise, lang);
  const bodyHtml = `
    <p style="margin:0 0 12px;font-size:15px;">${escapeHtml(customerName || "")}</p>
    <p style="margin:0 0 6px;font-size:14px;"><strong>${escapeHtml(c.refLabel)}:</strong> <code>${escapeHtml(bookingRef)}</code></p>
    <p style="margin:0 0 6px;font-size:14px;"><strong>${escapeHtml(c.amountLabel)}:</strong> ${escapeHtml(amountText)}</p>
    <p style="margin:0;font-size:14px;"><strong>${escapeHtml(c.statusLabel)}:</strong> ${escapeHtml(status)}</p>
  `;
  return {
    subject: c.bookingSubject(bookingRef),
    html: wrapGlassEmail(lang, c.bookingHeading, bodyHtml),
    text: `${c.bookingHeading}\n${c.refLabel}: ${bookingRef}\n${c.amountLabel}: ${amountText}\n${c.statusLabel}: ${status}`,
  };
}

export function renderPaymentReceiptEmail({ lang = "en", bookingRef, stripeId, amountPaise, status = "Paid" }) {
  const c = COPY[lang] || COPY.en;
  const amountText = formatMoney(amountPaise, lang);
  const bodyHtml = `
    <p style="margin:0 0 6px;font-size:14px;"><strong>${escapeHtml(c.refLabel)}:</strong> <code>${escapeHtml(bookingRef)}</code></p>
    <p style="margin:0 0 6px;font-size:14px;"><strong>Transaction:</strong> <code>${escapeHtml(stripeId)}</code></p>
    <p style="margin:0 0 6px;font-size:14px;"><strong>${escapeHtml(c.amountLabel)}:</strong> ${escapeHtml(amountText)}</p>
    <p style="margin:0;font-size:14px;"><strong>${escapeHtml(c.statusLabel)}:</strong> ${escapeHtml(status)}</p>
  `;
  return {
    subject: c.receiptSubject(bookingRef),
    html: wrapGlassEmail(lang, c.receiptHeading, bodyHtml),
    text: `${c.receiptHeading}\n${c.refLabel}: ${bookingRef}\n${c.amountLabel}: ${amountText}\n${c.statusLabel}: ${status}`,
  };
}

export function renderOtpEmail({ lang = "en", code }) {
  const c = COPY[lang] || COPY.en;
  const bodyHtml = `
    <div style="font-family:monospace;font-size:28px;font-weight:700;padding:12px 16px;background:#EEF2F5;border-radius:12px;display:inline-block;">${escapeHtml(code)}</div>
    <p style="margin:12px 0 0;font-size:14px;color:#51657A;">${escapeHtml(c.otpNote)}</p>
  `;
  return {
    subject: c.otpSubject,
    html: wrapGlassEmail(lang, c.otpHeading, bodyHtml),
    text: `${c.otpHeading}: ${code}\n${c.otpNote}`,
  };
}
