# REVIEW_FIXES.md: Problems Found in the Feature List and How They Were Fixed

## A. Security problems (fixed)
| # | In your list | Problem | Fix in v2 |
|---|---|---|---|
| 1 | Owner email and PIN `1997` written in the spec | A fixed 4-digit PIN that looks like a year is easy to guess; credentials in documents and code leak | Credentials come from the secrets manager; owner must change the PIN at first login; email OTP as the second step |
| 2 | Temporary initial PIN `1234` | Everyone can guess it | Random one-time PIN, 48-hour expiry, forced change |
| 3 | WhatsApp message carries the link and the PIN together | If the chat is forwarded, the account is open | PIN goes in a separate message; the link is a signed one-time token |
| 4 | Portal link `/portal?empId=...` | IDs are guessable | `?invite=<signed-token>` |
| 5 | Aadhaar inspection | Storing full Aadhaar numbers is legally risky | Store the image encrypted and only the last 4 digits; consent and access log |
| 6 | "SMS gateway simulation" | Simulated OTP can't protect real accounts | Real SMS/WhatsApp/email providers, with fallback |
| 7 | Jurisdiction isolation only mentioned | An API bug could leak another district | Database Row-Level Security plus automated cross-district tests |
| 8 | "Immutable" audit log | Not truly immutable | Hash-chained audit with a nightly verification |
| 9 | "Geofence Override" permission | Easy to misuse | Reason required, audit log and owner alert |

## B. Functional problems (fixed)
| # | Problem | Fix |
|---|---|---|
| 10 | Geofence 50 m with no GPS accuracy handling causes false violations indoors | Default 100 m, accuracy-aware check with a retry result, mock-GPS detection |
| 11 | F-key shortcuts (F5, F10, F11, F12) clash with browser functions and don't exist on phones | Command palette (Ctrl/Cmd+K) and `Alt+N`; F-keys only in the PWA |
| 12 | Simulated live feeds | `[DEMO]` ribbon in demo mode; production uses a real RTSP to WebRTC/HLS gateway |
| 13 | GST billing missing key details | GSTIN, HSN/SAC, CGST/SGST/IGST, sequential invoice numbers per financial year, credit notes, receivables ageing |
| 14 | `[ECI CERTIFIED]` tag and "official ECI certificate" | Could be a false claim; replaced with "Installation and Monitoring Certificate issued by Dream Solutions" and an optional authorisation reference field |
| 15 | Many pages listed Purba Bardhaman, Nadia, Hooghly only | West Bengal is first; the data model is Pan-India |
| 16 | Website lead form had no spam control | CAPTCHA, rate limit, duplicate detection |
| 17 | Booking had no stock-availability check | Availability check against overlapping bookings |
| 18 | Staff roster had no payroll connection to advances | Advance recovery in payroll |

## C. Your new requests (added)
| Request | Where |
|---|---|
| Any ID: first change PIN, then open dashboard | PRD §1.2, Sprint 1, state machine |
| Set up own profile fully with email and OTP verification | PRD §1.2, Sprint 1 |
| Laptop and desktop configuration | PRD §4.3, Sprint 4, config templates with PASS/FAIL |
| Owner sees how many cameras and adapters are lost or not working | PRD §4.6, Sprint 4, Health Cube Wall in `DESIGN_3D.md` |
| Fix anything wrong | This file |
| Extra features for better management | PRD §13 (20 additions) |

## D. Decisions that need the owner's confirmation
1. Recovery of lost-device cost from an employee's pay: allowed by company policy and local labour law? (The system always requires owner approval and the employee's acknowledgment.)
2. Does the company hold any written authorisation from election or board authorities? If so, add it to the certificate settings.
3. Company GSTIN and the turnover level (decides e-invoice need).
4. Which states after West Bengal, and in what order, for booth data.
5. Real streaming: do you plan to connect real camera streams in v1, or only the demo mode?
