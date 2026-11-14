import { useMemo, useState } from "react";
import {
  ITEMS,
  CAMERA_BRANDS,
  IT_BRANDS,
  FIRE_SAFETY_BRANDS,
  STORAGE_BRANDS,
  CAMERA_RESOLUTIONS,
  MEMORY_CARDS,
  ELEC_PER_CAM,
  DEPOSIT_PCT,
  ADVANCE_PCT,
} from "../data";
import { daysBetween } from "../time";

/**
 * Custom hook to calculate itemized package estimates with integer-paise precision
 * and full GST (18%) itemization.
 */
export function usePackageEstimate(initialConfig = {}) {
  const [billingMode, setBillingMode] = useState(initialConfig.billingMode || "Rent");
  const [projectScale, setProjectScale] = useState(initialConfig.projectScale || "Single");
  const [recorderType, setRecorderType] = useState(initialConfig.recorderType || "NVR");
  const [cameraBrand, setCameraBrand] = useState(initialConfig.cameraBrand || "CP Plus");
  const [cameraResolution, setCameraResolution] = useState(initialConfig.cameraResolution || "4MP");
  const [memoryCardChoice, setMemoryCardChoice] = useState(initialConfig.memoryCardChoice || "None");
  const [electricianOption, setElectricianOption] = useState(initialConfig.electricianOption || "With electrician");
  const [itBrand, setItBrand] = useState(initialConfig.itBrand || "HP");
  const [fireBrand, setFireBrand] = useState(initialConfig.fireBrand || "Agni");

  const [quantities, setQuantities] = useState({
    cam: 4,
    rec: 1,
    hdd: 1,
    monitor: 1,
    ups: 0,
    box: 0,
    laptop: 0,
    desktop: 0,
    printer: 0,
    smoke: 0,
    heat: 0,
    mcp: 0,
    panel: 0,
    hooter: 0,
    gas: 0,
    pa: 0,
    ...(initialConfig.quantities || {}),
  });

  const [startDate, setStartDate] = useState(initialConfig.startDate || "");
  const [endDate, setEndDate] = useState(initialConfig.endDate || "");
  const [customRates, setCustomRates] = useState(initialConfig.customRates || {});

  const updateQuantity = (key, deltaOrValue) => {
    setQuantities((prev) => {
      const current = prev[key] || 0;
      const next = typeof deltaOrValue === "function" ? deltaOrValue(current) : deltaOrValue;
      return { ...prev, [key]: Math.max(0, next) };
    });
  };

  const estimate = useMemo(() => {
    const isRental = billingMode === "Rent";
    const rentalDays = isRental && startDate ? Math.max(1, daysBetween(startDate, endDate || startDate)) : 1;
    const isWifiOnly = recorderType === "WiFi cameras (no recorder)";

    const effectiveQuantities = { ...quantities };
    if (isWifiOnly) {
      effectiveQuantities.rec = 0;
      effectiveQuantities.hdd = 0;
    }

    const effectiveItems = ITEMS.map((item) => ({
      ...item,
      rent: customRates[item.k]?.rent ?? item.rent,
      buy: customRates[item.k]?.buy ?? item.buy,
    }));

    const lineItems = [];

    // Hardware lines
    for (const item of effectiveItems) {
      const count = effectiveQuantities[item.k] || 0;
      if (count <= 0) continue;

      let label = item.l;
      if (item.k === "cam") {
        label = `${item.l} [${cameraResolution} · ${cameraBrand}]`;
      }

      const unitRate = isRental ? item.rent * rentalDays : item.buy;
      const totalCost = unitRate * count;

      lineItems.push({
        key: item.k,
        label,
        quantity: count,
        unitRate,
        totalCost,
      });
    }

    // Memory cards
    const chosenMemory = MEMORY_CARDS.find((m) => m.size === memoryCardChoice);
    if (chosenMemory && chosenMemory.size !== "None") {
      const memQty = effectiveQuantities.cam > 0 ? effectiveQuantities.cam : 1;
      const memUnit = isRental ? chosenMemory.rent * rentalDays : chosenMemory.buy;
      lineItems.push({
        key: "memory_card",
        label: `MicroSD Card: ${chosenMemory.label}`,
        quantity: memQty,
        unitRate: memUnit,
        totalCost: memUnit * memQty,
      });
    }

    // Electrician fee
    const electricianFee = electricianOption === "With electrician"
      ? (effectiveQuantities.cam || 0) * ELEC_PER_CAM
      : 0;

    const hardwareSubtotal = lineItems.reduce((acc, line) => acc + line.totalCost, 0);
    const subtotalBeforeTax = hardwareSubtotal + electricianFee;

    // GST: 18% (9% CGST + 9% SGST)
    const gstRate = 0.18;
    const gstAmount = Math.round(subtotalBeforeTax * gstRate);
    const totalAmount = subtotalBeforeTax + gstAmount;

    // Deposit & Advance
    const securityDeposit = isRental ? Math.round((subtotalBeforeTax * DEPOSIT_PCT) / 100) : 0;
    const advancePayable = Math.round((totalAmount * ADVANCE_PCT) / 100);

    return {
      lineItems,
      rentalDays,
      isRental,
      hardwareSubtotal,
      electricianFee,
      subtotalBeforeTax,
      gstRate,
      gstAmount,
      totalAmount,
      securityDeposit,
      advancePayable,
    };
  }, [
    billingMode,
    quantities,
    recorderType,
    cameraResolution,
    cameraBrand,
    memoryCardChoice,
    electricianOption,
    startDate,
    endDate,
    customRates,
  ]);

  return {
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
    customRates,
    setCustomRates,
    estimate,
  };
}
