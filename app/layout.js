import "@fontsource/geist/400.css";
import "@fontsource/geist/500.css";
import "@fontsource/geist/600.css";
import "@fontsource/geist/700.css";
import "@fontsource/geist-mono/400.css";
import "@fontsource/geist-mono/600.css";
import "@fontsource/noto-sans-bengali/400.css";
import "@fontsource/noto-sans-bengali/600.css";
import "@fontsource/noto-sans-devanagari/400.css";
import "@fontsource/noto-sans-devanagari/600.css";
import "./globals.css";
import "../styles/crystal-optics.css";
import "../styles/art-direction.css";
import "../styles/reference-board-home.css";
import "../styles/board-nine-pages.css";
import "../styles/light-theme.css";
import "../styles/dream-global-system.css";
import Script from "next/script";
import { headers } from "next/headers";
import ThemeScriptFilter from "../components/ThemeScriptFilter";
import BackgroundMount from "../components/background/BackgroundMount";
import Ambient3DBackdrop from "../components/background/Ambient3DBackdrop";
import CinematicIntro from "../components/motion/CinematicIntro";
import PageTransitionShell from "../components/motion/PageTransitionShell";
import ThemeManager from "../components/ThemeManager";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import FloatingCallbackButton from "../components/FloatingCallbackButton";
import { I18nProvider } from "../lib/i18n";
import { CO } from "../lib/data";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://dreamsolutions.in"),
  title: {
    default: "M/S Dream Solutions – Best CCTV Rental, Installation & Election Webcasting in West Bengal",
    template: "%s | M/S Dream Solutions",
  },
  description:
    "Top-rated CCTV camera rental, election webcasting, board exam surveillance, and permanent CCTV installation across West Bengal & pan-India. Authorized CP Plus, TrueView & NexusView systems.",
  keywords: [
    "CCTV rental West Bengal",
    "CCTV camera on rent Kolkata",
    "CCTV installation Purba Bardhaman",
    "Election CCTV webcasting West Bengal",
    "Board exam CCTV surveillance",
    "Durga puja pandal CCTV rental",
    "CP Plus camera installation",
    "TrueView 4G solar camera rental",
    "NVR DVR setup Purbasthali",
    "IT rental laptop desktop printer",
    "M/S Dream Solutions",
  ],
  authors: [{ name: "Gopal Chakraborty (Proprietor)" }],
  creator: "M/S Dream Solutions",
  publisher: "M/S Dream Solutions",
  alternates: {
    canonical: "./",
    languages: {
      "en-IN": "/",
      "bn-IN": "/bn",
      "hi-IN": "/hi",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://dreamsolutions.in",
    siteName: "M/S Dream Solutions",
    title: "M/S Dream Solutions – Best CCTV Rental, Installation & IT Services",
    description:
      "Reliable CCTV rental, election webcasting, and permanent security camera installation across West Bengal & India: elections, exams, factories, homes, and festival pandals.",
    images: [
      {
        url: "/logo.png",
        width: 287,
        height: 396,
        alt: "M/S Dream Solutions Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "M/S Dream Solutions – CCTV Rental & Installation",
    description:
      "Authorized CP Plus, TrueView & NexusView CCTV rental, election webcasting, and permanent installation across West Bengal & India.",
    images: ["/logo.png"],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#101C2C",
};

export default async function RootLayout({ children }) {
  const reqHeaders = await headers();
  const nonce = reqHeaders.get("x-nonce") || undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": "https://dreamsolutions.in/#business",
        name: CO.name,
        image: "https://dreamsolutions.in/logo.png",
        founder: {
          "@type": "Person",
          name: CO.owner,
          jobTitle: CO.title,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: "Kasthasali, Purbasthali",
          addressLocality: "Purba Bardhaman",
          addressRegion: "West Bengal",
          postalCode: "713513",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: 23.4542,
          longitude: 88.3378,
        },
        email: CO.email,
        url: "https://dreamsolutions.in",
        areaServed: [
          { "@type": "AdministrativeArea", name: "Purba Bardhaman" },
          { "@type": "AdministrativeArea", name: "Kolkata" },
          { "@type": "AdministrativeArea", name: "West Bengal" },
          { "@type": "Country", name: "India" },
        ],
        openingHoursSpecification: [
          {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
            opens: "00:00",
            closes: "23:59",
          },
        ],
        priceRange: "₹₹",
        description:
          "Professional CCTV camera rental, election webcasting, permanent security installation, and IT hardware rental across West Bengal and pan-India.",
      },
      {
        "@type": "WebSite",
        "@id": "https://dreamsolutions.in/#website",
        url: "https://dreamsolutions.in",
        name: CO.name,
        potentialAction: {
          "@type": "SearchAction",
          target: "https://dreamsolutions.in/packages?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "Does M/S Dream Solutions provide CCTV rental for Elections, Board Exams, and Durga Puja?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Yes. M/S Dream Solutions provides turnkey CCTV camera rental, 4G/RTSP live webcasting, NVR/DVR recording, and on-site technicians for Elections, Board/University Exams, Puja Pandals, Melas, and Industrial sites across West Bengal and India.",
            },
          },
          {
            "@type": "Question",
            name: "Which CCTV camera brands do you install and rent?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "We supply and install authorized CP Plus, TrueView, and NexusView HD, IP, PTZ, and 4G solar surveillance cameras with full GST billing.",
            },
          },
        ],
      },
    ],
  };

  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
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
          nonce={nonce}
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var keys=['theme','ds_theme'],mode=null,v;for(var i=0;i<keys.length;i++){v=localStorage.getItem(keys[i]);if(v==='light'||v==='dark'){mode=v;break;}}mode=mode||'dark';var root=document.documentElement;root.dataset.theme=mode;root.dataset.themeMode=mode;root.style.colorScheme=mode;}catch(e){}})();`,
          }}
        />
        <ThemeScriptFilter />
        <I18nProvider>
          <ThemeManager />
          <BackgroundMount />
          <Ambient3DBackdrop />
          <CinematicIntro />
          <div className="site-shell">
            <a href="#main-content" className="skip-to-content">
              Skip to content
            </a>
            <SiteHeader />
            <main id="main-content">
              <PageTransitionShell>{children}</PageTransitionShell>
            </main>
            <SiteFooter />
            <FloatingCallbackButton />
          </div>
        </I18nProvider>
      </body>
    </html>
  );
}
