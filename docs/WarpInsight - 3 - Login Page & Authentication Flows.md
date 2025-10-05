### LOGIN_PAGE.md — WarpInsight Login Page & Authentication Flows

#### Purpose
This document is the product and implementation specification for the WarpInsight Login page and all associated authentication flows, including Two‑Factor Authentication (2FA) by TOTP (Authenticator), Email OTP, and SMS OTP. It contains detailed user flows, UI content and microcopy, accessibility requirements, backend endpoint responsibilities, security recommendations, error messages, QA checklist, telemetry events, and edge-case handling. No implementation code is included.

#### Scope
Covers:
- Login page UX and content
- 2FA challenge flows (TOTP, Email OTP, SMS OTP)
- 2FA enrollment and management flows
- Backup codes, recovery, and forgot-password interactions
- Remember-device behavior
- Error handling, accessibility, security, and QA

---

### 1) High-level page list
#### Pages/Views
- Login Page (primary)
- 2FA Challenge (modal or dedicated page)
- Forgot Password (reset request & reset confirmation)
- 2FA Enrollment / Manage 2FA (Account Settings)
- Backup Codes Display / Regenerate
- 2FA Recovery / Support contact flow

---

### 2) Key goals & non-functional requirements
- Fast, accessible login flow with minimal friction.
- Strong security: encrypted secrets, short-lived OTPs, rate-limiting, secure session cookies.
- Support three 2FA methods: Authenticator (TOTP), Email OTP, and SMS OTP.
- Clear microcopy to reduce confusion (masked contact info, TTL timers, helpful errors).
- Full keyboard and screen-reader accessibility.
- Provide recovery options (backup codes, support) without weakening security.

---

### 3) Primary user flows (step-by-step)

#### 3.1 Login flow (credential verification + conditional 2FA)
1. User navigates to Login page.
2. User enters Email and Password.
3. User optionally checks "Remember this device for 30 days".
4. User clicks “Log in”.
5. Backend validates credentials:
   - If invalid: return generic error (do not reveal account existence).
   - If valid and 2FA not enabled: issue session token/cookie → redirect to Dashboard.
   - If valid and 2FA enabled: respond with 2FA required status → show 2FA Challenge view.
6. On 2FA success: issue session token/cookie (HttpOnly, Secure), and apply “remember device” if selected.
7. On repeated failures: apply throttling/lockout, show recovery options.

UX notes:
- Keep the initial login single-column and focused.
- After successful password verification, do not pre-fill or auto-issue session without 2FA verification.
- Show masked contact (e.g., email e•••@domain.com, phone +1 (•••) 555‑1234) when indicating where code was sent.

---

#### 3.2 2FA Challenge flow — common shell
(Used for TOTP, Email OTP, SMS OTP)
1. Present 2FA Challenge screen/modal.
   - Title: “Two‑Factor Authentication”
   - Description: “Enter the code from your Authenticator app or the code we sent to your email/phone.”
   - Prominent input for the verification code.
   - Submit button: “Verify”.
   - Secondary actions:
     - “Resend code” (for Email/SMS)
     - “Use a different method” (if multiple methods enrolled)
     - “Use a backup code”
     - “Cancel / Return to login”
2. Accept common input behaviors:
   - Allow paste.
   - Trim whitespace.
   - Accept numbers-only for numeric OTPs.
3. On success → issue session token and redirect.
4. On failure → show an accessible error; after N failures, throttle or lock.

Accessibility:
- OTP input has aria-label: “Two-factor authentication code”.
- Use aria-live regions for dynamic messages (code sent, code expired, rate limits).
- Move focus to the OTP input upon dialog open and when new code is sent.

---

#### 3.3 TOTP (Authenticator app) challenge
1. After password verification, if Authenticator is the selected method:
   - Prompt: “Open your Authenticator app and enter the 6‑digit code.”
   - No code is sent by server; user supplies the code from their device.
2. Verify TOTP against stored secret (allow small time skew).
3. On repeated failures, suggest alternate methods or backup codes.

Security note:
- Validate codes server-side using industry standard TOTP (RFC 6238) handling.

---

#### 3.4 Email OTP challenge
1. After password verification or enrollment, server sends a time-limited numeric code to the user’s email.
2. Display a message: “A verification code was sent to e•••@domain.com. Code expires in 5:00.”
3. Provide “Resend code” with rate limits and countdown until next allowed resend.
4. On verify success → continue to session issuance.

Rate limiting:
- Default: allow a resend every 30–60 seconds; max X attempts per hour (configurable).

---

#### 3.5 SMS OTP challenge
1. After password verification or enrollment, server sends a time-limited numeric code to the user’s phone number.
2. UI displays masked phone and TTL, with “Resend code” and “Use a different method” options.
3. On verify success → issue session.

Security note:
- Recommend TOTP as stronger option; show informational microcopy about SMS risks (SIM swap).

---

### 4) 2FA Enrollment & Management flows

#### 4.1 Enrollment overview
- Location: Settings → Security → Two‑Factor Authentication
- Steps:
  1. User selects method(s) to enroll: Authenticator (TOTP), Email, SMS.
  2. For each selected method, require verification before marking as active.
  3. After at least one method verified, allow generation of Backup Codes.
  4. Show list of active methods with last-used timestamps.

#### 4.2 Authenticator (TOTP) enrollment steps
1. Show QR payload (QR code) and plain secret string (both).
2. Provide alt text for QR and a plaintext secret for users who cannot scan.
3. Require the user to confirm by entering a current TOTP code from their app.
4. On successful verification → mark TOTP method active.

Microcopy:
- “Scan this QR code with your Authenticator app. If you cannot scan, copy this code: XXXXXX.”
- QR alt text: “QR code to add WarpInsight to your authenticator app. If you cannot scan, copy this code: XXXXXX.”

#### 4.3 Email enrollment
1. Send a one-time verification code to the user’s email.
2. Ask user to enter code in the UI to confirm.
3. On success → email method active.

#### 4.4 SMS enrollment
1. Ask for phone number (E.164 validated); include country code UI.
2. Send verification SMS and require entry.
3. On success → SMS method active.

#### 4.5 Backup codes generation
- After enabling 2FA, generate a set (e.g., 10) of single-use backup codes.
- Show them once with strong copy to save offline.
- Provide “Download” and “Copy” options and require a confirmation click (e.g., “I have saved these codes”) to dismiss.

Management:
- Provide ability to regenerate (invalidates prior codes).
- Show timestamp of last generation.

---

### 5) Forgot password & Recovery flows

#### 5.1 Forgot password (initial)
1. User requests password reset by entering email.
2. Send secure password reset link to email with short TTL.
3. On link click, allow user to set a new password.

2FA considerations:
- After a password reset, if 2FA is enabled, require 2FA at next login.
- For high-risk contexts, require additional verification during reset (e.g., email + verification code).

#### 5.2 Recovery when all 2FA methods are lost
1. Provide “I don’t have access to my 2FA methods” option which starts recovery.
2. Route to a documented support/recovery path requiring identity verification (manual process).
3. Record and log recovery requests; notify user by email when recovery completed.
4. Do not automate bypass of 2FA without robust verification.

---

### 6) Remember-device behavior
- Provide a “Remember this device for 30 days” checkbox on login.
- Implementation concept:
  - If selected, set a revokable long-lived device token tied to device fingerprint.
  - On subsequent logins from remembered device, do not require 2FA for the remember window.
  - Allow user to view and revoke remembered devices in Account Settings.
- Security:
  - Tokens must be revokable and stored securely.
  - Consider shortening or requiring re-2FA for high-risk actions.

---

### 7) Disable 2FA / Remove method flow
- Require re-authentication for disabling a method (password + 2FA).
- Show clear warnings about removing a method and prompt to confirm.
- Log the event and send notification email when 2FA changes are made.

---

### 8) Error messages & microcopy (recommended text)
- Invalid credentials (generic): “Invalid email or password. Please try again.”
- Password show/hide aria-labels: “Show password”, “Hide password”
- 2FA code invalid: “Verification code incorrect. Please try again.”
- 2FA code expired: “This code has expired. Request a new code.”
- Resend rate limit: “You can request another code in 45 seconds.”
- Account locked: “Too many failed attempts. Please try again in 15 minutes or reset your password.”
- Backup code used: “Backup code accepted. This code cannot be used again.”
- 2FA disabled confirmation: “Two‑factor authentication has been disabled for your account.”

Accessibility: Use role="alert" for high-severity errors and aria-live regions for status updates.

---

### 9) Accessibility requirements (must-haves)
- Semantic HTML landmarks and form labels.
- OTP input:
  - Prefer single-field input accepting full code (better for assistive tech), or if multi-field digits used, ensure predictable focus behavior and ARIA labels.
- Screen reader announcements:
  - Use aria-live for “Code sent”, “Code expired”, “Verification successful/failed”.
  - Provide alt text and plain-secret fallback for QR codes.
- Keyboard navigation:
  - Logical tab order and visible high-contrast focus indicators.
  - All interactive controls reachable by keyboard only.
- Motion:
  - Respect prefers-reduced-motion (no mandatory animations).
- Color contrast:
  - Ensure all text and focus indicators meet WCAG AA/AAA.
- Forms:
  - Each input must have associated label and aria-describedby linking to error/help text.
- Focus management:
  - On modal open, move focus into modal and trap focus until closed.
  - After action completes, return focus to logical element.

---

### 10) Backend endpoints (suggested responsibilities — names only)
- POST /api/auth/login — validate credentials; indicate 2FA required or issue session.
- POST /api/auth/2fa/challenge — create and (for Email/SMS) send OTP; enforce rate limits.
- POST /api/auth/2fa/verify — verify code (TOTP, Email, SMS, or backup code) and issue session token.
- POST /api/auth/2fa/enroll — start enrollment (return TOTP secret or send verification to email/sms).
- POST /api/auth/2fa/disable — disable a method (require re-authentication).
- POST /api/auth/backup-codes/generate — generate and return backup codes (present once).
- POST /api/auth/forgot-password — send password reset link to email.
- POST /api/auth/password-reset — set new password (consume reset token).

Implementation guidance:
- All endpoints must be served over HTTPS.
- Use strong server-side validation and enforce rate limits and attempt counters.

---

### 11) Security best practices & parameters
- Secrets/storage:
  - Store TOTP shared secrets encrypted at rest.
  - Store OTPs only as ephemeral hashed tokens with TTL; never plaintext.
  - Hash or encrypt backup codes.
- OTP parameters (recommended defaults):
  - TOTP: 6 digits, 30-second default window; accept ±1 interval if needed with logging.
  - Email/SMS OTP TTL: 5–10 minutes.
  - Resend cooldown: 30–60 seconds; max sends per hour configurable.
  - Verification attempts per code: e.g., 5 before temporary block.
- Sessions:
  - Use HttpOnly, Secure cookies with proper SameSite settings or secure access tokens.
  - Limit session lifetime; implement refresh token rotation if applicable.
- Rate limiting and lockout:
  - Lock or throttle after N failed attempts (e.g., 5), exponential backoff thereafter.
- Logging:
  - Log auth events (success/failure, 2FA enroll/disable, backup generation) with IP, timestamp, device.
- SMS caveat:
  - Warn users about SMS risk (SIM swap) and recommend Authenticator.
- Privacy & compliance:
  - Handle phone/email per GDPR/CCPA requirements; keep minimal personally identifiable info.

---

### 12) QA & testing checklist
Authentication functional tests:
- Login with no 2FA enabled.
- Login with TOTP, Email OTP, SMS OTP enabled.
- Enrollment flows for TOTP, Email, SMS.
- Backup codes: generation, use, regeneration.
- Forgot password with 2FA enabled and disabled scenarios.
- Disable 2FA and ensure re-authentication required.
- Remember-device: assert remembered behavior and revocation.

Accessibility tests:
- Keyboard-only navigation through all steps.
- Screen reader flow for login, 2FA challenge, TOTP enrollment (including QR alt text), and backup codes.
- Contrast checks, focus indicators, and aria-live announcements.

Security & load tests:
- Rate limit tests for OTP sends and verification attempts.
- Penetration tests around session token, CSRF, and brute force vectors.

Localization tests:
- Verify all microcopy and error messages translate properly.
- Ensure date/time/timezone fields are localized and accessible.

---

#### 13) Telemetry & Analytics (event examples)
Track these events (without logging sensitive values):
- auth.login.attempt (success/failure, method: password)
- auth.2fa.challenge.sent (method: email/sms)
- auth.2fa.verify (success/failure, method)
- auth.2fa.enroll (method)
- auth.backup_codes.generated
- auth.remember_device.enabled/disabled
- auth.account.locked
Include non-sensitive metadata: timestamp, userId or anonymous id, IP, device type, geo (if allowed), and outcome codes.

---

#### 14) Implementation Notes Summary (priorities)
- MVP: email/password login + optional TOTP and Email OTP; SMS optional later if desired.
- Strongly encourage Authenticator/TOTP as the primary 2FA method in UI.
- Provide clear enrollment, backup code generation, and recovery guidance.
- Protect endpoints, encrypt secrets, rate-limit OTPs, and log events for monitoring.
- Design all screens and interactions to be fully accessible.