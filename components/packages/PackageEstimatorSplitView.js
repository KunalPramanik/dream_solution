"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePackageEstimate } from "../../lib/packages/usePackageEstimate";
import PackageEquipmentSelector from "./PackageEquipmentSelector";
import PackagePriceSummary from "./PackagePriceSummary";
import PopularPackagesShowcase from "./PopularPackagesShowcase";
import { SERVICES, CAMERA_RESOLUTIONS, BRANDS } from "../../lib/data";
import { Icons } from "../UI";
import { CallbackModal } from "../CallbackModal";
import Cal from "../Cal";

export default function PackageEstimatorSplitView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [tenderCallbackOpen, setTenderCallbackOpen] = useState(false);

  const {
    billingMode,
    setBillingMode,
    projectScale,
    setProjectScale,
    recorderType,
    setRecorderType,
    cameraBrand,
    setCameraBrand,
    cameraResolution,
    setCameraResolution,
    memoryCardChoice,
    setMemoryCardChoice,
    electricianOption,
    setElectricianOption,
    itBrand,
    setItBrand,
    fireBrand,
    setFireBrand,
    quantities,
    setQuantities,
    updateQuantity,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    estimate,
  } = usePackageEstimate();

  // Read URL params on mount to prefill state
  useEffect(() => {
    if (!searchParams) return;

    const serviceParam = searchParams.get("service");
    const modeParam = searchParams.get("mode");
    const scaleParam = searchParams.get("scale");
    const recorderParam = searchParams.get("rec");
    const resolutionParam = searchParams.get("mp");
    const brandParam = searchParams.get("brand");
    const camParam = searchParams.get("cam");
    const laptopParam = searchParams.get("laptop");

    if (modeParam && ["Rent", "Permanent"].includes(modeParam)) {
      setBillingMode(modeParam);
    }
    if (scaleParam && ["Single", "Bulk"].includes(scaleParam)) {
      setProjectScale(scaleParam);
    }
    if (recorderParam) {
      if (recorderParam.toLowerCase().includes("wifi")) setRecorderType("WiFi cameras (no recorder)");
      else if (recorderParam.toLowerCase() === "dvr") setRecorderType("DVR");
      else setRecorderType("NVR");
    }
    if (resolutionParam && CAMERA_RESOLUTIONS.some((r) => r.mp.toLowerCase() === resolutionParam.toLowerCase())) {
      setCameraResolution(resolutionParam.toUpperCase());
    }
    if (brandParam && BRANDS.some((b) => b.toLowerCase() === brandParam.toLowerCase())) {
      const match = BRANDS.find((b) => b.toLowerCase() === brandParam.toLowerCase());
      if (match) setCameraBrand(match);
    }

    if (serviceParam) {
      const foundService = SERVICES.find((s) => s.id === serviceParam || s.t.toLowerCase().includes(serviceParam.toLowerCase()));
      if (foundService) {
        if (foundService.defaultMode) setBillingMode(foundService.defaultMode);
        if (foundService.defaultScale) setProjectScale(foundService.defaultScale);
        if (foundService.defaultSys) setRecorderType(foundService.defaultSys);
        if (foundService.defaultMp) setCameraResolution(foundService.defaultMp);

        if (serviceParam === "election-surveillance") {
          setQuantities((prev) => ({ ...prev, cam: 16, rec: 2, monitor: 2, ups: 2, laptop: 1 }));
          setCameraBrand("CP Plus");
        } else if (serviceParam === "exam-surveillance") {
          setQuantities((prev) => ({ ...prev, cam: 24, rec: 2, monitor: 2, ups: 2, laptop: 2 }));
          setCameraBrand("CP Plus");
          setCameraResolution("5MP");
        } else if (serviceParam === "it-rental") {
          setQuantities((prev) => ({ ...prev, cam: 0, rec: 0, hdd: 0, laptop: 4, desktop: 2, printer: 1, monitor: 2 }));
        }
      }
    }

    if (camParam) updateQuantity("cam", Math.max(0, parseInt(camParam, 10) || 0));
    if (laptopParam) updateQuantity("laptop", Math.max(0, parseInt(laptopParam, 10) || 0));
  }, [searchParams]);

  const handleProceedToBooking = () => {
    // Navigate to /booking with prefilled configuration in query or session
    const bookingParams = new URLSearchParams({
      mode: billingMode,
      cam: String(quantities.cam || 0),
      rec: recorderType,
      brand: cameraBrand,
      mp: cameraResolution,
      from: startDate || "",
      to: endDate || "",
    });
    router.push(`/booking?${bookingParams.toString()}`);
  };

  const handleSelectPresetPackage = (pkg) => {
    if (!pkg?.config) return;
    const { mode, scale, rec, mp, brand, quantities: newQty } = pkg.config;
    if (mode) setBillingMode(mode);
    if (scale) setProjectScale(scale);
    if (rec) setRecorderType(rec);
    if (mp) setCameraResolution(mp);
    if (brand) setCameraBrand(brand);
    if (newQty) setQuantities({ ...newQty });
  };

  return (
    <div style={{ width: "100%" }}>
      {/* 1. Popular Pre-Configured Packages Showcase */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <span className="tag" style={{ margin: 0, marginBottom: 6, display: "inline-block" }}>
              TURN-KEY PACKAGES
            </span>
            <h2 style={{ margin: 0, fontSize: "clamp(20px, 3vw, 26px)", color: "var(--fg)" }}>
              Featured Surveillance &amp; IT Bundles
            </h2>
          </div>
          <span style={{ fontSize: 13, color: "var(--mut)", display: "none" }}>
            Select any package to auto-populate the cost estimator
          </span>
        </div>
        <p style={{ margin: "0 0 20px", fontSize: 14, color: "var(--mut)", maxWidth: 760, lineHeight: 1.6 }}>
          Choose a pre-engineered bundle designed for retail shops, factories, government elections, or university examinations.
          Click <b>Customize in Estimator</b> on any card to load its exact hardware specifications into the live pricing calculator below.
        </p>

        <PopularPackagesShowcase onSelectPackage={handleSelectPresetPackage} />
      </div>

      {/* 2. Interactive Split-View Custom Estimator */}
      <div id="custom-estimator-section" style={{ scrollMarginTop: 90, paddingTop: 16 }}>
        <div style={{ marginBottom: 20 }}>
          <span className="tag" style={{ margin: 0, marginBottom: 6, display: "inline-block" }}>
            LIVE ESTIMATOR TOOL
          </span>
          <h2 style={{ margin: 0, fontSize: "clamp(20px, 3vw, 26px)", color: "var(--fg)" }}>
            Custom Equipment Configurator &amp; Price Breakdown
          </h2>
          <p style={{ margin: "6px 0 0", fontSize: 13.5, color: "var(--mut)" }}>
            Fine-tune camera quantities, hard disks, NVRs, laptops, and electrical support. Real-time GST and deposit calculation updates automatically.
          </p>
        </div>

        <div
          className="package-estimator-split-view"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.4fr) minmax(320px, 1fr)",
            gap: 32,
            alignItems: "start",
          }}
        >
          {/* Left Column: Configurator & Calendar */}
          <div>
            {billingMode === "Rent" && (
              <div
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-lg, 12px)",
                  padding: 20,
                  marginBottom: 24,
                }}
              >
                <h3 style={{ margin: "0 0 12px", fontSize: 16, color: "var(--text)" }}>Select Rental Schedule</h3>
                <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--text-muted)" }}>
                  Pick start and end dates. Rental rates are calculated per calendar day across selected dates.
                </p>
                <Cal
                  from={startDate}
                  to={endDate}
                  setFrom={setStartDate}
                  setTo={setEndDate}
                  booked={{}}
                  total={16}
                />
                {startDate && (
                  <div style={{ marginTop: 12, fontSize: 13, color: "var(--primary)", fontWeight: 600 }}>
                    Selected: {startDate} {endDate ? `to ${endDate}` : "(1 day)"} — {estimate.rentalDays} day{estimate.rentalDays > 1 ? "s" : ""}
                  </div>
                )}
              </div>
            )}

            <PackageEquipmentSelector
              billingMode={billingMode}
              setBillingMode={setBillingMode}
              recorderType={recorderType}
              setRecorderType={setRecorderType}
              cameraBrand={cameraBrand}
              setCameraBrand={setCameraBrand}
              cameraResolution={cameraResolution}
              setCameraResolution={setCameraResolution}
              memoryCardChoice={memoryCardChoice}
              setMemoryCardChoice={setMemoryCardChoice}
              electricianOption={electricianOption}
              setElectricianOption={setElectricianOption}
              itBrand={itBrand}
              setItBrand={setItBrand}
              fireBrand={fireBrand}
              setFireBrand={setFireBrand}
              quantities={quantities}
              updateQuantity={updateQuantity}
            />
          </div>

          {/* Right Column: Sticky Price Summary (Stripe Style) */}
          <div>
            <PackagePriceSummary
              estimate={estimate}
              billingMode={billingMode}
              rentalDays={estimate.rentalDays}
              onProceed={handleProceedToBooking}
              proceedButtonText="Proceed to Booking Wizard →"
            />
          </div>
        </div>
      </div>

      {/* 3. Enterprise Tender & Custom Architecture Banner */}
      <div
        className="hud"
        style={{
          marginTop: 48,
          padding: "clamp(24px, 3.5vw, 36px)",
          borderRadius: "var(--radius-lg, 12px)",
          background: "linear-gradient(135deg, rgba(11, 95, 209, 0.08) 0%, rgba(0, 229, 255, 0.04) 100%)",
          border: "1px solid var(--a)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 24,
        }}
      >
        <div style={{ flex: 1, minWidth: 280 }}>
          <span className="tag" style={{ margin: 0, marginBottom: 8, display: "inline-block" }}>
            GOVERNMENT &amp; LARGE TENDERS
          </span>
          <h3 style={{ margin: "0 0 8px", fontSize: "clamp(18px, 2.5vw, 22px)", color: "var(--fg)" }}>
            Need 50+ Cameras, Multi-District Webcasting, or Custom SLA?
          </h3>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--mut)", lineHeight: 1.6, maxWidth: 650 }}>
            We provide official tender bids, on-site technical inspection, government billing with TDS/GST compliance,
            and dedicated standby engineers. Contact Proprietor Gopal Chakraborty directly for custom enterprise arrangements.
          </p>
        </div>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <button
            type="button"
            className="btn"
            onClick={() => setTenderCallbackOpen(true)}
            style={{
              padding: "12px 20px",
              fontSize: 13.5,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              minHeight: 44,
            }}
          >
            <Icons.Phone width={16} height={16} /> Request Tender Call Back
          </button>
          <a
            className="btn wa"
            href="/go/whatsapp?topic=tender"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              padding: "12px 18px",
              fontSize: 13.5,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              minHeight: 44,
              textDecoration: "none",
            }}
          >
            WhatsApp Discussion
          </a>
        </div>
      </div>

      {/* Tender Call Back Modal */}
      <CallbackModal
        isOpen={tenderCallbackOpen}
        onClose={() => setTenderCallbackOpen(false)}
        defaultNote="Enterprise / Tender quote request (50+ cameras or multi-district webcasting)"
      />
    </div>
  );
}
