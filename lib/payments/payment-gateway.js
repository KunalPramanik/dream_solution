import crypto from "node:crypto";

/**
 * Abstract PaymentGateway interface (PAYMENTS.md §1–3).
 * Adapters must never store card numbers or security codes.
 */
export class PaymentGateway {
  constructor(name) {
    this.name = name;
  }

  async createCheckoutSession(_params) {
    throw new Error("createCheckoutSession not implemented");
  }

  async getSessionStatus(_sessionId) {
    throw new Error("getSessionStatus not implemented");
  }

  verifyWebhookSignature(_rawBody, _signatureHeader) {
    throw new Error("verifyWebhookSignature not implemented");
  }

  async createRefund(_params) {
    throw new Error("createRefund not implemented");
  }

  async listTransactions(_params) {
    throw new Error("listTransactions not implemented");
  }
}

export class StripeGatewayAdapter extends PaymentGateway {
  constructor(config = {}) {
    super("stripe");
    this.secretKey = config.secretKey ?? process.env.STRIPE_SECRET_KEY ?? "";
    this.webhookSecret = config.webhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? "";
    this.apiBase = (config.apiBase ?? process.env.STRIPE_API_BASE ?? "https://api.stripe.com").replace(/\/+$/, "");
    this.timeoutMs = config.timeoutMs ?? 10000;
  }

  assertConfigured() {
    if (!this.secretKey) {
      const err = new Error("Stripe secret key is not configured (BLOCKED until owner supplies Stripe account/keys).");
      err.code = "PAYMENTS_UNCONFIGURED";
      err.status = 503;
      throw err;
    }
  }

  async _request(method, path, bodyParams = null, idempotencyKey = null) {
    this.assertConfigured();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const headers = {
        Authorization: `Bearer ${this.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      };
      if (idempotencyKey) {
        headers["Idempotency-Key"] = idempotencyKey;
      }

      const init = {
        method,
        headers,
        signal: controller.signal,
      };
      if (bodyParams && method !== "GET") {
        init.body = new URLSearchParams(bodyParams).toString();
      }

      const res = await fetch(`${this.apiBase}${path}`, init);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err = new Error(data?.error?.message || `Stripe API error (${res.status})`);
        err.code = data?.error?.code || "STRIPE_API_ERROR";
        err.status = res.status;
        err.declineCode = data?.error?.decline_code || null;
        throw err;
      }
      return data;
    } catch (err) {
      if (
        err.name === "AbortError" ||
        err.name === "TypeError" ||
        err.cause?.code === "ECONNREFUSED" ||
        err.code === "ECONNREFUSED"
      ) {
        const netErr = new Error("Payment gateway unreachable. Please retry shortly.");
        netErr.code = "GATEWAY_UNREACHABLE";
        netErr.status = 503;
        throw netErr;
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  async createCheckoutSession({
    bookingRef,
    amountPaise,
    currency = "INR",
    description,
    successUrl,
    cancelUrl,
    idempotencyKey,
  }) {
    const cleanCurrency = String(currency || "INR").toUpperCase();
    if (cleanCurrency !== "INR") {
      const err = new Error(`Unsupported currency "${cleanCurrency}". Only INR is accepted.`);
      err.code = "INVALID_CURRENCY";
      err.status = 400;
      throw err;
    }
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      const err = new Error("Server-computed amountPaise must be a positive integer.");
      err.code = "INVALID_AMOUNT";
      err.status = 400;
      throw err;
    }

    const params = {
      mode: "payment",
      currency: "inr",
      "line_items[0][price_data][currency]": "inr",
      "line_items[0][price_data][unit_amount]": String(amountPaise),
      "line_items[0][price_data][product_data][name]": description || `Booking ${bookingRef}`,
      "line_items[0][quantity]": "1",
      "metadata[bookingRef]": String(bookingRef),
      success_url: successUrl || "https://dreamsolutions.in/booking?status=pending",
      cancel_url: cancelUrl || "https://dreamsolutions.in/booking?status=cancelled",
    };

    return this._request("POST", "/v1/checkout/sessions", params, idempotencyKey || `chk_${bookingRef}_${amountPaise}`);
  }

  async getSessionStatus(sessionId) {
    return this._request("GET", `/v1/checkout/sessions/${encodeURIComponent(sessionId)}`);
  }

  verifyWebhookSignature(rawBody, signatureHeader, toleranceSec = 300) {
    if (!this.webhookSecret) {
      return { valid: false, reason: "MISSING_WEBHOOK_SECRET" };
    }
    if (!signatureHeader || typeof signatureHeader !== "string") {
      return { valid: false, reason: "MISSING_SIGNATURE" };
    }

    const parts = Object.fromEntries(
      signatureHeader.split(",").map((kv) => {
        const idx = kv.indexOf("=");
        return idx > 0 ? [kv.slice(0, idx).trim(), kv.slice(idx + 1).trim()] : ["", ""];
      })
    );
    const timestamp = Number(parts.t);
    const sigHex = parts.v1;

    if (!Number.isFinite(timestamp) || !sigHex) {
      return { valid: false, reason: "MALFORMED_SIGNATURE" };
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (Math.abs(nowSec - timestamp) > toleranceSec) {
      return { valid: false, reason: "TIMESTAMP_EXPIRED" };
    }

    const signedPayload = `${timestamp}.${rawBody}`;
    const expected = crypto.createHmac("sha256", this.webhookSecret).update(signedPayload).digest("hex");
    const sigBuf = Buffer.from(sigHex, "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, reason: "SIGNATURE_MISMATCH" };
    }
    return { valid: true };
  }

  async createRefund({ paymentIntentId, amountPaise, reason = "requested_by_customer", idempotencyKey }) {
    const params = {
      payment_intent: paymentIntentId,
      reason,
    };
    if (Number.isInteger(amountPaise) && amountPaise > 0) {
      params.amount = String(amountPaise);
    }
    return this._request(
      "POST",
      "/v1/refunds",
      params,
      idempotencyKey || `ref_${paymentIntentId}_${amountPaise || "full"}`
    );
  }

  async listTransactions({ limit = 100 } = {}) {
    return this._request("GET", `/v1/payment_intents?limit=${Math.min(100, Math.max(1, Number(limit) || 50))}`);
  }
}

export class RazorpayGatewayAdapter extends PaymentGateway {
  constructor(config = {}) {
    super("razorpay");
    this.keyId = config.keyId ?? process.env.RAZORPAY_KEY_ID ?? "";
    this.keySecret = config.keySecret ?? process.env.RAZORPAY_KEY_SECRET ?? "";
    this.webhookSecret = config.webhookSecret ?? process.env.RAZORPAY_WEBHOOK_SECRET ?? "";
    this.apiBase = (config.apiBase ?? process.env.RAZORPAY_API_BASE ?? "https://api.razorpay.com/v1").replace(
      /\/+$/,
      ""
    );
  }

  assertConfigured() {
    if (!this.keyId || !this.keySecret) {
      const err = new Error("Razorpay keys are not configured (BLOCKED until owner supplies Razorpay account/keys).");
      err.code = "PAYMENTS_UNCONFIGURED";
      err.status = 503;
      throw err;
    }
  }

  async createCheckoutSession({ bookingRef, amountPaise, currency = "INR" }) {
    this.assertConfigured();
    if (String(currency).toUpperCase() !== "INR") {
      const err = new Error("Only INR is supported.");
      err.status = 400;
      throw err;
    }
    if (!Number.isInteger(amountPaise) || amountPaise <= 0) {
      const err = new Error("Server-computed amountPaise must be a positive integer.");
      err.status = 400;
      throw err;
    }
    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const res = await fetch(`${this.apiBase}/orders`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt: bookingRef, notes: { bookingRef } }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.description || `Razorpay order failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return { id: data.id, url: null, order: data };
  }

  verifyWebhookSignature(rawBody, signatureHeader) {
    if (!this.webhookSecret) return { valid: false, reason: "MISSING_WEBHOOK_SECRET" };
    if (!signatureHeader) return { valid: false, reason: "MISSING_SIGNATURE" };
    const expected = crypto.createHmac("sha256", this.webhookSecret).update(rawBody).digest("hex");
    const sigBuf = Buffer.from(String(signatureHeader), "hex");
    const expBuf = Buffer.from(expected, "hex");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, reason: "SIGNATURE_MISMATCH" };
    }
    return { valid: true };
  }

  async createRefund({ paymentIntentId, amountPaise }) {
    this.assertConfigured();
    const auth = Buffer.from(`${this.keyId}:${this.keySecret}`).toString("base64");
    const res = await fetch(`${this.apiBase}/payments/${encodeURIComponent(paymentIntentId)}/refund`, {
      method: "POST",
      headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
      body: JSON.stringify(Number.isInteger(amountPaise) ? { amount: amountPaise } : {}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data?.error?.description || `Razorpay refund failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }
}

export function getPaymentGateway(provider = process.env.PAYMENT_PROVIDER || "stripe", config = {}) {
  if (provider === "stripe") {
    return new StripeGatewayAdapter(config);
  }
  if (provider === "razorpay") {
    return new RazorpayGatewayAdapter(config);
  }
  const err = new Error(`Unsupported payment provider: ${provider}`);
  err.code = "UNSUPPORTED_PROVIDER";
  err.status = 400;
  throw err;
}
