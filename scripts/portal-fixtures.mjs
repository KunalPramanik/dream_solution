import fs from "node:fs";

export function portalFixtures() {
  const seedCameras = JSON.parse(fs.readFileSync(new URL("../lib/catalog/camera-seed.json", import.meta.url), "utf8"));
  const cameras = seedCameras.map((cam) => ({
    ...cam,
    hasRealPhoto: true,
    published: cam.active !== false,
    updatedAt: "2026-12-20T10:30:00.000Z",
  }));

  const venues = [
    {
      id: "VEN-001",
      venueId: "VEN-001",
      venueName: "Kalna Block-II Polling Booth 14",
      name: "Kalna Block-II Polling Booth 14",
      district: "Purba Bardhaman",
      block: "Kalna-II",
      scenario: "ELECTION",
      radiusMeters: 200,
      geofenceRadiusMeters: 200,
      latitude: 23.2324,
      longitude: 87.8615,
      status: "ACTIVE",
      camerasInstalled: 4,
      camerasRequired: 6,
    },
    {
      id: "VEN-002",
      venueId: "VEN-002",
      venueName: "Purbasthali Exam Centre Hall 3",
      name: "Purbasthali Exam Centre Hall 3",
      district: "Purba Bardhaman",
      block: "Purbasthali-I",
      scenario: "EXAM_MONITORING",
      radiusMeters: 150,
      geofenceRadiusMeters: 150,
      latitude: 23.4512,
      longitude: 88.1324,
      status: "ACTIVE",
      camerasInstalled: 6,
      camerasRequired: 6,
    },
  ];

  const manifest = [
    {
      manifestId: "MAN-2026-001",
      venueId: "VEN-001",
      itemType: "CP Plus 4MP PTZ Dome Camera",
      assignedSerialNumber: "DS-CAM-1042",
      serialNumber: "DS-CAM-1042",
      status: "INSTALLED",
    },
    {
      manifestId: "MAN-2026-002",
      venueId: "VEN-001",
      itemType: "TrueView 2MP HD Bullet Camera",
      assignedSerialNumber: "DS-CAM-1055",
      serialNumber: "DS-CAM-1055",
      status: "INSTALLED",
    },
    {
      manifestId: "MAN-2026-003",
      venueId: "VEN-001",
      itemType: "CP Plus 8CH 4K NVR Recorder",
      assignedSerialNumber: null,
      status: "PENDING",
    },
    {
      manifestId: "MAN-2026-004",
      venueId: "VEN-001",
      itemType: "4G Router + SIM Kit",
      assignedSerialNumber: null,
      status: "PENDING",
    },
  ];

  const assets = [
    {
      serialNumber: "DS-CAM-1042",
      barcode: "DS-CAM-1042",
      brand: "CP Plus",
      model: "CP-UNC-TA41ZL-VMD",
      category: "Camera",
      specs: "4MP IR Network Bullet",
      condition: "WORKING",
      deploymentStatus: "DEPLOYED",
      currentStaffId: "EMP-2611-002",
      purchaseCostPaise: 240000,
      dailyRentalPaise: 35000,
    },
    {
      serialNumber: "DS-NVR-2201",
      barcode: "DS-NVR-2201",
      brand: "CP Plus",
      model: "CP-UNR-4K2082",
      category: "Recorder",
      specs: "8CH 4K Network Video Recorder",
      condition: "WORKING",
      deploymentStatus: "IN_DEPOT",
      currentStaffId: null,
      purchaseCostPaise: 890000,
      dailyRentalPaise: 90000,
    },
    {
      serialNumber: "DS-CAM-1077",
      barcode: "DS-CAM-1077",
      brand: "TrueView",
      model: "TV-IP3200",
      category: "Camera",
      specs: "2MP HD Bullet IP67",
      condition: "FAULTY",
      deploymentStatus: "IN_REPAIR",
      currentStaffId: null,
      purchaseCostPaise: 459900,
      dailyRentalPaise: 22000,
    },
    {
      serialNumber: "DS-4G-3104",
      barcode: "DS-4G-3104",
      brand: "TP-Link",
      model: "TL-MR100",
      category: "IT_Hardware",
      specs: "4G LTE Router",
      condition: "WORKING",
      deploymentStatus: "IN_DEPOT",
      currentStaffId: null,
      purchaseCostPaise: 450000,
      dailyRentalPaise: 20000,
    },
  ];

  const lossReports = [
    {
      reportId: "LOSS-2026-014",
      serialNumber: "DS-CAM-1077",
      conditionReported: "FAULTY",
      estimatedLossPaise: 180000,
      reason: "Water ingress in outdoor bullet housing after heavy rain",
      district: "Purba Bardhaman",
      reportedByStaffId: "EMP-2611-002",
      status: "PENDING_REVIEW",
      createdAt: "2026-12-23T10:20:00.000Z",
    },
    {
      reportId: "LOSS-2026-011",
      serialNumber: "DS-CAM-0986",
      conditionReported: "LOST",
      estimatedLossPaise: 240000,
      reason: "Camera bracket and dome missing during booth dismantling",
      district: "Bankura",
      reportedByStaffId: "EMP-2611-005",
      status: "PENDING_REVIEW",
      createdAt: "2026-12-21T16:05:00.000Z",
    },
  ];

  const bookings = [
    {
      id: "BKG-2026-0104",
      customerName: "Anirban Ghosh",
      customerPhone: "9832014567",
      venueName: "Kalna Marriage Hall",
      rentalStart: "2026-12-26",
      rentalEnd: "2026-12-28",
      totalAmountPaise: 1450000,
      advancePaidPaise: 500000,
      balanceDuePaise: 950000,
      status: "CONFIRMED",
      serviceType: "Event CCTV Rental",
      cameraCount: 6,
      cameraBrand: "CP Plus",
      cameraResolution: "4MP",
      recorderType: "8CH NVR",
      notes: "Gate and stage coverage required before 8 AM.",
      items: [
        { name: "4MP PTZ Dome Camera", qty: 2 },
        { name: "2MP Bullet Camera", qty: 4 },
      ],
      cameraPlan: {
        spaceType: "banquet",
        cameras: [
          { id: "C1", label: "Stage Wide", x: 50, y: 20, angle: 180 },
          { id: "C2", label: "Entry Gate", x: 15, y: 70, angle: 45 },
        ],
      },
    },
    {
      id: "BKG-2026-0105",
      customerName: "Purbasthali Panchayat Samiti",
      customerPhone: "9434112788",
      venueName: "Purbasthali Block Office",
      rentalStart: "2026-12-27",
      rentalEnd: "2027-01-05",
      totalAmountPaise: 4100000,
      advancePaidPaise: 4100000,
      balanceDuePaise: 0,
      status: "IN_PROGRESS",
      serviceType: "Election Webcasting",
      cameraCount: 12,
      cameraBrand: "CP Plus",
      cameraResolution: "4MP",
      recorderType: "16CH NVR",
      items: [{ name: "4MP PTZ Dome Camera", qty: 12 }],
      cameraPlan: { spaceType: "office", cameras: [] },
    },
    {
      id: "BKG-2026-0106",
      customerName: "Sourav Chatterjee",
      customerPhone: "9748156230",
      venueName: "Bardhaman Warehouse Site",
      rentalStart: "2026-12-29",
      rentalEnd: "2026-12-31",
      totalAmountPaise: 890000,
      advancePaidPaise: 200000,
      balanceDuePaise: 690000,
      status: "NEW",
      serviceType: "Construction Site Security",
      cameraCount: 4,
      items: [{ name: "2MP HD Bullet Camera", qty: 4 }],
    },
  ];

  const inquiries = [
    {
      id: "INQ-2026-311",
      name: "Rituparna Sen",
      phone: "9874512300",
      email: "rituparna.sen@example.com",
      service: "Election Webcasting",
      message: "Need live webcast at 8 polling booths in Kalna.",
      status: "NEW",
      createdAt: "2026-12-25T08:45:00.000Z",
      isDuplicate: false,
      history: [],
    },
    {
      id: "INQ-2026-309",
      name: "Dipak Roy",
      phone: "9831104589",
      email: "dipak.roy@example.com",
      service: "Event CCTV Rental",
      status: "CONTACTED",
      createdAt: "2026-12-24T14:10:00.000Z",
      isDuplicate: false,
      history: [{ status: "CONTACTED", at: "2026-12-24T16:00:00.000Z", note: "Shared package quote." }],
    },
    {
      id: "INQ-2026-305",
      name: "Murshidabad Zilla Parishad",
      phone: "9434001122",
      email: "ops@example.org",
      service: "Government Tender BOQ",
      status: "QUOTED",
      createdAt: "2026-12-22T11:30:00.000Z",
      history: [{ status: "QUOTED", at: "2026-12-23T10:15:00.000Z", note: "BOQ sent by email." }],
    },
    {
      id: "INQ-2026-302",
      name: "Sujata Mondal",
      phone: "9735567788",
      email: "sujata@example.com",
      service: "Home Security",
      status: "APPROVED",
      createdAt: "2026-12-20T09:00:00.000Z",
      history: [{ status: "APPROVED", at: "2026-12-21T12:00:00.000Z", note: "Converted to booking." }],
    },
  ];

  const staff = [
    {
      id: "EMP-2611-001",
      name: "Gopal Chakraborty",
      role: "owner",
      staffType: "Permanent",
      mobile: "9876543210",
      email: "owner@dreamsolutions.in",
      status: "ACTIVE",
      accountState: "ACTIVE",
      jurisdiction: { district: "Purba Bardhaman" },
    },
    {
      id: "EMP-2611-002",
      name: "Sujoy Das",
      role: "technician",
      staffType: "Temporary Field Technician",
      mobile: "9832123456",
      email: "sujoy.das@dreamsolutions.in",
      status: "ACTIVE",
      accountState: "ACTIVE",
      jurisdiction: { district: "Purba Bardhaman" },
      validUntil: "2027-01-15T00:00:00.000Z",
    },
    {
      id: "EMP-2611-005",
      name: "Ramesh Barman",
      role: "technician",
      staffType: "Temporary Field Technician",
      mobile: "9434556677",
      email: "ramesh.barman@dreamsolutions.in",
      status: "ACTIVE",
      accountState: "TEMP_PIN",
      jurisdiction: { district: "Bankura" },
      validUntil: "2026-12-31T00:00:00.000Z",
    },
    {
      id: "EMP-2611-008",
      name: "Farhana Khatun",
      role: "stock_manager",
      staffType: "Permanent",
      mobile: "9748221144",
      email: "farhana@dreamsolutions.in",
      status: "ACTIVE",
      accountState: "ACTIVE",
      jurisdiction: { district: "Purba Bardhaman" },
    },
  ];

  const kitAssignments = [
    {
      id: "KIT-2026-021",
      staffId: "EMP-2611-002",
      staffName: "Sujoy Das",
      status: "DEPLOYED",
      destination: {
        villageName: "Kalna",
        blockName: "Kalna-II",
        districtName: "Purba Bardhaman",
        stateName: "West Bengal",
        policeStation: "Kalna PS",
        pin: "713409",
      },
      quantities: { cameras: 4, adapters: 4, bags: 2, powerbanks: 2, nvrs: 1, routers: 1, cables: 6 },
      customFields: [{ label: "Test Meter", qty: 1, unit: "Nos" }],
      notes: "Booth 14 and 15 installation kit.",
    },
    {
      id: "KIT-2026-024",
      staffId: "EMP-2611-005",
      staffName: "Ramesh Barman",
      status: "RETURNED",
      destination: {
        villageName: "Bishnupur",
        blockName: "Bishnupur",
        districtName: "Bankura",
        stateName: "West Bengal",
        pin: "722122",
      },
      quantities: { cameras: 2, adapters: 2, bags: 1 },
    },
  ];

  const expenses = [
    {
      id: "EXP-2026-087",
      employeeId: "EMP-2611-002",
      employeeName: "Sujoy Das",
      category: "PETROL_FUEL",
      vendorName: "Kalna Filling Station",
      billDate: "2026-12-24",
      amountPaise: 84000,
      status: "SUBMITTED",
      paymentMode: "CASH",
      notes: "Booth installation site visit",
      petrolData: { odometerStart: 14200, odometerEnd: 14240, distanceKm: 40, litres: 4.2 },
      policyWarnings: [],
    },
    {
      id: "EXP-2026-084",
      employeeId: "EMP-2611-005",
      employeeName: "Ramesh Barman",
      category: "LODGING",
      vendorName: "Hotel Bishnupur",
      billDate: "2026-12-22",
      amountPaise: 125000,
      status: "SUPERVISOR_APPROVED",
      paymentMode: "UPI",
      notes: "Night halt for booth dismantling",
      policyWarnings: [{ code: "RATE_CAP_EXCEEDED", message: "Lodging above ₹1,000 cap; supervisor note required." }],
    },
    {
      id: "EXP-2026-081",
      employeeId: "EMP-2611-002",
      employeeName: "Sujoy Das",
      category: "FOOD",
      vendorName: "Anand Restaurant",
      billDate: "2026-12-20",
      amountPaise: 32000,
      status: "PAID",
      paymentMode: "CASH",
      notes: "Field team meals",
      policyWarnings: [],
    },
    {
      id: "EXP-2026-075",
      employeeId: "EMP-2611-005",
      employeeName: "Ramesh Barman",
      category: "MATERIAL_PURCHASE",
      vendorName: "Sen Electricals",
      billDate: "2026-12-18",
      amountPaise: 56000,
      status: "APPROVED",
      paymentMode: "COMPANY_ADVANCE",
      notes: "Cable clips and junction box",
      policyWarnings: [],
    },
  ];

  const expenseSummary = {
    totalSpentPaise: 2970000,
    pendingApprovalPaise: 209000,
    paidPaise: 1240000,
    totalClaimsCount: 34,
    topSpenders: [
      { employeeName: "Sujoy Das", employeeId: "EMP-2611-002", count: 12, totalPaise: 1180000 },
      { employeeName: "Ramesh Barman", employeeId: "EMP-2611-005", count: 8, totalPaise: 790000 },
    ],
    spendByCategory: {
      PETROL_FUEL: 860000,
      LODGING: 1120000,
      MATERIAL_PURCHASE: 420000,
      FOOD: 190000,
    },
    gallery: [
      {
        expenseId: "EXP-2026-081",
        amountPaise: 32000,
        employeeName: "Sujoy Das",
        category: "FOOD",
        receiptUrl: "/assets/showcase/arch-interior.jpg",
        billNumber: "AR-4821",
      },
      {
        expenseId: "EXP-2026-084",
        amountPaise: 125000,
        employeeName: "Ramesh Barman",
        category: "LODGING",
        receiptUrl: "/assets/showcase/chrome-sculpture.jpg",
        billNumber: "HB-1157",
      },
    ],
  };

  const invoices = [
    {
      id: "INV-2026-0042",
      invoiceNumber: "DS/2026-27/0042",
      invoiceDate: "2026-12-18T00:00:00.000Z",
      customerName: "Purbasthali Panchayat Samiti",
      customerGstin: "19AABCU9603R1ZM",
      taxableAmountPaise: 3200000,
      taxAmountPaise: 576000,
      grandTotalPaise: 3776000,
      balanceAmountPaise: 1776000,
      status: "PARTIALLY_PAID",
    },
    {
      id: "INV-2026-0039",
      invoiceNumber: "DS/2026-27/0039",
      invoiceDate: "2026-12-10T00:00:00.000Z",
      customerName: "Anirban Ghosh",
      customerGstin: "",
      taxableAmountPaise: 1450000,
      taxAmountPaise: 261000,
      grandTotalPaise: 1711000,
      balanceAmountPaise: 0,
      status: "PAID",
    },
    {
      id: "INV-2026-0031",
      invoiceNumber: "DS/2026-27/0031",
      invoiceDate: "2026-11-04T00:00:00.000Z",
      customerName: "Office of the District Magistrate",
      customerGstin: "19AAAGD0192F1Z5",
      taxableAmountPaise: 2100000,
      taxAmountPaise: 378000,
      grandTotalPaise: 2478000,
      balanceAmountPaise: 2478000,
      status: "OVERDUE",
    },
  ];

  const documents = [
    {
      id: "DOC-2026-0118",
      documentNumber: "DS/INV/2026-27/0118",
      documentType: "TAX_INVOICE",
      documentDate: "2026-12-22",
      clientName: "Purbasthali Panchayat Samiti",
      tenderRef: "ECI/WB/2026/T-12",
      clientGstin: "19AABCU9603R1ZM",
      billingAddress: "Purbasthali Block Office, Purba Bardhaman, 713513",
      items: [
        { description: "4MP PTZ Dome Camera Rental", quantity: 12, rateRupees: 450 },
        { description: "Installation & Commissioning", quantity: 12, rateRupees: 250 },
      ],
      grandTotalRupees: 74400,
      includeSignature: true,
      includeStamp: true,
    },
    {
      id: "DOC-2026-0114",
      documentNumber: "DS/QUO/2026-27/0114",
      documentType: "QUOTATION",
      documentDate: "2026-12-19",
      clientName: "Rituparna Sen",
      clientGstin: "",
      billingAddress: "Kalna, Purba Bardhaman",
      items: [{ description: "Event CCTV package — 8 cameras", quantity: 1, rateRupees: 42000 }],
      grandTotalRupees: 42000,
      includeSignature: false,
      includeStamp: true,
    },
  ];

  const ageing = {
    totalOutstandingPaise: 4254000,
    buckets: {
      days_0_30_paise: 1776000,
      days_31_60_paise: 0,
      days_60_90_paise: 0,
      days_90_plus_paise: 2478000,
    },
  };

  const shifts = [
    {
      shiftEventId: "SHF-2026-0912",
      istTime: "2026-12-25 08:02:11",
      staffId: "EMP-2611-002",
      staffName: "Sujoy Das",
      venueName: "Kalna Block-II Polling Booth 14",
      district: "Purba Bardhaman",
      eventType: "START",
      geofenceStatus: "INSIDE",
      syncStatus: "SYNCED",
      notes: "Shift check-in at booth gate",
    },
    {
      shiftEventId: "SHF-2026-0915",
      istTime: "2026-12-25 09:45:37",
      staffId: "EMP-2611-005",
      staffName: "Ramesh Barman",
      venueName: "Purbasthali Exam Centre Hall 3",
      district: "Purba Bardhaman",
      eventType: "MAINTENANCE",
      geofenceStatus: "INSIDE",
      syncStatus: "SYNCED",
      notes: "Replaced faulty camera power adapter",
    },
    {
      shiftEventId: "SHF-2026-0918",
      istTime: "2026-12-25 10:12:05",
      staffId: "EMP-2611-002",
      staffName: "Sujoy Das",
      venueName: "Kalna Block-II Polling Booth 14",
      district: "Purba Bardhaman",
      eventType: "PERIODIC_HEARTBEAT",
      geofenceStatus: "OUTSIDE_GEOFENCE",
      syncStatus: "OVERRIDE_PENDING",
      notes: "GPS drift while testing rooftop cable run",
    },
  ];

  const auditLogs = [
    {
      index: 42,
      timestamp: "2026-12-25T09:12:44.000Z",
      actorId: "EMP-2611-002",
      actorRole: "technician",
      action: "MANIFEST_ITEM_VERIFIED",
      entityType: "MANIFEST",
      entityId: "MAN-2026-002",
      hash: "a9f3c1e7b6d2480f9ab3c1e7b6d2480f9ab3c1e7b6d2480f9ab3c1e7b6d2480f",
    },
    {
      index: 43,
      timestamp: "2026-12-25T09:40:02.000Z",
      actorId: "EMP-2611-001",
      actorRole: "owner",
      action: "INVOICE_CREATED",
      entityType: "INVOICE",
      entityId: "INV-2026-0042",
      hash: "b18e4f2a7c9d0351eab4f2a7c9d0351eab4f2a7c9d0351eab4f2a7c9d0351eab",
    },
    {
      index: 44,
      timestamp: "2026-12-25T10:05:18.000Z",
      actorId: "EMP-2611-008",
      actorRole: "stock_manager",
      action: "STOCK_MOVEMENT_RECORDED",
      entityType: "ASSET",
      entityId: "DS-CAM-1042",
      hash: "c27d5a3b8e1f1462fbc5a3b8e1f1462fbc5a3b8e1f1462fbc5a3b8e1f1462fbc",
    },
  ];

  const alerts = [
    {
      id: "ALT-2026-091",
      title: "Camera signal drift detected",
      message: "Booth 14 camera 2 bitrate dropped below 512 kbps for 4 minutes.",
      severity: "WARNING",
      time: "10:24",
      createdAt: "2026-12-25T10:24:00.000Z",
      district: "Purba Bardhaman",
      entityId: "DS-CAM-1042",
      seen: false,
    },
    {
      id: "ALT-2026-088",
      title: "Geofence override requested",
      message: "Field heartbeat arrived 320m outside Booth 14 boundary radius.",
      severity: "HIGH",
      time: "09:52",
      createdAt: "2026-12-25T09:52:00.000Z",
      district: "Purba Bardhaman",
      entityId: "SHF-2026-0918",
      seen: false,
    },
  ];

  return {
    cameras,
    venues,
    manifest,
    assets,
    lossReports,
    bookings,
    inquiries,
    staff,
    kitAssignments,
    expenses,
    expenseSummary,
    invoices,
    documents,
    ageing,
    shifts,
    auditLogs,
    alerts,
  };
}

export async function mockPortalApi(context) {
  const fx = portalFixtures();
  await context.route("**/api/**", async (route) => {
    const url = route.request().url();
    const parsed = new URL(url);
    const p = parsed.pathname;
    let body = { ok: true, success: true };

    if (p.endsWith("/auth/permissions")) body = { ok: true, permissions: null };
    else if (p.endsWith("/command/kpis")) {
      body = {
        ok: true,
        kpis: {
          todaysVisits: 4,
          newBookings: 7,
          pendingJobs: 3,
          unitsDeployed: 38,
          stockInWarehouse: 24,
          totalStockUnits: 62,
          revenueReceivedRupees: "184500.00",
          balanceDueRupees: "42540.00",
          unseenAlerts: 2,
        },
      };
    } else if (p.endsWith("/command/telemetry")) {
      body = {
        ok: true,
        summary: { averageUptimePercent: 98.4, peakBandwidthKbps: 6144, averagePacketLossPercent: 0.3 },
        hourly: Array.from({ length: 24 }, (_, i) => ({
          hour: i,
          uptimePercent: 96 + (i % 4),
          bitrateKbps: 2000 + i * 90,
        })),
      };
    } else if (p.endsWith("/command/alerts")) {
      body = { ok: true, alerts: fx.alerts };
    } else if (p.endsWith("/command/alerts/mark-seen")) {
      body = { ok: true };
    } else if (p.endsWith("/command/audit/verify")) {
      body = {
        ok: true,
        valid: true,
        chainLength: fx.auditLogs.length,
        headHash: fx.auditLogs[fx.auditLogs.length - 1].hash,
        logs: fx.auditLogs,
      };
    } else if (p.endsWith("/command/ai-analysis")) {
      body = {
        success: true,
        healthScore: 92,
        generatedAt: new Date().toISOString(),
        metrics: { utilizationPct: 61, totalReceivablesRupees: "42540.00", unseenAlerts: 2 },
        insights: [
          {
            title: "Fleet health stable",
            detail: "98.4% average uptime over the last 24 hours.",
            severity: "success",
            targetSection: "deployments",
          },
          {
            title: "Receivables follow-up",
            detail: "2 invoices are approaching their due date.",
            severity: "warning",
            targetSection: "billing",
          },
        ],
      };
    } else if (p.endsWith("/inventory/loss-report")) {
      body = { ok: true, reports: fx.lossReports };
    } else if (p.endsWith("/inventory/assets")) {
      body = {
        ok: true,
        summary: { totalCount: 62, inDepot: 24, deployed: 38, inRepair: 2 },
        assets: fx.assets,
      };
    } else if (p.endsWith("/deployments/venues")) {
      body = { ok: true, venues: fx.venues };
    } else if (p.endsWith("/deployments/manifest")) {
      body = { ok: true, manifest: fx.manifest };
    } else if (p.endsWith("/deployments/shifts")) {
      body = { ok: true, events: fx.shifts };
    } else if (p.endsWith("/commercial/cameras")) {
      body = { ok: true, cameras: fx.cameras };
    } else if (p.endsWith("/commercial/bookings")) {
      body = { ok: true, bookings: fx.bookings };
    } else if (p.endsWith("/commercial/inquiries")) {
      body = { ok: true, inquiries: fx.inquiries };
    } else if (p.endsWith("/commercial/rates")) {
      body = {
        ok: true,
        version: 4,
        publishedVersion: 4,
        publishedAt: "2026-12-20T10:30:00.000Z",
        syncLatencySec: 1.2,
        auxFees: {
          electricianLabourPerPointPaise: 25000,
          venueSetupBaseFeePaise: 150000,
          cat6CablePerMeterPaise: 2500,
        },
        rates: {
          "4MP PTZ Dome Camera (CP Plus)": {
            category: "CCTV_CAMERA",
            dailyRentalPaise: 45000,
            purchasePaise: 1499900,
          },
          "2MP HD Bullet Camera (TrueView)": {
            category: "CCTV_CAMERA",
            dailyRentalPaise: 22000,
            purchasePaise: 459900,
          },
          "8CH 4K NVR Recorder": {
            category: "RECORDER",
            dailyRentalPaise: 65000,
            purchasePaise: 890000,
          },
          "4G Router + SIM Kit": {
            category: "NETWORK",
            dailyRentalPaise: 20000,
            purchasePaise: 450000,
          },
          "Cat-6 Outdoor Cable (per metre)": {
            category: "CABLE",
            dailyRentalPaise: 300,
            purchasePaise: 2500,
          },
        },
      };
    } else if (p.endsWith("/billing/documents")) {
      body = { ok: true, documents: fx.documents };
    } else if (p.endsWith("/billing/invoices")) {
      body = {
        ok: true,
        invoices: fx.invoices,
        invoice: { ...fx.invoices[0], invoiceNumber: "DS/2026-27/0043", balanceAmountPaise: 3776000 },
      };
    } else if (p.endsWith("/billing/ageing")) {
      body = { ok: true, report: fx.ageing };
    } else if (p.endsWith("/expenses")) {
      if (parsed.searchParams.get("summary") === "true") {
        body = { ok: true, summary: fx.expenseSummary };
      } else if (parsed.searchParams.has("advanceBalance")) {
        body = { ok: true, balance: { outstandingPaise: 350000 } };
      } else {
        body = { ok: true, expenses: fx.expenses };
      }
    } else if (p.endsWith("/staff/roster")) {
      body = { ok: true, staff: fx.staff, staffList: fx.staff };
    } else if (p.endsWith("/staff/equipment")) {
      body = { ok: true, assignments: fx.kitAssignments };
    } else if (p.endsWith("/tenants")) {
      body = {
        ok: true,
        tenants: [
          {
            id: "TEN-1001",
            accountId: "DS-TEN-2611-001",
            personName: "Anirban Ghosh",
            organisation: "Bardhaman Event Services",
            businessType: "Event Management",
            accountState: "ACTIVE",
            planId: "PLAN-PRO",
            phone: "9832014567",
            email: "anirban@example.com",
            createdAt: "2026-11-18T09:00:00.000Z",
          },
          {
            id: "TEN-1002",
            accountId: "DS-TEN-2611-002",
            personName: "Rituparna Sen",
            organisation: "Kalna Security Co-op",
            businessType: "Security Services",
            accountState: "ACTIVE",
            planId: "PLAN-STD",
            phone: "9874512300",
            email: "rituparna@example.com",
            createdAt: "2026-12-02T11:30:00.000Z",
          },
        ],
        plans: [
          {
            id: "PLAN-STD",
            name: "Standard Rental",
            period: "MONTHLY",
            priceRupees: 2999,
            userLimit: 5,
            cameraLimit: 12,
          },
          {
            id: "PLAN-PRO",
            name: "Business Pro",
            period: "YEARLY",
            priceRupees: 24999,
            userLimit: 25,
            cameraLimit: 80,
          },
        ],
      };
    } else if (p.endsWith("/delegates")) {
      body = {
        ok: true,
        delegates: [
          {
            id: "DEL-2026-014",
            userId: "DS-DEL-0041",
            name: "Sourav Chatterjee",
            phone: "9748156230",
            email: "sourav@example.com",
            template: "EVENT_MANAGER",
            revoked: false,
            createdAt: "2026-12-10T08:00:00.000Z",
          },
          {
            id: "DEL-2026-011",
            userId: "DS-DEL-0038",
            name: "Mitali Ghosh",
            phone: "9830091122",
            email: "mitali@example.com",
            template: "DISPATCH_COORDINATOR",
            revoked: false,
            createdAt: "2026-11-28T09:15:00.000Z",
          },
        ],
      };
    } else if (p.endsWith("/authority/dashboard")) {
      body = {
        ok: true,
        company: {
          legalName: "M/S Dream Solutions",
          gstin: "19AABCD1234E1Z5",
          pan: "AABCD1234E",
          msmeRegNo: "UDYAM-WB-04-0012345",
        },
        dashboard: {
          totalVenues: fx.venues.length,
          totalCamerasDeployed: 38,
          activeTechniciansCount: 6,
          openFaultsCount: 2,
          compliancePercent: 98,
          venues: fx.venues,
        },
      };
    } else if (p.endsWith("/authority/streams")) {
      body = {
        ok: true,
        streams: [
          {
            streamId: "STR-001",
            tag: "[DEMO]",
            channelNumber: 1,
            connectionStatus: "LIVE",
            venueName: "Kalna Booth 14 — Entry Gate",
            district: "Purba Bardhaman",
            cameraSerial: "DS-CAM-1042",
            resolution: "1080p",
            fps: 25,
            bitrateKbps: 2048,
          },
          {
            streamId: "STR-002",
            tag: "[DEMO]",
            channelNumber: 2,
            connectionStatus: "LIVE",
            venueName: "Kalna Booth 14 — Main Hall",
            district: "Purba Bardhaman",
            cameraSerial: "DS-CAM-1055",
            resolution: "1080p",
            fps: 25,
            bitrateKbps: 1856,
          },
          {
            streamId: "STR-003",
            tag: "[DEMO]",
            channelNumber: 3,
            connectionStatus: "LIVE",
            venueName: "Purbasthali Exam Hall 3",
            district: "Purba Bardhaman",
            cameraSerial: "DS-CAM-1061",
            resolution: "1080p",
            fps: 25,
            bitrateKbps: 1920,
          },
          {
            streamId: "STR-004",
            tag: "[DEMO]",
            channelNumber: 4,
            connectionStatus: "LIVE",
            venueName: "Purbasthali Corridor",
            district: "Purba Bardhaman",
            cameraSerial: "DS-CAM-1068",
            resolution: "1080p",
            fps: 25,
            bitrateKbps: 1760,
          },
        ],
      };
    } else if (p.endsWith("/authority/certificate")) {
      body = {
        ok: true,
        certificate: {
          certificateId: "CERT-2026-0044",
          authorityName: "District Election Officer",
          department: "Office of the District Magistrate & DEO, Purba Bardhaman",
          officialAuthRef: "ECI/WB/GEN-ELEC/2026/04",
          issuedAt: "2026-12-25T10:30:00.000Z",
          venueCount: fx.venues.length,
          signatureHash: "a9f3c1e7b6d2480f9ab3c1e7b6d2480f9ab3c1e7b6d2480f9ab3c1e7b6d2480f",
        },
      };
    } else if (p.includes("/auth/gate/")) {
      body = { ok: true };
    } else if (p.endsWith("/auth/logout")) {
      body = { ok: true };
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem(
        "ds_portal_user",
        JSON.stringify({
          user: {
            id: "EMP-2611-001",
            name: "Gopal Chakraborty",
            role: "owner",
            email: "owner@dreamsolutions.in",
            mobile: "9876543210",
            accountState: "ACTIVE",
            jurisdiction: { district: "Purba Bardhaman" },
          },
        })
      );
      localStorage.setItem("ds_intro_seen_v1", "1");
    } catch {}
  });
}
