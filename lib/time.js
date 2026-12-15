// Timezone-aware date helpers for Asia/Kolkata (IST = UTC+5:30)

export const TIMEZONE = "Asia/Kolkata";

/**
 * Returns today's date in YYYY-MM-DD format in Asia/Kolkata timezone.
 */
export function getTodayIST() {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(new Date());
}

/**
 * Formats an ISO string or Date into a readable date and time in IST.
 */
export function formatIST(date, options = {}) {
  if (!date) return "-";
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    timeZone: TIMEZONE,
    dateStyle: options.dateStyle || "short",
    timeStyle: options.timeStyle || "short",
  });
}

/**
 * Formats an ISO string or Date into a date-only string in IST (DD/MM/YYYY).
 */
export function formatDateOnlyIST(date) {
  if (!date) return "-";
  const d = typeof date === "string" || typeof date === "number" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  return d.toLocaleDateString("en-IN", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Calculates number of calendar days between two YYYY-MM-DD strings.
 */
export function daysBetween(fromStr, toStr) {
  if (!fromStr) return 1;
  const to = toStr || fromStr;
  const d1 = new Date(fromStr + "T00:00:00+05:30");
  const d2 = new Date(to + "T00:00:00+05:30");
  const diffTime = Math.max(0, d2.getTime() - d1.getTime());
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

/**
 * Adds calendar days to a YYYY-MM-DD string in Asia/Kolkata timezone.
 */
export function addDaysIST(fromStr, days) {
  if (!days || days <= 1) return fromStr || getTodayIST();
  const d = new Date((fromStr || getTodayIST()) + "T00:00:00+05:30");
  d.setDate(d.getDate() + (Number(days) - 1));
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(d);
}

/**
 * Returns current timestamp formatted as ISO string
 */
export function nowISO() {
  return new Date().toISOString();
}
