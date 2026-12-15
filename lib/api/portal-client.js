/**
 * Shared client-side API helper for Operations Portal modules.
 * Sends HttpOnly session cookies (`credentials: "include"`) and attaches Idempotency-Key on mutations.
 */
let refreshInFlight = null;

async function refreshSessionToken() {
  if (!refreshInFlight) {
    refreshInFlight = fetch("/api/v1/auth/token/refresh", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: "{}",
    }).finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

export async function portalFetch(url, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const headers = {
    Accept: "application/json",
    ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
    ...(options.headers || {}),
  };

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method) && !headers["Idempotency-Key"]) {
    headers["Idempotency-Key"] =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new Error("You appear to be offline. Please reconnect and try again.");
  }

  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timeoutMs = Number(options.timeoutMs) || 15000;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  let res;
  try {
    res = await fetch(url, {
      credentials: "include",
      ...options,
      signal: options.signal || controller?.signal,
      headers,
    });
  } catch (networkErr) {
    if (timer) clearTimeout(timer);
    if (networkErr?.name === "AbortError") {
      throw new Error("Request timed out. Please check your connection and try again.");
    }
    throw new Error("Unable to reach server. Please check your internet connection.");
  } finally {
    if (timer) clearTimeout(timer);
  }

  if (res.status === 401 && !options._retried) {
    try {
      const refRes = await refreshSessionToken();
      if (refRes.ok) {
        res = await fetch(url, {
          credentials: "include",
          ...options,
          headers,
        });
      } else if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("ds_portal_user");
        window.dispatchEvent(new CustomEvent("ds:session-expired"));
      }
    } catch {}
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const fallbackMsg = res.status >= 500
      ? "Server error occurred. Please try again in a moment."
      : `Request failed (${res.status})`;
    const err = new Error(data.error || fallbackMsg);
    err.status = res.status;
    err.code = data.code;
    throw err;
  }
  return data;
}

export default portalFetch;
