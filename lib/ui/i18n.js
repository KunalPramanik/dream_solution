/**
 * Tri-Lingual Localisation Engine (EN / HI / BN)
 * Implements PRD v2 §13.15 and DESIGN_3D.md §3 for Field Staff & Authority convenience.
 * Supports English (en), Hindi (hi), and Bengali (bn).
 */

export const SupportedLocales = {
  EN: "en",
  HI: "hi",
  BN: "bn",
};

export const DICTIONARY = {
  en: {
    app: {
      name: "Dream Solutions Ops",
      subtitle: "Surveillance, Webcasting & Event Infrastructure Management",
      roleOwner: "Proprietor / Technical Lead",
      roleTechnician: "Field Surveillance Technician",
      roleAuthority: "Monitoring Authority",
    },
    nav: {
      commandHub: "Command Hub",
      deployments: "Geo Deployments",
      inventory: "Inventory & Hardware",
      staff: "Staff & Passes",
      inquiries: "Website Inquiries",
      bookings: "Customer Bookings",
      billing: "Billing & GST",
      authority: "Authority Portal",
      alerts: "Alert Center",
      search: "Search (Ctrl+K)",
    },
    gate: {
      title: "First-Login Security Gate",
      step1Title: "1. Change PIN",
      step1Desc: "Replace temporary PIN with a confidential secret",
      step2Title: "2. Complete Profile",
      step2Desc: "Enter personal details and official contact info",
      step3Title: "3. Verify Email",
      step3Desc: "Enter 6-digit OTP dispatched to your inbox",
      step4Title: "4. Device Binding",
      step4Desc: "Register hardware signature for biometric access",
      pinRuleSequence: "No sequential digits (e.g. 5678, 8765)",
      pinRuleRepeated: "No repeated digits (1111, 8888)",
      pinRuleTempReuse: "Cannot match temporary PIN",
      pinRulePhoneTail: "Cannot match phone number tail",
      pinRuleBirthYear: "Cannot match birth year",
      verifyBtn: "Verify & Proceed",
      lockedNotice: "Dashboard remains locked until all steps are complete.",
    },
    status: {
      online: "ONLINE",
      offline: "OFFLINE",
      stale: "STALE",
      working: "WORKING",
      faulty: "FAULTY",
      inRepair: "IN_REPAIR",
      damaged: "DAMAGED",
      lost: "LOST",
      stolen: "STOLEN",
      inside: "INSIDE",
      outside: "OUTSIDE",
      demoRibbon: "[DEMO]",
      liveRibbon: "[LIVE]",
    },
    actions: {
      emergencySos: "EMERGENCY SOS",
      markAllSeen: "Mark All Seen",
      runAuditVerify: "Run Tamper Check",
      generateInvoice: "Generate GST Invoice",
      issuePass: "Issue Observer Pass",
      checkIn: "Duty Check-In",
      saveDraft: "Save Draft",
      submit: "Submit",
    },
    currency: "INR",
  },

  hi: {
    app: {
      name: "ड्रीम सॉल्यूशंस ऑप्स",
      subtitle: "सीसीटीवी निगरानी, वेबकास्टिंग एवं कार्यक्रम अवसंरचना प्रबंधन",
      roleOwner: "मालिक / तकनीकी प्रमुख",
      roleTechnician: "फ़ील्ड निगरानी तकनीशियन",
      roleAuthority: "निगरानी अधिकारी",
    },
    nav: {
      commandHub: "कमांड हब",
      deployments: "भू-तैनाती एवं स्थल",
      inventory: "उपकरण एवं स्टॉक",
      staff: "कर्मचारी एवं पास",
      inquiries: "वेबसाइट पूछताछ",
      bookings: "ग्राहक बुकिंग",
      billing: "बिलिंग एवं जीएसटी",
      authority: "प्राधिकरण पोर्टल",
      alerts: "चेतावनी केंद्र",
      search: "खोजें (Ctrl+K)",
    },
    gate: {
      title: "प्रथम-लॉगिन सुरक्षा गेट",
      step1Title: "1. पिन बदलें",
      step1Desc: "अस्थायी पिन को अपने गोपनीय पिन से बदलें",
      step2Title: "2. प्रोफ़ाइल पूर्ण करें",
      step2Desc: "व्यक्तिगत विवरण और संपर्क जानकारी दर्ज करें",
      step3Title: "3. ईमेल सत्यापित करें",
      step3Desc: "ईमेल पर भेजा गया 6-अंकीय ओटीपी दर्ज करें",
      step4Title: "4. उपकरण बाइंडिंग",
      step4Desc: "बायोमेट्रिक पहुंच हेतु उपकरण पंजीकृत करें",
      pinRuleSequence: "कोई क्रमिक अंक नहीं (जैसे 5678, 8765)",
      pinRuleRepeated: "कोई दोहराए गए अंक नहीं (1111, 8888)",
      pinRuleTempReuse: "अस्थायी पिन जैसा नहीं हो सकता",
      pinRulePhoneTail: "फ़ोन नंबर के अंतिम अंकों से मेल नहीं होना चाहिए",
      pinRuleBirthYear: "जन्म वर्ष से मेल नहीं होना चाहिए",
      verifyBtn: "सत्यापित करें और आगे बढ़ें",
      lockedNotice: "सभी चरण पूर्ण होने तक डैशबोर्ड लॉक रहेगा।",
    },
    status: {
      online: "सक्रिय (ऑनलाइन)",
      offline: "निष्क्रिय (ऑफलाइन)",
      stale: "अस्थिर",
      working: "कार्यरत",
      faulty: "खराब",
      inRepair: "मरम्मत में",
      damaged: "क्षतिग्रस्त",
      lost: "खोया हुआ",
      stolen: "चोरी",
      inside: "जियोफेंस के अंदर",
      outside: "जियोफेंस के बाहर",
      demoRibbon: "[डेमो]",
      liveRibbon: "[लाइव]",
    },
    actions: {
      emergencySos: "आपातकालीन एसओएस",
      markAllSeen: "सभी को देखा हुआ चिह्नित करें",
      runAuditVerify: "छेड़छाड़ जांच चलाएं",
      generateInvoice: "जीएसटी चालान बनाएं",
      issuePass: "पर्यवेक्षक पास जारी करें",
      checkIn: "ड्यूटी चेक-इन",
      saveDraft: "ड्राफ्ट सहेजें",
      submit: "जमा करें",
    },
    currency: "रुपये",
  },

  bn: {
    app: {
      name: "ড্রিম সলিউশনস অপস",
      subtitle: "সিসিটিভি নজরদারি, ওয়েবকাস্টিং ও ইভেন্ট পরিকাঠামো ব্যবস্থাপনা",
      roleOwner: "মালিক / টেকনিক্যাল হেড",
      roleTechnician: "ফিল্ড নজরদারি টেকনিশিয়ান",
      roleAuthority: "তত্ত্বাবধায়ক কর্তৃপক্ষ",
    },
    nav: {
      commandHub: "কমান্ড হাব",
      deployments: "জিও ডেপ্লয়মেন্ট ও ভেন্যু",
      inventory: "সরঞ্জাম ও স্টক",
      staff: "কর্মী ও পাস",
      inquiries: "ওয়েবসাইট অনুসন্ধান",
      bookings: "গ্রাহক বুকিং",
      billing: "বিলিং ও জিএসটি",
      authority: "কর্তৃপক্ষ পোর্টাল",
      alerts: "সতর্কতা কেন্দ্র",
      search: "অনুসন্ধান (Ctrl+K)",
    },
    gate: {
      title: "প্রথম-লগইন নিরাপত্তা গেট",
      step1Title: "১. পিন পরিবর্তন করুন",
      step1Desc: "অস্থায়ী পিনের পরিবর্তে নিজস্ব গোপন পিন দিন",
      step2Title: "২. প্রোফাইল সম্পূর্ণ করুন",
      step2Desc: "ব্যক্তিগত তথ্য ও প্রাতিষ্ঠানিক বিবরণ দিন",
      step3Title: "৩. ইমেইল যাচাইকরণ",
      step3Desc: "ইমেইলে প্রেরিত ৬-সংখ্যার ওটিপি লিখুন",
      step4Title: "৪. ডিভাইস সংযুক্তিকরণ",
      step4Desc: "বায়োমেট্রিক লগইনের জন্য ডিভাইসটি রেজিস্টার করুন",
      pinRuleSequence: "ধারাবাহিক সংখ্যা চলবে না (যেমন 5678, 8765)",
      pinRuleRepeated: "একই সংখ্যা বারবার চলবে না (1111, 8888)",
      pinRuleTempReuse: "অস্থায়ী পিনের সাথে মিল রাখা যাবে না",
      pinRulePhoneTail: "মোবাইল নম্বরের শেষ সংখ্যার সাথে মিল রাখা যাবে না",
      pinRuleBirthYear: "জন্ম সালের সাথে মিল রাখা যাবে না",
      verifyBtn: "যাচাই করে এগিয়ে যান",
      lockedNotice: "সকল ধাপ সম্পন্ন না হওয়া পর্যন্ত ড্যাশবোর্ড লক থাকবে।",
    },
    status: {
      online: "অনলাইন",
      offline: "অফলাইন",
      stale: "সংযোগ দুর্বল",
      working: "সক্রিয়",
      faulty: "ত্রুটিপূর্ণ",
      inRepair: "মেরামত চলছে",
      damaged: "ক্ষতিগ্রস্ত",
      lost: "নিখোঁজ",
      stolen: "চুরি হওয়া",
      inside: "জিওফেন্সের ভিতরে",
      outside: "জিওফেন্সের বাইরে",
      demoRibbon: "[ডেমো]",
      liveRibbon: "[লাইভ]",
    },
    actions: {
      emergencySos: "জরুরী এসওএস",
      markAllSeen: "সব দেখা হয়েছে চিহ্নিত করুন",
      runAuditVerify: "অডিট সততা পরীক্ষা করুন",
      generateInvoice: "জিএসটি চালান তৈরি করুন",
      issuePass: "পর্যবেক্ষক পাস ইস্যু করুন",
      checkIn: "ডিউটি চেক-ইন",
      saveDraft: "খসড়া সংরক্ষণ",
      submit: "জমা দিন",
    },
    currency: "টাকা",
  },
};

/**
 * Translates a key path (e.g. "nav.commandHub") for a given locale.
 */
export function t(keyPath, locale = SupportedLocales.EN) {
  const lang = DICTIONARY[locale] ? locale : SupportedLocales.EN;
  const parts = String(keyPath).split(".");
  let cur = DICTIONARY[lang];

  for (const p of parts) {
    if (cur && cur[p] !== undefined) {
      cur = cur[p];
    } else {
      // Fallback to English
      let fallback = DICTIONARY[SupportedLocales.EN];
      for (const fp of parts) {
        if (fallback && fallback[fp] !== undefined) {
          fallback = fallback[fp];
        } else {
          return keyPath;
        }
      }
      return fallback;
    }
  }

  return cur;
}

/**
 * Formats a currency amount in integer paise using Indian grouping.
 * Example: 15000000 paise -> "INR 1,50,000.00"
 */
export function formatCurrencyPaise(amountPaise, locale = SupportedLocales.EN) {
  const rupees = (Number(amountPaise) || 0) / 100;
  const symbol = locale === SupportedLocales.BN ? "৳" : locale === SupportedLocales.HI ? "₹" : "INR ";
  const parts = rupees.toFixed(2).split(".");
  let integerPart = parts[0];
  const decimalPart = parts[1];

  // Indian number grouping: last 3 digits, then groups of 2 digits
  let lastThree = integerPart.substring(integerPart.length - 3);
  const otherNumbers = integerPart.substring(0, integerPart.length - 3);
  if (otherNumbers !== "") {
    lastThree = "," + lastThree;
  }
  const formattedInteger = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;

  return `${symbol}${formattedInteger}.${decimalPart}`;
}

/**
 * Returns complete translation dictionary for requested locale.
 */
export function getLocaleDictionary(locale = SupportedLocales.EN) {
  const lang = DICTIONARY[locale] ? locale : SupportedLocales.EN;
  return {
    locale: lang,
    supportedLocales: Object.values(SupportedLocales),
    dictionary: DICTIONARY[lang],
  };
}
