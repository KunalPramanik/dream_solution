import "./globals.css";
import Script from "next/script";
import ThemeScriptFilter from "../components/ThemeScriptFilter";
import BackgroundMount from "../components/background/BackgroundMount";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import WelcomeIntro3D from "../components/WelcomeIntro3D";
import FloatingCallbackButton from "../components/FloatingCallbackButton";
import { I18nProvider } from "../lib/i18n";
import { CO } from "../lib/data";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in"),
  title: {
    default: "M/S Dream Solutions – CCTV Rental, Installation & IT Services",
    template: "%s | M/S Dream Solutions",
  },
  description:
    "CCTV rental and permanent installation across West Bengal and other states: elections, factories, homes, and pujas. Authorized CP Plus, TrueView, and NexusView systems.",
  keywords: [
    "CCTV rental West Bengal",
    "CCTV installation Purba Bardhaman",
    "Election CCTV surveillance",
    "Durga puja CCTV rental",
    "CP Plus camera installation",
    "NVR DVR setup Purbasthali",
    "IT rental laptop desktop printer",
  ],
  authors: [{ name: "Gopal Chakraborty (Proprietor)" }],
  creator: "M/S Dream Solutions",
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://dreamsolutions.in",
    siteName: "M/S Dream Solutions",
    title: "M/S Dream Solutions – CCTV Rental, Installation & IT Services",
    description:
      "Reliable CCTV rental and security camera installation across West Bengal: election surveillance, factories, residences, and festival pandals.",
    images: [
      {
        url: "/logo.png",
        width: 287,
        height: 396,
        alt: "M/S Dream Solutions Logo",
      },
    ],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#04080c",
};

export default function RootLayout({ children }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": CO.name,
    "founder": {
      "@type": "Person",
      "name": CO.owner,
      "jobTitle": CO.title,
    },
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Kasthasali, Purbasthali",
      "addressLocality": "Purba Bardhaman",
      "addressRegion": "West Bengal",
      "postalCode": "713513",
      "addressCountry": "IN",
    },
    "email": CO.email,
    "url": "https://dreamsolutions.in",
    "areaServed": [
      { "@type": "AdministrativeArea", "name": "West Bengal" },
      { "@type": "Country", "name": "India" },
    ],
    "priceRange": "₹₹",
    "description":
      "Professional CCTV camera rental, permanent security installation, and election surveillance systems across West Bengal.",
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          suppressHydrationWarning
        />
      </head>
      <body>
        <Script
          id="theme-initializer"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=localStorage.getItem('theme')||localStorage.getItem('ds_theme')||'system';var d=s==='dark'||(s==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';document.documentElement.style.colorScheme=d?'dark':'light';}catch(e){}})();`,
          }}
        />
        <ThemeScriptFilter />
        <I18nProvider>
          <BackgroundMount />
          <WelcomeIntro3D />
          <div className="site-shell">
            <SiteHeader />
            <main id="main-content">{children}</main>
            <SiteFooter />
            <FloatingCallbackButton />
          </div>
        </I18nProvider>
      </body>
    </html>
  );
}
