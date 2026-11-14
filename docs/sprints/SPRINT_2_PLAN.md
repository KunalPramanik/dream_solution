# Sprint 2 Plan: Auth & Security Hardening

**Sprint:** 2  
**Branch:** `sprint/2-auth-security-hardening`  
**Base Commit:** `f6f6c2a` (Sprint 1 release)  
**Status:** In Progress  

---

## 1. Objectives & Scope

Sprint 2 hardens the authentication, token lifecycle, file storage, and financial integrations for M/S Dream Solutions, fulfilling:
- **SEC-05:** Cryptographic PIN security with Argon2id / Scrypt key derivation; elimination of plaintext `tempPin` from stored records; strict PIN policy enforcement; forced first-login change.
- **SEC-06:** Envelope encryption for sensitive files (KYC Aadhaar cards, expense receipts) using AES-256-GCM with `STORAGE_ENCRYPTION_KEY`; magic-byte MIME validation, size limits, and authenticated streaming decryption.
- **SEC-07:** Razorpay payment verification hardening: query order from Razorpay API, verify exact paid paise, record real captured amounts, handle partial payments, and reject tampering.
- **SEC-08:** Razorpay webhook verification hardening: fail-closed if `RAZORPAY_WEBHOOK_SECRET` is missing; verify signature with constant-time `crypto.timingSafeEqual`.
- **SPEC-05:** Owner 2-step login: email + PIN, then mandatory 6-digit email OTP with 5-minute expiry, 3 attempts max, and SHA-256 OTP hashing before JWT issuance.
- **Token Lifecycle:** Short-lived access token (15m) + rotating refresh token (7d) with reuse detection (revoking token family upon replay) and device session management with owner revocation capability.
- **Rate Limiting & Anti-Enumeration:** Generic authentication failure responses (no user enumeration), progressive lockout on failed attempts, IP rate limiting.
- **Input Validation & Error Shielding:** Zod validation on API endpoints and central error formatting that prevents stack trace leaks.
- **Dependabot & Security Config:** Add `.github/dependabot.yml` and pin security dependencies.

---

## 2. Technical Architecture & Design Decisions

### 2.1 Cryptographic PIN Security (SEC-05)
- All PINs are derived using salted Scrypt (or Argon2id) with cryptographic salts (32 bytes).
- Stored user objects contain only `pinHash`, `salt`, and iteration parameters. The plaintext `tempPin` field is completely stripped upon initial dispatch and never stored in the database.
- Pin history tracks the last 3 PINs to prevent recycling.
- Anti-sequence and anti-repeat policies reject trivial inputs (`1234`, `1111`, birth years, phone suffixes).

### 2.2 Sensitive File Storage Encryption (SEC-06)
- File uploads are validated via file signature (magic bytes: PNG `89504E47`, JPEG `FFD8FF`, PDF `25504446`).
- Each file is encrypted with AES-256-GCM using a unique per-file Data Encryption Key (DEK). The DEK is encrypted with the master `STORAGE_ENCRYPTION_KEY` (Key Encryption Key / KEK).
- Storage files on disk contain `{ iv, tag, encryptedKey, ciphertext }`.
- Files cannot be read as raw images on disk; authorized users receive a decrypted stream via `/api/v1/storage/file/[id]`.

### 2.3 Payment Gateway Verification (SEC-07 & SEC-08)
- Payment verification endpoint (`/api/pay/verify`) verifies signature using `crypto.timingSafeEqual`.
- Reconciles paid paise against the invoice or booking balance in integer paise.
- Webhook (`/api/pay/webhook`) fails closed with 401 if `RAZORPAY_WEBHOOK_SECRET` is unset in non-demo environments, and verifies signature with timing-safe comparison.

### 2.4 Token Family & Rotation
- Access Token: 15-minute expiration (`sub`, `role`, `jurisdiction`, `sessionId`).
- Refresh Token: 7-day expiration, rotating with family ID (`familyId`, `tokenVersion`). If a consumed refresh token is presented again, the entire family is immediately revoked (anti-theft).
- Device sessions list stored in repository; Owner can revoke any session.

---

## 3. Step-by-Step Implementation Steps

1. **ADR Updates:** Add ADR-010 (Argon2id/Scrypt PIN Policy & No Plaintext TempPIN) and ADR-011 (AES-256-GCM File Encryption) to `docs/DECISIONS.md`.
2. **PIN Policy & User Store Hardening (SEC-05):**
   - Refactor `lib/auth/pin-policy.js` and `lib/auth/user-store.js` to ensure `tempPin` is never persisted in storage.
   - Store only `{ salt, pinHash, pinParams }`.
3. **Owner 2-Step Login & OTP Hardening (SPEC-05):**
   - Update `lib/auth/otp-service.js` and `/api/v1/auth/login/route.js` to enforce email OTP for Owner before JWT issuance.
4. **Token Rotation & Session Revocation:**
   - Update `lib/auth/jwt-session.js` to support token rotation, refresh tokens, and family revocation.
   - Implement device session repository methods in `lib/db/repositories/user.repository.js`.
5. **Storage Encryption Engine (SEC-06):**
   - Create `lib/security/file-encryption.js` implementing AES-256-GCM envelope encryption and decryption.
   - Create magic bytes MIME validator in `lib/security/file-validator.js`.
   - Update `app/api/upload/route.js` to encrypt files prior to saving.
   - Create download/streaming endpoint `app/api/v1/storage/file/[fileId]/route.js` for authenticated decryption.
6. **Payment Gateway Hardening (SEC-07 & SEC-08):**
   - Update `app/api/pay/verify/route.js` and `app/api/pay/webhook/route.js` with `timingSafeEqual`, fail-closed webhook secret, and integer paise reconciliation.
7. **Security Config & Dependabot:**
   - Add `.github/dependabot.yml` configured for daily npm checks.
8. **Testing & Verification:**
   - Author `tests/sprint2-security-hardening.test.js` validating:
     1. PIN policy, no plaintext tempPin, Scrypt derivation.
     2. Owner 2-step email OTP enforcement.
     3. Token rotation and refresh family replay revocation.
     4. AES-256-GCM file encryption, magic byte validation, and decrypted streaming.
     5. Razorpay verification with `timingSafeEqual`, fail-closed webhook, and payment amount checks.
   - Execute all verification gates (`check:hygiene`, `typecheck`, `test`, `build`).
   - Generate `docs/reports/SPRINT_2_REPORT.md`.
