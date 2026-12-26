/**
 * Laptop & Desktop Configuration Sheet & Automated PASS/FAIL Template Evaluator
 * PRD §4.3
 */

export const CONFIG_TEMPLATES = {
  WEBCASTING_LAPTOP: {
    name: "Webcasting Laptop Template",
    minCpuTier: "i5", // i5, i7, i9, Ryzen 5, Ryzen 7, Ryzen 9
    minRamGb: 16,
    minStorageGb: 256,
    storageTypeRequired: "SSD", // SSD or NVMe
    lanPortRequired: true,
    minBatteryHealthPercent: 70,
    requiredSoftware: ["VMS Client", "Browser", "AnyDesk"],
  },
  EXAM_VAULT_DESKTOP: {
    name: "Exam Vault Monitoring Desktop",
    minCpuTier: "i3",
    minRamGb: 8,
    minStorageGb: 500,
    lanPortRequired: true,
    requiredSoftware: ["VMS Client", "Antivirus"],
  },
  HQ_MONITORING_WORKSTATION: {
    name: "HQ Video Wall NVR Workstation",
    minCpuTier: "i7",
    minRamGb: 32,
    minStorageGb: 1000,
    storageTypeRequired: "NVMe",
    dedicatedGpuRequired: true,
    lanPortRequired: true,
    requiredSoftware: ["VMS Client", "Antivirus", "AnyDesk"],
  },
};

const CPU_HIERARCHY = {
  i3: 1,
  ryzen3: 1,
  i5: 2,
  ryzen5: 2,
  i7: 3,
  ryzen7: 3,
  i9: 4,
  ryzen9: 4,
};

function normalizeCpuTier(cpuString = "") {
  const clean = String(cpuString).toLowerCase().replace(/[\s-]/g, "");
  for (const [tier, rank] of Object.entries(CPU_HIERARCHY)) {
    if (clean.includes(tier)) return { tier, rank };
  }
  return { tier: "unknown", rank: 0 };
}

/**
 * Evaluates an asset configuration against a job template and outputs PASS/FAIL with specific shortfalls.
 */
export function evaluateConfigTemplate(assetConfig, templateKey = "WEBCASTING_LAPTOP") {
  const template = CONFIG_TEMPLATES[templateKey];
  if (!template) {
    throw new Error(`Unknown configuration template: ${templateKey}`);
  }

  const failedReasons = [];
  const criteria = [];

  // 1. CPU Check
  const assetCpu = normalizeCpuTier(assetConfig.cpu);
  const requiredCpu = normalizeCpuTier(template.minCpuTier);
  const cpuPass = assetCpu.rank >= requiredCpu.rank;
  criteria.push({
    criterion: "CPU Tier",
    required: template.minCpuTier,
    actual: assetConfig.cpu || "None",
    passed: cpuPass,
  });
  if (!cpuPass) {
    failedReasons.push(`CPU '${assetConfig.cpu}' is below required tier '${template.minCpuTier}'`);
  }

  // 2. RAM Check
  const ramGb = Number(assetConfig.ramGb) || 0;
  const ramPass = ramGb >= template.minRamGb;
  criteria.push({
    criterion: "RAM Capacity",
    required: `${template.minRamGb} GB`,
    actual: `${ramGb} GB`,
    passed: ramPass,
  });
  if (!ramPass) {
    failedReasons.push(`RAM ${ramGb} GB is below minimum required ${template.minRamGb} GB`);
  }

  // 3. Storage Check
  const storageGb = Number(assetConfig.storageGb) || 0;
  const storagePass = storageGb >= template.minStorageGb;
  criteria.push({
    criterion: "Storage Capacity",
    required: `${template.minStorageGb} GB`,
    actual: `${storageGb} GB`,
    passed: storagePass,
  });
  if (!storagePass) {
    failedReasons.push(`Storage ${storageGb} GB is below minimum required ${template.minStorageGb} GB`);
  }

  // 4. Storage Type Check (if required)
  if (template.storageTypeRequired) {
    const type = String(assetConfig.storageType || "").toUpperCase();
    const typePass = type.includes(template.storageTypeRequired) || type === "NVME";
    criteria.push({
      criterion: "Storage Technology",
      required: template.storageTypeRequired,
      actual: assetConfig.storageType || "HDD",
      passed: typePass,
    });
    if (!typePass) {
      failedReasons.push(
        `Storage type '${assetConfig.storageType}' does not satisfy '${template.storageTypeRequired}' requirement`
      );
    }
  }

  // 5. LAN Port Check
  if (template.lanPortRequired) {
    const lanPass = Boolean(assetConfig.hasLanPort);
    criteria.push({
      criterion: "RJ45 LAN Port",
      required: "Present",
      actual: lanPass ? "Present" : "Missing",
      passed: lanPass,
    });
    if (!lanPass) {
      failedReasons.push("Physical RJ45 Ethernet LAN port is missing");
    }
  }

  // 6. Battery Health Check (for laptops)
  if (template.minBatteryHealthPercent && assetConfig.batteryHealthPercent !== undefined) {
    const battery = Number(assetConfig.batteryHealthPercent) || 0;
    const batteryPass = battery >= template.minBatteryHealthPercent;
    criteria.push({
      criterion: "Battery Health",
      required: `>= ${template.minBatteryHealthPercent}%`,
      actual: `${battery}%`,
      passed: batteryPass,
    });
    if (!batteryPass) {
      failedReasons.push(`Battery health ${battery}% is below threshold ${template.minBatteryHealthPercent}%`);
    }
  }

  // 7. Software Check
  if (template.requiredSoftware) {
    const installed = (assetConfig.installedSoftware || []).map((s) => s.toLowerCase());
    for (const reqSw of template.requiredSoftware) {
      const swPass = installed.some((s) => s.includes(reqSw.toLowerCase()));
      criteria.push({
        criterion: `Software: ${reqSw}`,
        required: "Installed",
        actual: swPass ? "Installed" : "Missing",
        passed: swPass,
      });
      if (!swPass) {
        failedReasons.push(`Mandatory software '${reqSw}' is not installed`);
      }
    }
  }

  const passed = failedReasons.length === 0;

  return {
    template: template.name,
    result: passed ? "PASS" : "FAIL",
    passed,
    criteriaChecked: criteria,
    failedReasons,
    evaluatedAt: new Date().toISOString(),
  };
}

/**
 * Validates the hardware handover checklist before issuing
 */
export function validateHandoverChecklist({
  poweredOn,
  chargerIncluded,
  softwareVerified,
  photoCaptured,
  receiverSignature,
}) {
  const missing = [];
  if (!poweredOn) missing.push("Unit power-on verification");
  if (!chargerIncluded) missing.push("Power adapter / charger inclusion");
  if (!softwareVerified) missing.push("Software startup verification");
  if (!photoCaptured) missing.push("Unit handover photo capture");
  if (!receiverSignature) missing.push("Receiver digital signature");

  return {
    ready: missing.length === 0,
    missingItems: missing,
  };
}
