// Business facts and public site data
// Note: Owner phone number is NEVER exposed in public client code per strict security policy.
export const CO = {
  name: "M/S DREAM SOLUTIONS",
  owner: "Gopal Chakraborty",
  title: "Proprietor",
  email: "dreamsolution97@gmail.com",
  altEmail: "contact@dreamsolutions.in",
  address: "Kasthasali, Purbasthali, Purba Bardhaman, West Bengal – 713513",
  area: "All of West Bengal and all states across India",
};

export const NAV = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/packages", "Packages"],
  ["/projects", "Projects"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export const ALL_PAGES = [
  ["/", "Home"],
  ["/services", "Services"],
  ["/cameras", "Cameras & Hardware"],
  ["/packages", "Packages & Estimate"],
  ["/booking", "Online Booking"],
  ["/home-security", "Home Security"],
  ["/business-security", "Business Security"],
  ["/election-cctv", "Election & Event CCTV"],
  ["/it-rental", "IT Equipment Rental"],
  ["/service-areas", "Service Areas"],
  ["/faq", "FAQ"],
  ["/live-feeds", "Live Camera Feeds"],
  ["/projects", "Projects & Case Studies"],
  ["/clients", "Clients & Sectors"],
  ["/why-us", "Why Choose Us"],
  ["/overview", "Company Overview"],
  ["/requests", "Custom Requests"],
  ["/about", "About Dream Solutions"],
  ["/contact", "Contact & Inquiries"],
];

export const POLICY_LINKS = [
  ["/service-policy", "CCTV & IT Service Policy (SLA)"],
  ["/fire-safety-policy", "Fire & Life Safety Policy"],
  ["/rental-policy", "Rental, Deposit & Refund Policy"],
  ["/terms", "Terms of Service"],
  ["/privacy", "Privacy Policy"],
];

export const SERVICES = [
  {
    id: "election-surveillance",
    t: "Election Surveillance & Webcasting",
    tagline: "All over India (Lok Sabha, Vidhan Sabha, Panchayat, Municipality)",
    d: "Comprehensive CCTV coverage and live webcasting across all levels of elections in West Bengal and all over India. Proven experience deploying thousands of secure camera booths.",
    i: [
      "Polling booth CCTV & live encrypted webcasting",
      "24/7 Strongroom surveillance with dual-recording redundancy",
      "Counting hall multi-angle high-resolution coverage (5MP / 4K)",
      "Central control room monitoring & command dashboards",
      "Multi-SIM 4G carrier failover routers & heavy-duty UPS power",
      "On-site certified technical operators deployed pan-India",
    ],
    defaultSys: "NVR",
    defaultMp: "5MP",
    defaultMode: "Rent",
    defaultScale: "Bulk",
  },
  {
    id: "exam-surveillance",
    t: "Examination CCTV & Live Webcasting",
    tagline: "All West Bengal districts & Pan-India exam centers",
    d: "Rigorous anti-malpractice surveillance and live streaming for government, board, university, and competitive recruitment examinations across West Bengal and India.",
    i: [
      "Madhyamik, Higher Secondary, CBSE & ICSE board examination centers",
      "College & University semester, entrance, and confidential exams",
      "Competitive recruitment tests: WBPSC, SSC, Police, Banking, Railway",
      "National level entrance exams: NEET, JEE Mains/Adv, CUET, GATE",
      "Confidential question paper opening & packing area monitoring",
      "Zero blind-spot classroom coverage with timestamped watermarking",
      "Daily compliance certificates and sealed footage delivery",
    ],
    defaultSys: "NVR",
    defaultMp: "5MP",
    defaultMode: "Rent",
    defaultScale: "Bulk",
  },
  {
    id: "camera-rental",
    t: "Camera & CCTV Rental",
    tagline: "Short-term & daily rental with instant setup",
    d: "Flexible short-term CCTV rentals for shops, godowns, weddings, private functions, and temporary sites with complete delivery, wiring, and pickup.",
    i: [
      "Dome & bullet cameras (2MP, 4MP, 5MP, 8MP 4K)",
      "NVR / DVR recording kits with surveillance hard drives",
      "WiFi standalone smart cameras with high-endurance SD cards",
      "Dedicated monitoring screens, UPS backup, and weather boxes",
    ],
    defaultSys: "NVR",
    defaultMp: "4MP",
    defaultMode: "Rent",
    defaultScale: "Single",
  },
  {
    id: "factory-industrial",
    t: "Factory & Industrial Installation",
    tagline: "Heavy-duty perimeter & warehouse systems",
    d: "Industrial-grade multi-camera installations engineered for factories, rice mills, cold storages, warehouses, and perimeter boundary security.",
    i: [
      "Heavy-duty armored & CAT6 outdoor cabling",
      "Long-range infrared and warm full-color night vision (up to 80m)",
      "High-capacity NVRs with RAID storage for months of retention",
      "Remote multi-user smartphone and control-room desktop viewing",
      "Annual Maintenance Contracts (AMC) with emergency replacement",
    ],
    defaultSys: "NVR",
    defaultMp: "5MP",
    defaultMode: "Permanent",
    defaultScale: "Single",
  },
  {
    id: "home-installation",
    t: "Home & Residential Installation",
    tagline: "Permanent home security with smartphone app",
    d: "Neat, concealed camera installations for residences, villas, housing societies, and apartment complexes with crystal-clear audio and color night vision.",
    i: [
      "Clean concealed wiring with zero damage to decor",
      "Full-color night vision cameras with two-way audio",
      "Instant mobile app notifications for motion and boundary alerts",
      "Upgrade existing older analog DVRs to modern HD/IP setups",
    ],
    defaultSys: "DVR",
    defaultMp: "4MP",
    defaultMode: "Permanent",
    defaultScale: "Single",
  },
  {
    id: "puja-event",
    t: "Puja & Event Surveillance",
    tagline: "Durga Puja, Kali Puja, melas, and large rallies",
    d: "High-density crowd management and pandal surveillance for festive pujas, public gatherings, fairs, and commercial exhibitions with fast turnarounds.",
    i: [
      "Wide-angle pandal entry, sanctum, and queue corridor cameras",
      "Live volunteer & administration control-room monitors",
      "PTZ 360-degree cameras with powerful optical zoom",
      "Standby technician on duty throughout festival days",
    ],
    defaultSys: "NVR",
    defaultMp: "4MP",
    defaultMode: "Rent",
    defaultScale: "Bulk",
  },
  {
    id: "it-rental",
    t: "IT Hardware Rental & Computers",
    tagline: "Laptops, desktops, servers, monitors & networking",
    d: "High-performance IT infrastructure for election control rooms, exam webcasting hubs, temporary offices, billing counters, and corporate setups.",
    i: [
      "Laptops: Intel Core i5/i7 & Ryzen with 8GB/16GB/32GB RAM & NVMe SSD",
      "Desktop computers with LED displays & uninterruptible power",
      "High-speed heavy-duty laser printers and document scanners",
      "Enterprise dual-band WiFi routers and 4G multi-WAN failover",
    ],
    defaultSys: "NVR",
    defaultMp: "4MP",
    defaultMode: "Rent",
    defaultScale: "Single",
    hardware: { laptop: 2, desktop: 1, printer: 1 },
  },
  {
    id: "fire-alarm-safety",
    t: "Fire Alarm, Smoke Detectors & Life Safety",
    tagline: "Sale & rental for factories, puja pandals & public buildings",
    d: "Certified optical smoke detectors, heat sensors, manual call points, and multi-zone fire alarm panels. Available for temporary event rental (pujas, melas) or permanent factory installation.",
    i: [
      "Optical smoke sensors with early-warning photoelectric chambers",
      "Rate-of-rise thermal heat sensors for kitchens, mills, and boiler rooms",
      "Manual call points (MCP break-glass switches) with strobe hooters (>85dB)",
      "4-Zone, 8-Zone and 16-Zone addressable & conventional fire panels",
      "LPG & combustible gas leak warning detectors with auto-solenoid cutoffs",
      "Puja pandal fire safety compliance certificates and 24/7 on-site standby",
    ],
    defaultSys: "Fire Panel",
    defaultMp: "4MP",
    defaultMode: "Permanent",
    defaultScale: "Bulk",
    hardware: { smoke: 8, heat: 2, mcp: 4, panel: 1, hooter: 2 },
  },
  {
    id: "naka-police-checkpost",
    t: "Highway Naka & Checkpost Surveillance",
    tagline: "Border security, ANPR license plates & rapid police barricades",
    d: "Ruggedized portable and fixed surveillance stations engineered for highway police naka checkings, district border checkpoints, and election static surveillance teams (SST).",
    i: [
      "ANPR automatic vehicle number plate capture with high-contrast IR",
      "Solar & high-capacity battery power packs for remote un-electrified nakas",
      "360-degree high-mast PTZ zoom cameras to monitor multi-lane traffic",
      "Encrypted 4G live feeds linked directly to SP and District Control Rooms",
      "Rugged all-weather IP67 armored metal bodies resistant to dust and rain",
    ],
    defaultSys: "NVR",
    defaultMp: "8MP",
    defaultMode: "Rent",
    defaultScale: "Bulk",
    hardware: { cam: 4, rec: 1, hdd: 1, ups: 1 },
  },
  {
    id: "pa-emergency-announcement",
    t: "Public Address & Emergency Evacuation Audio",
    tagline: "High-power horn speakers, megaphones & wireless microphones",
    d: "Industrial and event public address (PA) systems for crowd control, emergency announcements, puja pandals, election rallies, and factory shop floors.",
    i: [
      "Weatherproof high-power acoustic horn speakers (50W to 200W)",
      "Multi-channel mixing amplifiers with USB, Bluetooth, and siren alarms",
      "Long-range UHF wireless collar and handheld microphones",
      "Emergency battery-operated portable megaphones for field wardens",
    ],
    defaultSys: "PA System",
    defaultMp: "2MP",
    defaultMode: "Rent",
    defaultScale: "Single",
    hardware: { pa: 1, box: 1 },
  },
  {
    id: "cctv-repair-maintenance",
    t: "CCTV Repair, AMC & Upgrades",
    tagline: "Troubleshooting, cable re-laying & system overhaul",
    d: "Comprehensive diagnosis and repair of existing CCTV systems, DVR-to-NVR digital conversions, hard drive recovery, camera angle readjustments, and annual maintenance contracts (AMC).",
    i: [
      "Diagnose video loss, flickering, line distortion, and night vision failure",
      "Upgrade older analog BNC coax wiring to modern CAT6 Gigabit IP infrastructure",
      "Replace faulty SMPS power boxes, BNC connectors, PoE switches, and damaged cables",
      "Annual Maintenance Contracts (AMC) with guaranteed 4-hour on-site technician response",
    ],
    defaultSys: "NVR",
    defaultMp: "4MP",
    defaultMode: "Permanent",
    defaultScale: "Single",
  },
  {
    id: "websites-apps",
    t: "Websites & Management Systems",
    tagline: "Custom web development & mobile portals",
    d: "Robust, tailor-made business websites, staff field consoles, attendance systems, and inventory portals built for local enterprises and contractors.",
    i: [
      "High-speed responsive business websites",
      "Employee attendance & GPS job tracking portals",
      "Secure hosting, maintenance, domain, and data protection",
    ],
    defaultSys: "NVR",
    defaultMp: "2MP",
    defaultMode: "Permanent",
    defaultScale: "Single",
  },
];

export const CAMERA_BRANDS = [
  "CP Plus",
  "TrueView",
  "NexusView",
  "Hikvision",
  "Dahua",
  "Uniview (UNV)",
  "Honeywell",
  "Bosch",
  "Panasonic",
  "Godrej Security",
];

export const IT_BRANDS = [
  "HP",
  "Dell",
  "Lenovo",
  "Acer",
  "Asus",
  "Apple (Mac Mini / MacBook)",
  "Intel Surveillance Workstations",
];

export const FIRE_SAFETY_BRANDS = ["Agni", "Apollo", "Ravel", "Honeywell Morley", "Schneider Electric", "Ceasefire"];

export const STORAGE_BRANDS = [
  "Western Digital (WD Purple)",
  "Seagate (SkyHawk AI)",
  "Toshiba (S300 Surveillance)",
  "SanDisk High Endurance",
  "Kingston",
  "Samsung EVO",
];

export const BRANDS = [...CAMERA_BRANDS, ...IT_BRANDS, ...FIRE_SAFETY_BRANDS, ...STORAGE_BRANDS];

export const CAMERA_RESOLUTIONS = [
  {
    mp: "2MP",
    label: "2 Megapixel (1080p Full HD)",
    lens: "3.6mm / 2.8mm Wide",
    fps: "25/30 FPS",
    bestFor: "Small retail shops, office cabins, residential rooms, reception desks",
    details:
      "Crisp 1920x1080 resolution. Clear facial recognition up to 12-15 ft. Highly efficient storage and minimal bandwidth consumption.",
  },
  {
    mp: "3MP",
    label: "3 Megapixel (2K Lite)",
    lens: "2.8mm Ultra-wide",
    fps: "25 FPS",
    bestFor: "Apartment gates, parking lots, staircase landings, small warehouses",
    details: "2048x1536 resolution. Extra vertical pixels for taller entryways and wider viewing angles.",
  },
  {
    mp: "4MP",
    label: "4 Megapixel (2K Quad HD)",
    lens: "2.8mm / 4mm Fixed Lens",
    fps: "25/30 FPS",
    bestFor: "Cash counters, billing desks, jewellery stores, school hallways",
    details:
      "2560x1440 resolution. Sharp readability for currency denominations, register receipts, and vehicle license plates up to 25 ft.",
  },
  {
    mp: "5MP",
    label: "5 Megapixel (Super HD)",
    lens: "3.6mm / 6mm Motorized",
    fps: "25 FPS",
    bestFor: "Exam centers, strongrooms, polling booths, university test halls, factory floors",
    details:
      "2592x1944 resolution. Super HD detail across wide halls; anti-cheating zero-blindspot compliance with crystal-clear student desk identification.",
  },
  {
    mp: "8MP",
    label: "8 Megapixel (4K Ultra HD)",
    lens: "Varifocal / PTZ 25x Zoom",
    fps: "25/30 FPS",
    bestFor: "Election counting halls, massive puja pandals, public rallies, large perimeter boundaries",
    details:
      "3840x2160 true 4K resolution. Allows deep digital zoom into critical areas without pixelation. Pristine evidentiary recording.",
  },
];

export const CAMERA_SYSTEM_GUIDE = [
  {
    scenario: "School, College & Competitive Exam Centers",
    recommended: "5MP Super HD + NVR + Dual 4G Multi-SIM Router + UPS",
    reasons:
      "Provides anti-cheating coverage with zero blind spots, confidential question room tracking, and certified real-time webcasting without stream drops.",
    mp: "5MP",
    brand: "CP Plus / TrueView / Hikvision",
  },
  {
    scenario: "Election Polling Booths & Strongrooms (All India)",
    recommended: "4MP / 5MP Dome & Bullet + 24/7 Redundant NVR + UPS",
    reasons:
      "Approved Election Commission standard: continuous dual-backup recording, watermarked timestamps, and encrypted remote streaming to DEO control rooms.",
    mp: "5MP",
    brand: "CP Plus / NexusView / TrueView",
  },
  {
    scenario: "Election Counting Halls & Large Grounds",
    recommended: "8MP 4K Ultra HD + PTZ 360° Zoom + Multi-Screen Video Wall",
    reasons: "Captures every table and EVM movement with deep optical/digital zoom and zero motion blur.",
    mp: "8MP",
    brand: "Hikvision / Dahua / CP Plus",
  },
  {
    scenario: "Shops, Showrooms & Cash Billing Counters",
    recommended: "4MP Quad HD Color Night Vision + Audio Mic + 1TB Hard Disk",
    reasons:
      "Clear currency denomination verification, transaction audio recording, and continuous night monitoring in full color.",
    mp: "4MP",
    brand: "CP Plus / TrueView / Dahua",
  },
  {
    scenario: "Homes, Villas & Housing Societies",
    recommended: "2MP or 4MP Smart WiFi / IP Cameras + Smartphone App",
    reasons: "Simple to use, instant intrusion alerts to your smartphone, warm night-light, and neat concealed wiring.",
    mp: "2MP",
    brand: "CP Plus / TrueView / NexusView",
  },
  {
    scenario: "Factories, Rice Mills & Industrial Perimeters",
    recommended: "5MP / 8MP Heavy-Duty Bullet Cameras (IP67) + 16/32-Ch NVR",
    reasons:
      "Armored weatherproof metal bodies, long-distance night vision up to 80 meters, and high-temperature tolerance.",
    mp: "5MP",
    brand: "Uniview / Dahua / Hikvision",
  },
  {
    scenario: "Durga Puja, Kali Puja & Public Mela Pandals",
    recommended: "4MP Bullet + High-mast PTZ Cameras + On-site Control Room",
    reasons: "Crowd surge monitoring, volunteer screen displays, and fast setup and dismantling within hours.",
    mp: "4MP",
    brand: "TrueView / CP Plus / NexusView",
  },
];

export const MEMORY_CARDS = [
  { size: "None", label: "None (Using DVR/NVR Hard Disk)", rent: 0, buy: 0 },
  { size: "32GB", label: "32 GB Class 10 Surveillance MicroSD (2-3 days continuous HD)", rent: 30, buy: 450 },
  { size: "64GB", label: "64 GB High-Endurance MicroSD (5-7 days continuous HD)", rent: 50, buy: 750 },
  { size: "128GB", label: "128 GB High-Endurance MicroSD (12-15 days continuous HD)", rent: 90, buy: 1350 },
  { size: "256GB", label: "256 GB Surveillance Grade MicroSD (25-30 days continuous HD)", rent: 160, buy: 2400 },
];

export const IT_CONFIG_OPTIONS = {
  processors: [
    "Intel Core i3 (10th/12th Gen)",
    "Intel Core i5 (Recommended for NVR & Webcasting)",
    "Intel Core i7 (Heavy Multi-Stream Video Server)",
    "AMD Ryzen 5 (High Efficiency)",
    "AMD Ryzen 7 (Multi-Core Processing)",
  ],
  rams: ["8 GB DDR4", "16 GB DDR4/DDR5 (Recommended for 16-Ch Webcasting)", "32 GB DDR5 (Video Wall Matrix Control)"],
  storages: [
    "256 GB High-Speed NVMe SSD",
    "512 GB High-Speed NVMe SSD (Recommended)",
    "1 TB NVMe SSD + 1TB Backup HDD",
  ],
  gpus: [
    "Integrated UHD / Radeon Graphics",
    "4 GB Dedicated NVIDIA GeForce (H.265 Hardware Decoding)",
    "8 GB Dedicated NVIDIA RTX (Multi-Display Matrix)",
  ],
  oses: ["Windows 11 Pro 64-bit", "Windows 10 Pro 64-bit", "Ubuntu Linux LTS 64-bit"],
  purposes: [
    "CCTV Control Room Live Multi-Screen Monitoring",
    "Exam Live Webcasting & Anti-Cheating Surveillance Hub",
    "Election Strongroom / Counting Center Hub",
    "Temporary Office Billing & Event Registration Desk",
    "High-Volume Data Entry & Document Scanning",
  ],
};

export const STATS = [
  [1200, "+", "Cameras installed"],
  [180, "+", "Election & Exam centers"],
  [24, "/7", "Local on-call support"],
  [7, "", "Major brands supported"],
];

export const PROJECTS = [
  {
    t: "Lok Sabha Parliamentary Election Surveillance",
    l: "Election",
    a: "Pan-India / Multi-State",
    d: "Multi-booth CCTV deployment, encrypted cloud webcasting, and 24/7 strongroom monitoring with backup power and multi-SIM 4G routers.",
  },
  {
    t: "State Board & University Examination Webcasting",
    l: "Exam",
    a: "Purba Bardhaman, Kolkata & West Bengal",
    d: "Comprehensive CCTV coverage for secondary, higher secondary, and university examinations. Live proctoring streams transmitted to board headquarters.",
  },
  {
    t: "Government Competitive Recruitment Exam CCTV",
    l: "Exam",
    a: "West Bengal & Neighboring States",
    d: "Anti-malpractice surveillance setup across test venues for public service and recruitment boards with tamper-proof footage custody.",
  },
  {
    t: "Assembly & Panchayat Election Booth Cameras",
    l: "Election",
    a: "West Bengal & Eastern India",
    d: "Rapid deployment of temporary surveillance cameras and central monitoring screens across rural and urban polling stations.",
  },
  {
    t: "Factory & Industrial Perimeter Coverage",
    l: "Factory",
    a: "Purba Bardhaman & Durgapur Belt",
    d: "Heavy-duty perimeter boundary, entry gate, and raw material yard multi-camera NVR system with 80m night vision.",
  },
  {
    t: "Residential Security Installation",
    l: "Home",
    a: "Purbasthali, Kalna & Nabadwip",
    d: "Full multi-camera home setup with full-color night vision, two-way audio, and secure smartphone viewing.",
  },
  {
    t: "Community Puja Pandal & Mela Surveillance",
    l: "Puja",
    a: "Purba Bardhaman & Nadia",
    d: "Crowd control and sanctum surveillance with live monitors for committee volunteers and local police control desks.",
  },
  {
    t: "Out-of-State Infrastructure & Event Rental",
    l: "Rental",
    a: "Other states across India",
    d: "Turnkey equipment rental, logistical delivery, and technical support teams dispatched outside West Bengal.",
  },
  {
    t: "Commercial Showroom & Retail Security",
    l: "Commercial",
    a: "Burdwan, Katwa & Purbasthali",
    d: "High-resolution 4MP cash counter billing audio-video recording, entrance face capture, and off-site cloud storage backup.",
  },
];

export const CLIENTS = [
  "District Election Offices & Returning Officers (All India)",
  "West Bengal & National Examination Boards (WBBSE, WBCHSE, CBSE, ICSE)",
  "Staff Selection & Public Service Commissions (WBPSC, SSC, Police, Banking)",
  "State & Central Universities and Autonomous Colleges",
  "Factories, Rice Mills & Industrial Warehouses",
  "Shops, Commercial Showrooms & Jewellery Stores",
  "Housing Societies & Gated Residential Complexes",
  "Puja Committees, Mela Organizers & Cultural Clubs",
  "Private Residences & Commercial Offices",
];

export const WHY = [
  [
    "Pan-India reach",
    "We serve all of West Bengal and all states across India with prompt delivery and technical staff.",
  ],
  [
    "Election & Exam certified experience",
    "Surveillance and live webcasting expertise for parliamentary elections, state polls, board exams, and competitive tests.",
  ],
  [
    "Rent or permanent installation",
    "Flexible terms: short-term daily rental with technicians or permanent turnkey installation.",
  ],
  ["All major brands", "Genuine CP Plus, TrueView, NexusView, Hikvision, Dahua, Uniview, and Honeywell hardware."],
  ["Fast online booking", "Submit your requirement online and receive a confirmed quote with live stock check."],
  ["End-to-end support", "Wiring, setup, configuration, monitoring, maintenance, and safe removal after events."],
];

export const ITEMS = [
  { k: "cam", l: "Camera (Dome/Bullet 2MP-8MP 4K)", rent: 150, buy: 1800 },
  { k: "rec", l: "Recorder (NVR/DVR 4-32 Ch)", rent: 300, buy: 5000 },
  { k: "hdd", l: "Surveillance Hard Disk (1TB-8TB)", rent: 50, buy: 2500 },
  { k: "monitor", l: 'LED Monitor (22"-32")', rent: 250, buy: 5500 },
  { k: "ups", l: "UPS Power Backup (600VA-2kVA)", rent: 150, buy: 3000 },
  { k: "box", l: "Power Supply & SMPS Weather Box", rent: 80, buy: 1200 },
  { k: "laptop", l: "Laptop (Core i5/i7 / Ryzen)", rent: 500, buy: 35000 },
  { k: "desktop", l: "Desktop Workstation (Core i5/i7)", rent: 400, buy: 28000 },
  { k: "printer", l: "Laser Printer & High-Speed Scanner", rent: 200, buy: 9000 },
  // Fire Alarm & Smoke Detection Systems (Rental & Permanent Sale)
  { k: "smoke", l: "Optical Smoke Detector (Vented Chamber)", rent: 80, buy: 950 },
  { k: "heat", l: "Heat & Thermal Rate-of-Rise Sensor", rent: 80, buy: 900 },
  { k: "mcp", l: "Manual Call Point (Glass Break Switch)", rent: 60, buy: 650 },
  { k: "panel", l: "Fire Alarm Control Panel (4/8/16-Zone)", rent: 400, buy: 6800 },
  { k: "hooter", l: "Electronic Strobe Sounder & Hooter (>85dB)", rent: 70, buy: 850 },
  { k: "gas", l: "LPG / Commercial Gas Leak Detector", rent: 90, buy: 1200 },
  { k: "pa", l: "Emergency PA Megaphone & Horn Speaker System", rent: 350, buy: 4800 },
];

export const ELEC_PER_CAM = 300;
export const DEPOSIT_PCT = 25;
export const ADVANCE_PCT = 30;

export const STAFF_TYPES = [
  { id: "temp", label: "Temporary Technician / Event Staff", prefix: "DS-TMP" },
  { id: "permanent", label: "Permanent Employee", prefix: "DS-EMP" },
  { id: "technical_admin", label: "Technical Officer / Sub-Admin", prefix: "DS-TEC" },
  { id: "election_officer", label: "Election Observer / Surveillance Officer", prefix: "DS-ELC" },
  { id: "school_office", label: "School / Exam Authority In-Charge", prefix: "DS-EXM" },
];

export const STAFF_ROLES = [
  { id: "technician", label: "Field Technician (Wiring, Setup & Attendance)" },
  { id: "technical_admin", label: "Technical Admin (ID Creation, Staff Analytics, Data Entry & Rates)" },
  { id: "permanent_staff", label: "Senior Staff / Field Supervisor (Full Inventory & Attendance)" },
  { id: "election_officer", label: "Election Surveillance Officer (Live Stream & Incident Log)" },
  { id: "school_office", label: "Exam Authority / Centre Officer (Live Webcast & Compliance)" },
  { id: "manager", label: "Operations Manager (Staff Management & Jobs)" },
];

export const DURATION_OPTIONS = [
  { days: 1, label: "1 Day (Single Day Event / Poll Day)" },
  { days: 3, label: "3 Days (Phase Polling / Weekend)" },
  { days: 7, label: "7 Days (1 Week / Exam Schedule / Puja)" },
  { days: 15, label: "15 Days (Half Month)" },
  { days: 30, label: "30 Days (1 Month)" },
  { days: 90, label: "90 Days (3 Months Quarter)" },
  { days: 365, label: "1 Year (Annual Contract)" },
  { days: 3650, label: "Permanent (Ongoing)" },
  { days: "custom", label: "Custom Date Range" },
];

export const PURPOSE_CATEGORIES = [
  "Technical ID Creation & Administrative Operations",
  "Election Surveillance & Webcasting (Pan-India)",
  "Examination CCTV & Live Webcasting (West Bengal & Pan-India)",
  "Puja & Cultural Event Setup (Durga / Kali / Melas)",
  "Industrial & Factory CCTV Installation",
  "Commercial Showroom / Retail Billing Setup",
  "Residential Smart Camera Concealed Installation",
  "IT Hardware & Multi-Display Control Room Support",
  "Emergency System Repair & Cable Rectification",
  "General Maintenance & Technical Operations",
];

export const ROLE_PERMISSIONS = {
  technician: ["mark_attendance", "manage_stock", "view_docs"],
  technical_admin: [
    "create_id",
    "analyze_emp",
    "data_entry",
    "manage_rates",
    "view_live_streams",
    "manage_stock",
    "log_incidents",
    "download_certificates",
    "view_docs",
  ],
  permanent_staff: ["mark_attendance", "manage_stock", "view_live_streams", "view_docs"],
  election_officer: ["view_live_streams", "log_incidents", "download_certificates", "view_docs"],
  school_office: ["view_live_streams", "log_incidents", "download_certificates", "view_docs"],
  manager: ["view_live_streams", "manage_stock", "log_incidents", "download_certificates", "view_docs"],
};

export const PERMISSION_DEFINITIONS = [
  {
    id: "create_id",
    label: "Create & Issue Official Passes / IDs",
    desc: "Issue temporary and permanent staff passes with auto-credentials",
  },
  {
    id: "analyze_emp",
    label: "Analyze Staff Performance & Attendance Audits",
    desc: "View hours worked, cumulative logs, check-ins, and activity counts",
  },
  {
    id: "data_entry",
    label: "Data Entry & Polling Station Management",
    desc: "Register schools, booth numbers, villages, PIN codes, and equipment",
  },
  {
    id: "manage_rates",
    label: "Manage Rates, Sale Prices & Electrician Labor",
    desc: "Adjust hardware rental rates, buy prices, and installation costs",
  },
  {
    id: "view_live_streams",
    label: "View CCTV Live Streams & Webcasts",
    desc: "Access live camera feeds for assigned booths/rooms",
  },
  {
    id: "log_incidents",
    label: "Submit Incident & Compliance Reports",
    desc: "Log tamper-evident incident reports during election/exam",
  },
  {
    id: "mark_attendance",
    label: "GPS Punch-In / Punch-Out Attendance",
    desc: "Log daily work hours with geofenced location verification",
  },
  {
    id: "manage_stock",
    label: "Issue & Custody Equipment",
    desc: "Receive hardware, cameras, and cables from inventory",
  },
  {
    id: "download_certificates",
    label: "Generate Compliance Certificates",
    desc: "Download official signed sealing and webcasting certificates",
  },
  {
    id: "view_docs",
    label: "Access Digital ID Pass & QR Verification",
    desc: "Display verified photo ID card for field entry",
  },
];
