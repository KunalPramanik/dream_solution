# M/S Dream Solutions – Website Technical & Security Audit (Sprint 0)
**Document Ref:** `docs/AUDIT.md` / `AUDIT.md`  
**Date:** 2026-11-01  
**Target:** M/S Dream Solutions Public Web Application  
**Author:** Technical Lead & Senior Full-Stack Engineer  
**Status:** PENDING OWNER APPROVAL (SPRINT 0 GATE)

---

## 1. Executive Summary
An exhaustive audit was conducted on the existing public website codebase of M/S Dream Solutions (`c:\Users\User\Desktop\dream-solutions`). The site serves as the public commercial presence for CCTV surveillance, live webcasting, and security infrastructure rentals across West Bengal. 

The website is currently built using **Next.js 14.2.15 (App Router)** and React 18, featuring responsive design, dark/light theme switching, and client-side calculators. However, before the launch of the private Management Portal, significant architectural, security, and content fixes are required to decouple the public marketing website from internal administrative endpoints.

---

## 2. Page Inventory & Routing Structure
The public website currently consists of **26 static and dynamic routes**:

| Route | Purpose | Status | Indexable (SEO) |
|---|---|---|---|
| `/` | Commercial Homepage (Hero, Services, USPs, Testimonials) | Active (200 OK) | Yes |
| `/services` | Full Service Catalog (Elections, Exams, Pandals, Factories, AMC) | Active (200 OK) | Yes |
| `/packages` | Interactive Package Builder & Cost Estimator | Active (200 OK) | Yes |
| `/live-feeds` | Public Demo Surveillance Feeds Wall | Active (200 OK) | Yes (`[DEMO]` tag needed) |
| `/projects` | Case Studies & Past Deployment Highlights | Active (200 OK) | Yes |
| `/about` | Company Background, Proprietor Info & Core Values | Active (200 OK) | Yes |
| `/booking` | Customer Online Booking Reservation Form | Active (200 OK) | Yes |
| `/contact` | Contact Information, Map, and Inquiry Form | Active (200 OK) | Yes |
| `/app` | Mobile App Installation Guide (PWA instructions) | Active (200 OK) | Yes |
| `/clients` | Client Roster & Testimonials | Active (200 OK) | Yes |
| `/overview` | Executive Company Overview & Hardware Fleet Summary | Active (200 OK) | Yes |
| `/why-us` | Differentiation, Uptime Guarantees & Technical Strengths | Active (200 OK) | Yes |
| `/requests` | Quotation and Callback Submission Portal | Active (200 OK) | Yes |
| `/verify/id` | Public Employee ID Verification Lookup | Active (200 OK) | Disallowed (`/verify/*`) |
| `/verify/id/[empId]` | Public Verification Badge for Scanned QR Codes | Active (200 OK) | Disallowed (`/verify/*`) |
| `/service-policy` | CCTV & IT Service SLA Terms | Active (200 OK) | Yes |
| `/fire-safety-policy` | Fire Alarm & Life Safety Policy | Active (200 OK) | Yes |
| `/rental-policy` | Equipment Rental, Deposit & Refund Rules | Active (200 OK) | Yes |
| `/terms` | Terms of Service | Active (200 OK) | Yes |
| `/privacy` | Privacy Policy (DPDP Act 2023 alignment needed) | Active (200 OK) | Yes |
| `/robots.txt` | Crawler Directives | Active (200 OK) | N/A |
| `/sitemap.xml` | XML Sitemap | Active (200 OK) | N/A |

---

## 3. Forms & User Interaction Audit
1. **Interactive Package Builder (`/packages`)**:
   - Calculates daily rental rates and purchase prices for 2MP to 8MP cameras, laptops, memory cards, and routers.
   - *Observation:* Rates are currently derived from static client configurations in `lib/data.js`. They must be dynamic, pulling from the database-backed Rates API with local caching and a fallback.
2. **Online Booking Form (`/booking`)**:
   - Captures client name, mobile, event dates, venue location, advance deposit amount, and selected package.
   - *Issue:* Lacks server-side CAPTCHA or rate limiting against automated spam submissions.
3. **Call-Back Request Modal (`CallbackModal.js`)**:
   - Collects customer phone number and preferred service.
   - *Issue:* Form posts directly to `/api/callback` without phone number validation or deduplication against recent open requests.

---

## 4. Pricing Content & Catalog Audit
- **Current Equipment Categories**: 
  - CCTV Cameras (2MP Dome, 4MP Bullet, 8MP PTZ 360, Solar 4G).
  - Recording & Storage (4/8/16/32 Channel NVRs, 1TB to 6TB HDDs).
  - IT Hardware (Core i5/i7 Laptops, Desktops, 21.5" to 43" Monitors).
  - Power & Accessories (Adapters, PoE Switches, Cat6 Cable, UPS).
  - Fire & Safety (Smoke Detectors, Fire Alarm Panels).
- **Pricing Clarity**:
  - Daily rental rates and purchase prices are clearly itemized.
  - *Gap:* GST (18%) computation is not explicitly broken down into CGST/SGST on the front-end calculation summary, leading to potential quotation ambiguity.

---

## 5. SEO & Discoverability
- **Metadata**: Next.js App Router metadata configured on all primary pages.
- **Sitemap**: `/sitemap.xml` dynamically lists public landing pages.
- **Robots.txt**:
  - Appropriately blocks `/api/*` and `/verify/*`.
  - Must ensure future private portal routes (`/portal`, `/admin`) are permanently tagged with `X-Robots-Tag: noindex, nofollow`.
- **Structured Data**: Lacks Schema.org `LocalBusiness` / `SecurityService` JSON-LD structured data on `/` and `/contact`.

---

## 6. Performance & Speed
- **Build Metric**: Next.js 14 production build completes with all static pages prerendered (`✓ Generating static pages (26/26)`).
- **Bundle Size**: First Load JS is lean at **87.2 kB**, providing fast initial paint.
- **Asset Optimization**:
  - Image assets in `/public` (`logo.png`, `/cctv/*.jpg`) are loaded statically.
  - 3D WebGL background (`Three.js`) is lazy-loaded on client mount via `SceneLoader.js` (`ssr: false`) to avoid blocking First Contentful Paint.
  - Recommended: Convert high-resolution JPEG imagery to WebP/AVIF format.

---

## 7. Security Headers & Network Hygiene
Inspection of `next.config.js` reveals solid baseline HTTP security headers:
- `X-Content-Type-Options: nosniff` (Enabled)
- `X-Frame-Options: SAMEORIGIN` (Enabled)
- `Referrer-Policy: strict-origin-when-cross-origin` (Enabled)
- `Permissions-Policy: camera=(self), geolocation=(self), microphone=()` (Enabled)
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` (Enabled)
- `poweredByHeader: false` (Enabled)

**Gaps Identified**:
1. **Content Security Policy (CSP)**: Not explicitly configured. Needs strict script-src and connect-src policies to prevent XSS.
2. **Subresource Integrity (SRI)**: Ensure external fonts/scripts are pinned.

---

## 8. Mobile Layout & Responsive Design
- Tested with mobile viewport breakpoints (`@media (max-width: 768px)`).
- Touch navigation uses a side drawer overlay with backdrop blur.
- PWA manifest (`public/manifest.json`) and Service Worker (`public/sw.js`) are configured for mobile home-screen installability.
- Touch targets on buttons and inputs adhere to the 48dp minimum accessible size.

---

## 9. Tech Stack & Infrastructure
- **Frontend Framework**: Next.js 14.2.15 (App Router), React 18.3.1.
- **Styling**: Handcrafted CSS custom properties (`globals.css`) with light/dark theme tokens.
- **3D Engine**: Three.js `0.160.0`.
- **Database / Backend**:
  - Local Prisma schema present (`prisma/schema.prisma`).
  - Next.js Serverless API routes (`/api/public`, `/api/callback`, `/api/pay`).
- **Hosting Target**: Node.js standalone / Vercel / Docker container behind Nginx reverse proxy.

---

## 10. Prioritized Fix List (Pre-Portal Implementation)

| Priority | Issue | Action Plan |
|---|---|---|
| **P1 (Security)** | Content Security Policy (CSP) missing | Implement nonce-based CSP in `next.config.js` or middleware. |
| **P1 (Security)** | Public form rate-limiting | Add IP & token-based rate limiting on `/api/callback` and `/api/public`. |
| **P2 (Compliance)**| Surveillance feed labeling | Add explicit `[DEMO]` label to all simulated public feeds on `/live-feeds`. |
| **P2 (Commercial)**| GST breakdown in package builder | Add CGST (9%) + SGST (9%) explicit display on package calculator. |
| **P2 (SEO)** | Structured Data (Schema.org) | Embed JSON-LD `LocalBusiness` data for local search ranking in Purba Bardhaman. |
| **P3 (Performance)**| Image format optimization | Convert raw CCTV feed demonstration JPEGs to compressed WebP format. |
| **P3 (Legal)** | DPDP Act 2023 compliance | Add explicit data processing consent checkbox on booking and quotation forms. |

---

## 11. Sprint 0 Sign-Off Gate
- **Public vs. Private Boundaries**: Clearly defined. The public website remains untouched until this audit is signed off. The management portal will live in a segregated, protected architecture with strict zero-trust authentication.
- **Status**: Ready for Owner Sign-off. Awaiting: `"APPROVED SPRINT 0"`.
