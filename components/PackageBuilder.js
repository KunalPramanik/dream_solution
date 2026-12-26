"use client";
import React, { Suspense } from "react";
import PackageEstimatorSplitView from "./packages/PackageEstimatorSplitView";

/**
 * PackageBuilder Component
 * Split-view package configurator and real-time GST pricing calculator
 * conforming to Stripe clarity patterns (FE-03, CLEAN-03).
 */
export default function PackageBuilder() {
  return (
    <div
      className="package-builder-wrapper"
      style={{ maxWidth: 1280, width: "100%", margin: "0 auto", padding: "10px 0" }}
    >
      <Suspense
        fallback={
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <p>Loading package configuration and pricing tools...</p>
          </div>
        }
      >
        <PackageEstimatorSplitView />
      </Suspense>
    </div>
  );
}
