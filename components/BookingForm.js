"use client";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CO, BRANDS, CAMERA_RESOLUTIONS, ELEC_PER_CAM, ADVANCE_PCT } from "../lib/data";
import { Field } from "./ui/Field";
import { Input } from "./ui/Input";
import { Select } from "./ui/Select";
import { Button } from "./ui/Button";
import { PhoneInput, DatePicker } from "./ui/SpecialInputs";
import { getTodayIST } from "../lib/time";
import CameraFloorPlanner from "./booking/CameraFloorPlanner";
import { FocusMarks } from "./motion/MotionKit";
import { GlassPanel } from "./ui/index";
import { AlertTriangle, Check, MessageCircle } from "lucide-react";

function addDaysToIso(isoDate, daysToAdd) {
  const base = isoDate ? new Date(`${isoDate}T00:00:00Z`) : new Date();
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setUTCDate(base.getUTCDate() + daysToAdd);
  return base.toISOString().slice(0, 10);
}

const EVENT_TYPES = [
  { id: "election", label: "Election Surveillance & Webcasting (All India)", defaultCam: 16 },
  { id: "exam", label: "Board & University Exam Webcasting", defaultCam: 24 },
  { id: "factory", label: "Factory & Heavy Industrial Facility", defaultCam: 8 },
  { id: "commercial", label: "General Commercial Building / Office", defaultCam: 4 },
  { id: "residential", label: "Residential Home / Villa", defaultCam: 4 },
  { id: "puja", label: "Puja Pandal & Cultural Festival", defaultCam: 8 },
];

const WB_DISTRICTS = [
  "Purba Bardhaman",
  "Paschim Bardhaman",
  "Kolkata",
  "North 24 Parganas",
  "South 24 Parganas",
  "Howrah",
  "Hooghly",
  "Nadia",
  "Murshidabad",
  "Birbhum",
  "Bankura",
  "Purulia",
  "Malda",
  "Uttar Dinajpur",
  "Dakshin Dinajpur",
  "Jalpaiguri",
  "Alipurduar",
  "Cooch Behar",
  "Darjeeling",
  "Kalimpong",
  "Jhargram",
  "Paschim Medinipur",
  "Purba Medinipur",
  "Other State (Pan-India)",
];

const formatInr = (n) => "₹" + Math.round(n || 0).toLocaleString("en-IN");

function BookingFormContent() {
  const searchParams = useSearchParams();
  const todayIST = getTodayIST();

  const [currentStep, setCurrentStep] = useState(1);
  const [submissionCompleted, setSubmissionCompleted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  // Form State with clean, descriptive variable names (CLEAN-03)
  const [eventType, setEventType] = useState(EVENT_TYPES[0].id);
  const [projectScale, setProjectScale] = useState("Single");
  const [billingMode, setBillingMode] = useState("Rent");
  const [cameraCount, setCameraCount] = useState(4);
  const [recorderType, setRecorderType] = useState("NVR");
  const [cameraBrand, setCameraBrand] = useState("CP Plus");
  const [cameraResolution, setCameraResolution] = useState("4MP (2K Quad HD)");
  const [cameraCountUnsure, setCameraCountUnsure] = useState(false);
  const [showPlanner, setShowPlanner] = useState(false);
  const [cameraPlan, setCameraPlan] = useState({ spaceType: "home", cameras: [] });
  const [installationDistrict, setInstallationDistrict] = useState("Purba Bardhaman");
  const [venueAddress, setVenueAddress] = useState("");
  const [startDate, setStartDate] = useState(todayIST);
  const [endDate, setEndDate] = useState(todayIST);
  const [rentalDaysInput, setRentalDaysInput] = useState("1");
  const [electricianRequired, setElectricianRequired] = useState(true);

  // Client Details
  const [clientName, setClientName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [paymentPreference, setPaymentPreference] = useState("online_advance"); // 'online_advance' | 'pay_on_site'

  const [customRecorder, setCustomRecorder] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [customResolution, setCustomResolution] = useState("");
  const [customDistrict, setCustomDistrict] = useState("");
  const [liveDailyCamRate, setLiveDailyCamRate] = useState(250);
  const [liveBuyCamRate, setLiveBuyCamRate] = useState(3800);
  const [liveElecPerCam, setLiveElecPerCam] = useState(ELEC_PER_CAM);

  // Honeypot for bot protection
  const [botHoneypot, setBotHoneypot] = useState("");

  // Validation Errors
  const [errors, setErrors] = useState({});

  // Fetch dynamic published rates from Rate Matrix
  useEffect(() => {
    fetch("/api/public/rates")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.rates) {
          if (d.rates.cameraDailyPaise) {
            setLiveDailyCamRate(Math.round(d.rates.cameraDailyPaise / 100));
          } else {
            const camRates = Object.values(d.rates).filter((r) => r?.category === "CCTV_CAMERA");
            if (camRates.length > 0) {
              const baseCam = camRates[0];
              if (baseCam.dailyRentalPaise) setLiveDailyCamRate(Math.round(baseCam.dailyRentalPaise / 100));
              if (baseCam.purchasePaise) setLiveBuyCamRate(Math.round(baseCam.purchasePaise / 100));
            }
          }
        }
        if (d?.auxFees?.electricianLabourPerPointPaise) {
          setLiveElecPerCam(Math.round(d.auxFees.electricianLabourPerPointPaise / 100));
        }
      })
      .catch(() => {});
  }, []);

  // Prefill from URL if present
  useEffect(() => {
    if (!searchParams) return;
    const mode = searchParams.get("mode");
    const cam = searchParams.get("cam");
    const rec = searchParams.get("rec");
    const brand = searchParams.get("brand");
    const mp = searchParams.get("mp");
    const from = searchParams.get("from");
    const to = searchParams.get("to");

    if (mode && ["Rent", "Permanent"].includes(mode)) setBillingMode(mode);
    if (cam) setCameraCount(Math.max(1, parseInt(cam, 10) || 4));
    if (rec) setRecorderType(rec);
    if (brand && BRANDS.includes(brand)) setCameraBrand(brand);
    if (mp) {
      const matched = CAMERA_RESOLUTIONS.find(
        (r) => r.mp.toLowerCase() === mp.toLowerCase() || r.label.toLowerCase() === mp.toLowerCase()
      );
      setCameraResolution(matched ? matched.label : mp);
    }
    if (from) setStartDate(from);
    if (to) setEndDate(to);
  }, [searchParams]);

  // Pricing calculations
  const calculateDays = () => {
    if (billingMode !== "Rent") return 1;
    if (!startDate || !endDate) return 1;
    const d1 = new Date(startDate);
    const d2 = new Date(endDate);
    const diff = Math.ceil((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(1, diff);
  };

  const daysCount = calculateDays();
  useEffect(() => {
    setRentalDaysInput(String(daysCount));
  }, [daysCount]);
  const safeCamCount = Math.max(1, Number(cameraCount) || 1);
  const baseRatePerCameraPerDay = liveDailyCamRate;
  const baseRatePerCameraBuy = liveBuyCamRate;

  const estimatedHardwareCost =
    billingMode === "Rent" ? safeCamCount * baseRatePerCameraPerDay * daysCount : safeCamCount * baseRatePerCameraBuy;

  const electricianFee = electricianRequired ? safeCamCount * liveElecPerCam : 0;
  const subtotalBeforeGst = estimatedHardwareCost + electricianFee;
  const gstAmount = Math.round(subtotalBeforeGst * 0.18);
  const totalAmount = subtotalBeforeGst + gstAmount;
  const advancePayable = Math.round((totalAmount * ADVANCE_PCT) / 100);

  // Step Validation (3 Steps per INSTRUCTIONS.md §7)
  const validateStep = (step) => {
    const stepErrors = {};
    if (step === 1) {
      if (!eventType) stepErrors.eventType = "Please select an event or site type.";
      if (!cameraCountUnsure && cameraCount < 1) {
        stepErrors.cameraCount = "At least 1 camera is required, or select 'Not sure'.";
      }
    } else if (step === 2) {
      if (!installationDistrict) stepErrors.installationDistrict = "Please select a district.";
      if (!venueAddress.trim()) stepErrors.venueAddress = "Please enter the installation site address.";
      if (billingMode === "Rent") {
        if (!startDate) stepErrors.startDate = "Start date is required.";
        if (endDate && endDate < startDate) stepErrors.endDate = "End date cannot precede start date.";
      }
      if (!clientName.trim() || clientName.trim().length < 2) {
        stepErrors.clientName = "Please enter your full name.";
      }
      const digitsOnly = mobileNumber.replace(/\D/g, "");
      if (digitsOnly.length !== 10) {
        stepErrors.mobileNumber = "Please enter a valid 10-digit mobile number.";
      }
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setErrorMessage("");
      setCurrentStep((prev) => Math.min(3, prev + 1));
    } else {
      setErrorMessage("Please complete the highlighted required fields above before continuing.");
    }
  };

  const handlePrevStep = () => {
    setErrorMessage("");
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  // Submission & Razorpay Integration
  const handleSubmitBooking = async () => {
    if (isSubmitting) return;
    if (!validateStep(2)) {
      setCurrentStep(2);
      return;
    }
    setIsSubmitting(true);
    setErrorMessage("");

    try {
      // 1. Submit booking data to backend
      const bookingPayload = {
        kind: "book",
        hp: botHoneypot,
        data: {
          type: "Online Booking Wizard",
          eventType,
          scale: projectScale,
          mode: billingMode,
          cameraCount: cameraCountUnsure ? "Not sure" : cameraCount,
          cameraCountUnsure,
          cameraPlan: cameraPlan?.cameras?.length > 0 ? cameraPlan : null,
          recorderType,
          brand: cameraBrand,
          cameraResolution,
          district: installationDistrict,
          address: venueAddress,
          from: startDate,
          to: endDate,
          days: daysCount,
          electrician: electricianRequired ? "With electrician" : "Self-installation",
          name: clientName.trim(),
          mobile: mobileNumber.replace(/\D/g, ""),
          email: emailAddress.trim(),
          notes: specialNotes.trim(),
          paymentPreference,
          subtotal: subtotalBeforeGst,
          gst: gstAmount,
          total: totalAmount,
          advance: advancePayable,
        },
      };

      const res = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || "Failed to submit booking.");
      }

      const generatedId = data.id || "BK-" + Math.floor(1000 + Math.random() * 9000);
      setBookingReference(generatedId);

      // 2. If online advance requested, trigger Razorpay order flow
      if (paymentPreference === "online_advance" && advancePayable > 0) {
        const payRes = await fetch("/api/pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: advancePayable,
            ref: generatedId,
            customerName: clientName.trim(),
            customerMobile: mobileNumber.replace(/\D/g, ""),
          }),
        });

        const payData = await payRes.json();
        // If demo mode or Razorpay credentials not present in dev, proceed smoothly
        if (payData.demo) {
          console.info("Razorpay Gateway in Demo Mode:", payData.message);
        }
      }

      setSubmissionCompleted(true);
    } catch (err) {
      setErrorMessage(err.message || "An unexpected error occurred. Please try again or contact us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepsList = [
    { num: 1, title: "Place & Cameras", desc: "Purpose, Count & Plan" },
    { num: 2, title: "Address & Contact", desc: "Site, Dates & Mobile" },
    { num: 3, title: "Check & Confirm", desc: "Review & Book" },
  ];

  if (submissionCompleted) {
    const summaryText = `Booking Confirmed: ${bookingReference}\nName: ${clientName}\nService: ${eventType}\nCameras: ${cameraCountUnsure ? "Not sure (Technician to advise)" : `${cameraCount} x ${cameraBrand} (${cameraResolution})`}\nLocation: ${venueAddress}, ${installationDistrict}\nDates: ${startDate} to ${endDate}\nAdvance: ${formatInr(advancePayable)} / Total: ${formatInr(totalAmount)}`;
    const waUrl = `/go/whatsapp?ref=${bookingReference}&topic=booking&text=${encodeURIComponent(`Hello Dream Solutions,\n\nI have submitted booking ${bookingReference}.\n${summaryText}\n\nThank you!`)}`;

    return (
      <FocusMarks active style={{ maxWidth: 620, margin: "0 auto", padding: 14 }}>
        <GlassPanel
          className="booking-success-card vf-focus"
          data-selected="true"
          data-scene-avoid
          style={{
            padding: 32,
            textAlign: "center",
            width: "100%",
          }}
        >
          {/* Booking-Done Camera Focus Animation */}
          <div
            aria-hidden="true"
            style={{
              width: 80,
              height: 80,
              borderRadius: "50%",
              background: "var(--color-bg)",
              border: "3px solid var(--color-signal)",
              boxShadow: "0 0 0 6px rgba(255, 176, 32, 0.16)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
              position: "relative",
              animation: "pulse 1.4s ease-out 1",
            }}
          >
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--color-primary)",
                color: "var(--color-on-primary)",
                fontSize: 20,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Check size={22} strokeWidth={2.8} aria-hidden="true" />
            </div>
          </div>
          <h2 style={{ margin: "0 0 8px", fontSize: 24, color: "var(--text)" }}>Booking Request Received!</h2>
          <p style={{ margin: "0 0 16px", color: "var(--text-muted)", fontSize: 15 }}>
            Your service order has been logged into our command ledger under reference:
          </p>
          <div
            style={{
              display: "inline-block",
              padding: "8px 20px",
              background: "var(--surface-raised)",
              border: "1px dashed var(--primary)",
              borderRadius: 8,
              fontSize: 20,
              fontWeight: 700,
              color: "var(--primary)",
              fontFamily: "var(--font-mono)",
              marginBottom: 24,
            }}
          >
            {bookingReference}
          </div>

          <div
            style={{
              background: "var(--surface-raised)",
              border: "1px solid var(--border-subtle)",
              borderRadius: 8,
              padding: 16,
              textAlign: "left",
              fontSize: 13,
              lineHeight: 1.6,
              marginBottom: 24,
              color: "var(--text)",
            }}
          >
            <div>
              <b>Client:</b> {clientName} (+91 {mobileNumber})
            </div>
            <div>
              <b>Deployment:</b>{" "}
              {cameraCountUnsure ? "Not sure (Technician to advise)" : `${cameraCount} Cameras (${cameraBrand})`} •{" "}
              {billingMode}
            </div>
            {cameraPlan?.cameras?.length > 0 && (
              <div>
                <b>Floor Plan Guide:</b> {cameraPlan.cameras.length} camera(s) placed ({cameraPlan.spaceType})
              </div>
            )}
            <div>
              <b>Location:</b> {installationDistrict}
            </div>
            <div>
              <b>Dates:</b> {startDate} to {endDate} ({daysCount} days)
            </div>
            <div>
              <b>Estimated Total:</b> {formatInr(totalAmount)} (incl. 18% GST)
            </div>
            <div>
              <b>Advance:</b> {formatInr(advancePayable)} (
              {paymentPreference === "online_advance" ? "UPI/Online Requested" : "Pay on Delivery"})
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a href={waUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              <Button variant="primary" size="md">
                <MessageCircle
                  size={16}
                  strokeWidth={2.2}
                  aria-hidden="true"
                  style={{ verticalAlign: "-2px", marginRight: 6 }}
                />{" "}
                Open WhatsApp Confirmation
              </Button>
            </a>
            <Button
              variant="outline"
              size="md"
              onClick={() => {
                setSubmissionCompleted(false);
                setCurrentStep(1);
              }}
            >
              Create Another Booking
            </Button>
          </div>
        </GlassPanel>
      </FocusMarks>
    );
  }

  return (
    <div
      className="booking-wizard-container"
      style={{
        maxWidth: 760,
        margin: "0 auto",
        background: "var(--color-surface)",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-lg, 14px)",
        padding: "24px 28px",
        boxShadow: "var(--shadow-2)",
        color: "var(--color-text)",
      }}
    >
      {/* Bot Honeypot Input */}
      <input
        type="text"
        name="company_website_url"
        value={botHoneypot}
        onChange={(e) => setBotHoneypot(e.target.value)}
        style={{ display: "none" }}
        tabIndex={-1}
        autoComplete="off"
      />

      {/* Step Progress Fill Bar (33% -> 66% -> 100%) */}
      <div
        aria-hidden="true"
        style={{
          width: "100%",
          height: 5,
          borderRadius: 999,
          background: "var(--color-border-subtle)",
          overflow: "hidden",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: `${Math.round((currentStep / 3) * 100)}%`,
            height: "100%",
            background: "var(--color-primary)",
            transition: "width 280ms var(--ease-standard)",
          }}
        />
      </div>

      {/* Steps Indicator Ribbon */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 140px), 1fr))",
          gap: 8,
          marginBottom: 28,
          borderBottom: "1px solid var(--color-border-subtle)",
          paddingBottom: 18,
        }}
      >
        {stepsList.map((step) => {
          const isActive = currentStep === step.num;
          const isDone = currentStep > step.num;
          return (
            <div
              key={step.num}
              style={{
                textAlign: "center",
                opacity: isActive || isDone ? 1 : 0.55,
                borderBottom: `3px solid ${isActive ? "var(--color-primary)" : isDone ? "var(--color-success)" : "transparent"}`,
                paddingBottom: 8,
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: isDone
                    ? "var(--color-success)"
                    : isActive
                      ? "var(--color-primary)"
                      : "var(--color-surface-2)",
                  color: isDone || isActive ? "var(--color-on-primary)" : "var(--color-text-muted)",
                  fontWeight: 700,
                  fontSize: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 4,
                }}
              >
                {isDone ? <Check size={14} strokeWidth={2.8} aria-hidden="true" /> : step.num}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "var(--color-text)" }}>{step.title}</div>
              <div style={{ fontSize: 11, color: "var(--color-text-muted)" }}>{step.desc}</div>
            </div>
          );
        })}
      </div>

      {errorMessage && (
        <div
          style={{
            padding: "10px 14px",
            background: "rgba(255, 59, 78, 0.1)",
            border: "1px solid var(--danger)",
            borderRadius: 6,
            color: "var(--danger)",
            fontSize: 13,
            marginBottom: 20,
          }}
        >
          <AlertTriangle
            size={15}
            strokeWidth={2.2}
            aria-hidden="true"
            style={{ verticalAlign: "-2px", marginRight: 4 }}
          />{" "}
          {errorMessage}
        </div>
      )}

      {/* Step 1: Event / Site Type */}
      {currentStep === 1 && (
        <div>
          <h3 style={{ margin: "0 0 16px", fontSize: 18, color: "var(--text)" }}>Step 1: Purpose &amp; Site Scale</h3>
          <Field label="Deployment Sector / Purpose" required error={errors.eventType}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
              {EVENT_TYPES.map((type) => {
                const isSelected = eventType === type.id;
                return (
                  <label
                    key={type.id}
                    onClick={() => {
                      setEventType(type.id);
                      setCameraCount(type.defaultCam);
                    }}
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "12px 16px",
                      borderRadius: 8,
                      border: `1.5px solid ${isSelected ? "var(--primary)" : "var(--border)"}`,
                      background: isSelected
                        ? "color-mix(in srgb, var(--color-primary) 9%, var(--color-surface))"
                        : "var(--color-surface)",
                      cursor: "pointer",
                      transition: "border-color 0.15s ease, background-color 0.15s ease",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text)" }}>{type.label}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Recommended baseline: {type.defaultCam} surveillance channels
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="eventType"
                      checked={isSelected}
                      onChange={() => {}}
                      style={{ accentColor: "var(--primary)" }}
                    />
                  </label>
                );
              })}
            </div>
          </Field>

          <Field label="Deployment Scale" style={{ marginTop: 16 }}>
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { id: "Single", label: "Single Venue / Site" },
                { id: "Bulk", label: "Multi-Center / District-Wide (Bulk SLA)" },
              ].map((scale) => {
                const isSelected = projectScale === scale.id;
                return (
                  <button
                    key={scale.id}
                    type="button"
                    onClick={() => setProjectScale(scale.id)}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      padding: "10px 14px",
                      borderRadius: 6,
                      border: `1px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                      background: isSelected ? "rgba(31, 94, 255, 0.08)" : "var(--color-surface)",
                      color: isSelected ? "var(--color-primary)" : "var(--color-text)",
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {scale.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Billing Model" required style={{ marginTop: 16 }}>
            <div style={{ display: "flex", gap: 12 }}>
              {["Rent", "Permanent"].map((m) => {
                const isSelected = billingMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setBillingMode(m)}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      padding: "10px 14px",
                      borderRadius: 6,
                      border: `1px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                      background: isSelected ? "rgba(31, 94, 255, 0.08)" : "var(--color-surface)",
                      color: isSelected ? "var(--color-primary)" : "var(--color-text)",
                      fontWeight: 600,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {m === "Rent" ? "Temporary Rental" : "Permanent Purchase"}
                  </button>
                );
              })}
            </div>
          </Field>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              alignItems: "start",
              marginTop: 14,
            }}
          >
            <Field
              label="Number of Cameras"
              required={!cameraCountUnsure}
              error={errors.cameraCount}
              style={{ marginBottom: 0 }}
            >
              <Input
                type="number"
                min={1}
                max={500}
                disabled={cameraCountUnsure}
                value={cameraCountUnsure ? "" : cameraCount}
                placeholder={cameraCountUnsure ? "Not sure — technician will advise" : "4"}
                onChange={(e) => {
                  const raw = e.target.value.replace(/\D/g, "");
                  setCameraCount(raw === "" ? "" : Math.min(500, parseInt(raw, 10)));
                }}
                onBlur={() => {
                  if (!cameraCountUnsure && (!cameraCount || Number(cameraCount) < 1)) setCameraCount(1);
                }}
              />
              <label
                style={{
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 8,
                  fontSize: 13,
                  color: "var(--color-text-muted)",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={cameraCountUnsure}
                  onChange={(e) => setCameraCountUnsure(e.target.checked)}
                />
                <span>Not sure yet (technician will confirm during site visit)</span>
              </label>
            </Field>

            <Field label="Recorder System" required style={{ marginBottom: 0 }}>
              <Select
                value={
                  ["NVR", "DVR", "WiFi cameras (no recorder)"].includes(recorderType) ? recorderType : "__custom__"
                }
                onChange={(val) => {
                  if (val === "__custom__") setRecorderType(customRecorder || "NVR");
                  else setRecorderType(val);
                }}
                allowCustom
                customValue={customRecorder}
                onCustomChange={(v) => {
                  setCustomRecorder(v);
                  if (v.trim()) setRecorderType(v.trim());
                }}
                customOptionLabel="+ Custom System (Add Manual)"
                customPlaceholder="Enter custom recorder system"
                placeholder=""
                options={[
                  { value: "NVR", label: "Network Video Recorder (NVR - IP)" },
                  { value: "DVR", label: "Digital Video Recorder (DVR - Analog)" },
                  { value: "WiFi cameras (no recorder)", label: "Standalone WiFi Edge Cameras" },
                ]}
              />
            </Field>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              alignItems: "start",
              marginTop: 14,
            }}
          >
            <Field label="Hardware Brand" required style={{ marginBottom: 0 }}>
              <Select
                value={BRANDS.includes(cameraBrand) ? cameraBrand : "__custom__"}
                onChange={(val) => {
                  if (val === "__custom__") setCameraBrand(customBrand || BRANDS[0]);
                  else setCameraBrand(val);
                }}
                allowCustom
                customValue={customBrand}
                onCustomChange={(v) => {
                  setCustomBrand(v);
                  if (v.trim()) setCameraBrand(v.trim());
                }}
                customOptionLabel="+ Custom Brand (Add Manual)"
                customPlaceholder="Enter custom brand"
                placeholder=""
                options={BRANDS.map((b) => ({ value: b, label: b }))}
              />
            </Field>

            <Field label="Optical Resolution" required style={{ marginBottom: 0 }}>
              <Select
                value={CAMERA_RESOLUTIONS.some((r) => r.label === cameraResolution) ? cameraResolution : "__custom__"}
                onChange={(val) => {
                  if (val === "__custom__") setCameraResolution(customResolution || CAMERA_RESOLUTIONS[0].label);
                  else setCameraResolution(val);
                }}
                allowCustom
                customValue={customResolution}
                onCustomChange={(v) => {
                  setCustomResolution(v);
                  if (v.trim()) setCameraResolution(v.trim());
                }}
                customOptionLabel="+ Custom Resolution (Add Manual)"
                customPlaceholder="Enter custom resolution"
                placeholder=""
                options={CAMERA_RESOLUTIONS.map((r) => ({ value: r.label, label: r.label }))}
              />
            </Field>
          </div>

          {/* Plan my cameras (3D / 2D) */}
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              onClick={() => setShowPlanner((v) => !v)}
              className="btn o"
              style={{
                width: "100%",
                minHeight: 44,
                justifyContent: "space-between",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
              }}
            >
              <span>{showPlanner ? "Hide Camera Planner" : "Plan my cameras (3D / 2D Floor Guide)"}</span>
              <span style={{ fontSize: 12, color: "var(--color-primary)", fontWeight: 700 }}>
                {cameraPlan?.cameras?.length > 0 ? `${cameraPlan.cameras.length} placed` : "Optional"}
              </span>
            </button>
            {showPlanner && (
              <div style={{ marginTop: 12 }}>
                <CameraFloorPlanner value={cameraPlan} onChange={setCameraPlan} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Step 2: Address, Dates & Contact */}
      {currentStep === 2 && (
        <div>
          <h3 style={{ margin: "0 0 16px", fontSize: 18, color: "var(--color-text)" }}>
            Step 2: Address, Schedule &amp; Contact
          </h3>

          <Field label="District / Jurisdiction" required error={errors.installationDistrict}>
            <Select
              value={WB_DISTRICTS.includes(installationDistrict) ? installationDistrict : "__custom__"}
              onChange={(val) => {
                if (val === "__custom__") setInstallationDistrict(customDistrict || WB_DISTRICTS[0]);
                else setInstallationDistrict(val);
              }}
              allowCustom
              customValue={customDistrict}
              onCustomChange={(v) => {
                setCustomDistrict(v);
                if (v.trim()) setInstallationDistrict(v.trim());
              }}
              customOptionLabel="+ Custom District / State (Add Manual)"
              customPlaceholder="Enter custom district or state"
              placeholder=""
              options={WB_DISTRICTS.map((dist) => ({ value: dist, label: dist }))}
            />
          </Field>

          <Field label="Site Address / Venue Name" required error={errors.venueAddress}>
            <Input
              placeholder="e.g. Purbasthali High School, Kasthasali Road"
              value={venueAddress}
              onChange={(e) => setVenueAddress(e.target.value)}
            />
          </Field>

          {billingMode === "Rent" && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 16,
                alignItems: "start",
              }}
            >
              <Field label="Deployment Start Date" required error={errors.startDate} style={{ marginBottom: 0 }}>
                <DatePicker
                  value={startDate}
                  min={todayIST}
                  onChange={(val) => {
                    setStartDate(val);
                    if (val && endDate && val > endDate) setEndDate(val);
                  }}
                />
              </Field>

              <Field label="End Date" required error={errors.endDate} style={{ marginBottom: 0 }}>
                <DatePicker value={endDate} min={startDate || todayIST} onChange={(val) => setEndDate(val)} />
              </Field>

              <Field label="Rental Days" required style={{ marginBottom: 0 }}>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={rentalDaysInput}
                  placeholder="e.g. 3"
                  aria-label="Number of rental days"
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "");
                    setRentalDaysInput(raw);
                    if (!raw) return;
                    const days = Math.max(1, Math.min(365, parseInt(raw, 10) || 1));
                    const baseStart = startDate || todayIST;
                    if (!startDate) setStartDate(baseStart);
                    setEndDate(addDaysToIso(baseStart, days - 1));
                  }}
                  onBlur={() => {
                    if (!rentalDaysInput) setRentalDaysInput(String(daysCount));
                  }}
                />
              </Field>
            </div>
          )}

          <div style={{ marginTop: 8 }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 13,
                color: "var(--text)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={electricianRequired}
                onChange={(e) => setElectricianRequired(e.target.checked)}
              />
              <span>
                Include certified technician for on-site cable laying and live camera aiming (+₹{liveElecPerCam}/camera)
              </span>
            </label>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
              marginTop: 16,
            }}
          >
            <Field label="Full Name / Representative" required error={errors.clientName}>
              <Input
                placeholder="e.g. Gopal Chakraborty"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
              />
            </Field>

            <Field label="Mobile Number" required error={errors.mobileNumber}>
              <PhoneInput
                value={mobileNumber}
                onChange={(val) => setMobileNumber(String(val).replace(/\D/g, "").slice(0, 10))}
              />
            </Field>
          </div>

          <Field label="Email Address (Optional for GST Invoice)">
            <Input
              type="email"
              placeholder="e.g. client@organization.org"
              value={emailAddress}
              onChange={(e) => setEmailAddress(e.target.value)}
            />
          </Field>

          <Field label="Special Requirements / Gate Entry Rules">
            <Input
              placeholder="e.g. 24x7 power available; biometric gate clearance required"
              value={specialNotes}
              onChange={(e) => setSpecialNotes(e.target.value)}
            />
          </Field>
        </div>
      )}

      {/* Step 3: Check & Confirm */}
      {currentStep === 3 && (
        <div>
          <h3 style={{ margin: "0 0 16px", fontSize: 18, color: "var(--color-text)" }}>
            Step 3: Review &amp; Confirm Booking
          </h3>

          <div
            style={{
              background: "var(--color-bg)",
              border: "1px solid var(--color-border-subtle)",
              borderRadius: 10,
              padding: 14,
              marginBottom: 16,
              fontSize: 13,
              lineHeight: 1.65,
              color: "var(--color-text)",
            }}
          >
            <div>
              <b>Client:</b> {clientName} (+91 {mobileNumber})
            </div>
            <div>
              <b>Site &amp; District:</b> {venueAddress}, {installationDistrict}
            </div>
            <div>
              <b>Cameras:</b>{" "}
              {cameraCountUnsure
                ? "Not sure (technician will advise)"
                : `${cameraCount} × ${cameraBrand} (${cameraResolution})`}{" "}
              • {billingMode}
            </div>
            {billingMode === "Rent" && (
              <div>
                <b>Schedule:</b> {startDate} to {endDate} ({daysCount} day{daysCount > 1 ? "s" : ""})
              </div>
            )}
            {cameraPlan?.cameras?.length > 0 && (
              <div>
                <b>Camera Floor Plan:</b> {cameraPlan.spaceType} ({cameraPlan.cameras.length} camera position
                {cameraPlan.cameras.length > 1 ? "s" : ""} attached)
              </div>
            )}
          </div>

          {/* Pricing Summary Card */}
          <div
            style={{
              background: "var(--color-surface-2)",
              border: "1px solid var(--color-border)",
              borderRadius: 10,
              padding: 16,
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>Hardware &amp; Equipment Subtotal</span>
              <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatInr(estimatedHardwareCost)}</span>
            </div>
            {electricianFee > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                <span style={{ color: "var(--color-text-muted)" }}>Technician &amp; Cabling Fee</span>
                <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatInr(electricianFee)}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
              <span style={{ color: "var(--color-text-muted)" }}>GST (18% Standard)</span>
              <span style={{ fontWeight: 600, color: "var(--color-text)" }}>{formatInr(gstAmount)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 16,
                fontWeight: 700,
                borderTop: "1px solid var(--color-border-subtle)",
                paddingTop: 8,
                marginTop: 6,
                color: "var(--color-text)",
              }}
            >
              <span>Total Estimated Amount</span>
              <span style={{ color: "var(--color-primary)" }}>{formatInr(totalAmount)}</span>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 13,
                marginTop: 6,
                color: "var(--color-primary)",
                fontWeight: 600,
              }}
            >
              <span>Required Advance to Confirm (30%)</span>
              <span>{formatInr(advancePayable)}</span>
            </div>
          </div>

          <Field label="Payment Preference" required>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))",
                gap: 12,
              }}
            >
              {[
                {
                  id: "online_advance",
                  label: `Pay ${formatInr(advancePayable)} Advance Online (UPI / Card via Razorpay)`,
                },
                { id: "pay_on_site", label: "Pay Advance on Site Visit / NEFT Transfer" },
              ].map((opt) => {
                const isSelected = paymentPreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPaymentPreference(opt.id)}
                    style={{
                      minHeight: 44,
                      padding: "10px 12px",
                      borderRadius: 8,
                      border: `1.5px solid ${isSelected ? "var(--color-primary)" : "var(--color-border)"}`,
                      background: isSelected ? "var(--color-primary)" : "var(--color-surface-2)",
                      color: isSelected ? "var(--color-on-primary)" : "var(--color-text)",
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: "pointer",
                      textAlign: "center",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </Field>
        </div>
      )}

      {/* Inline Step Error Summary near Next Step */}
      {errorMessage && (
        <div
          role="alert"
          style={{
            marginTop: 18,
            padding: "10px 14px",
            borderRadius: 8,
            background: "var(--color-danger-bg, rgba(184, 11, 39, 0.12))",
            border: "1px solid var(--color-danger)",
            color: "var(--color-danger)",
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {errorMessage}
        </div>
      )}

      {/* Navigation Controls */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: 28,
          borderTop: "1px solid var(--color-border-subtle)",
          paddingTop: 18,
        }}
      >
        {currentStep > 1 ? (
          <Button variant="outline" size="md" onClick={handlePrevStep} disabled={isSubmitting}>
            ← Back
          </Button>
        ) : (
          <div />
        )}

        {currentStep < 3 ? (
          <Button variant="primary" size="md" onClick={handleNextStep}>
            Next Step →
          </Button>
        ) : (
          <Button variant="primary" size="lg" onClick={handleSubmitBooking} disabled={isSubmitting}>
            {isSubmitting ? "Logging Booking..." : "Submit Booking & Confirm →"}
          </Button>
        )}
      </div>
    </div>
  );
}

export default function BookingForm() {
  return (
    <Suspense
      fallback={
        <div style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}>
          <p>Loading booking wizard...</p>
        </div>
      }
    >
      <BookingFormContent />
    </Suspense>
  );
}
