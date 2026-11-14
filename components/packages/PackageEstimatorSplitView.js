"use client";
import React, { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { usePackageEstimate } from "../../lib/packages/usePackageEstimate";
import PackageEquipmentSelector from "./PackageEquipmentSelector";
import PackagePriceSummary from "./PackagePriceSummary";
import { SERVICES, CAMERA_RESOLUTIONS, BRANDS } from "../../lib/data";
import Cal from "../Cal";

export default function PackageEstimatorSplitView() {
  const router = useRouter();
  const searchParams = useSearchParams();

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

  return (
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
  );
}
