"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "../ui/Button";
import { Icons } from "../UI";
import { CallbackModal } from "../CallbackModal";

const formatRupees = (amount) => "₹" + Math.round(amount || 0).toLocaleString("en-IN");

export default function PackagePriceSummary({
  estimate,
  billingMode,
  rentalDays,
  onProceed,
  isProceedDisabled = false,
  proceedButtonText = "Proceed to Booking →",
}) {
  const [callbackOpen, setCallbackOpen] = useState(false);
  const {
    lineItems,
    hardwareSubtotal,
    electricianFee,
    subtotalBeforeTax,
    gstAmount,
    totalAmount,
    securityDeposit,
    advancePayable,
    isRental,
  } = estimate;

  return (
    <div
      className="package-price-summary"
      style={{
        position: "sticky",
        top: 24,
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg, 12px)",
        padding: "clamp(16px, 3vw, 24px)",
        boxShadow: "var(--shadow-2)",
        color: "var(--color-text)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 8,
          marginBottom: 16,
        }}
      >
        <h3 style={{ margin: 0, fontSize: 18, color: "var(--color-text)" }}>Order Summary</h3>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            padding: "3px 8px",
            borderRadius: 6,
            background: "var(--color-surface-2)",
            color: isRental ? "var(--color-primary)" : "var(--color-success)",
            border: `1px solid ${isRental ? "var(--color-primary)" : "var(--color-success)"}`,
          }}
        >
          {isRental ? `Rental (${rentalDays} day${rentalDays > 1 ? "s" : ""})` : "Permanent Purchase"}
        </span>
      </div>

      {lineItems.length === 0 ? (
        <div style={{ padding: "24px 0", textAlign: "center", color: "var(--color-text-muted)", fontSize: 14 }}>
          No equipment selected yet. Add cameras, recorders, or IT hardware to view itemized pricing.
        </div>
      ) : (
        <div style={{ marginBottom: 16 }}>
          <div style={{ maxHeight: 240, overflowY: "auto", marginBottom: 12, paddingRight: 4 }}>
            {lineItems.map((item) => (
              <div
                key={item.key}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  padding: "6px 0",
                  fontSize: 13,
                  borderBottom: "1px dashed var(--color-border-subtle)",
                }}
              >
                <div style={{ flex: 1, paddingRight: 8 }}>
                  <div style={{ color: "var(--color-text)", fontWeight: 500 }}>{item.label}</div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: 11 }}>
                    {item.quantity} × {formatRupees(item.unitRate)}
                  </div>
                </div>
                <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatRupees(item.totalCost)}</div>
              </div>
            ))}

            {electricianFee > 0 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "6px 0",
                  fontSize: 13,
                  borderBottom: "1px dashed var(--color-border-subtle)",
                }}
              >
                <div>
                  <div style={{ color: "var(--color-text)", fontWeight: 500 }}>Certified Electrician &amp; Cabling</div>
                  <div style={{ color: "var(--color-text-muted)", fontSize: 11 }}>On-site deployment fee</div>
                </div>
                <div style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatRupees(electricianFee)}</div>
              </div>
            )}
          </div>

          <div style={{ borderTop: "1px solid var(--color-border)", paddingTop: 12 }}>
            {estimate?.hasConfiguredPricing ? (
              <>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    color: "var(--color-text-muted)",
                    marginBottom: 4,
                  }}
                >
                  <span>Subtotal (Before Tax)</span>
                  <span>{formatRupees(subtotalBeforeTax)}</span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 13,
                    color: "var(--color-text-muted)",
                    marginBottom: 8,
                  }}
                >
                  <span>GST (18% standard)</span>
                  <span>{formatRupees(gstAmount)}</span>
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 17,
                    fontWeight: 700,
                    color: "var(--color-text)",
                    paddingTop: 8,
                    borderTop: "1px solid var(--color-border)",
                    marginBottom: 12,
                  }}
                >
                  <span>Starting from</span>
                  <span style={{ color: "var(--color-primary)" }}>{formatRupees(totalAmount)}</span>
                </div>
              </>
            ) : (
              <div
                style={{
                  background: "var(--color-surface-2)",
                  border: "1px solid var(--color-border-subtle)",
                  borderRadius: 10,
                  padding: "12px 14px",
                  marginBottom: 12,
                  fontSize: 14,
                  fontWeight: 600,
                  color: "var(--color-text)",
                }}
              >
                Request a quote — final pricing is confirmed after site survey.
              </div>
            )}

            {estimate?.hasConfiguredPricing && isRental && (
              <div
                style={{
                  background: "var(--color-surface-2)",
                  border: "1px solid var(--color-border-subtle)",
                  borderRadius: 6,
                  padding: "8px 12px",
                  fontSize: 12,
                  marginBottom: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Refundable Deposit (20%)</span>
                  <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatRupees(securityDeposit)}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--color-text-muted)" }}>Advance Payable to Confirm</span>
                  <span style={{ fontWeight: 700, color: "var(--color-primary)" }}>{formatRupees(advancePayable)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {onProceed ? (
        <Button
          variant="primary"
          size="lg"
          onClick={onProceed}
          disabled={isProceedDisabled || lineItems.length === 0}
          style={{ width: "100%", justifyContent: "center" }}
        >
          {proceedButtonText}
        </Button>
      ) : (
        <Link href="/booking" style={{ textDecoration: "none", width: "100%", display: "block" }}>
          <Button
            variant="primary"
            size="lg"
            disabled={lineItems.length === 0}
            style={{ width: "100%", justifyContent: "center" }}
          >
            {proceedButtonText}
          </Button>
        </Link>
      )}

      {/* Quick Action: Request Call Back for Custom Rates */}
      <button
        type="button"
        onClick={() => setCallbackOpen(true)}
        className="btn o"
        style={{
          width: "100%",
          marginTop: 10,
          minHeight: 40,
          fontSize: 13,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          cursor: "pointer",
        }}
      >
        <Icons.Phone width={14} height={14} /> Request Call Back for Custom Rates
      </button>

      <div style={{ marginTop: 12, fontSize: 11, color: "var(--text-muted)", textAlign: "center", lineHeight: 1.4 }}>
        ✓ Formal GST Invoice issued • Verified vendor Gopal Chakraborty • Purba Bardhaman
      </div>

      {/* Call Back Modal */}
      <CallbackModal
        isOpen={callbackOpen}
        onClose={() => setCallbackOpen(false)}
        defaultNote={`Custom rate request for ${billingMode === "Rent" ? "Rental" : "Purchase"} package (${formatRupees(totalAmount)})`}
      />
    </div>
  );
}
