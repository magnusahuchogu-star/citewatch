# CITEWATCH — Security Checklist

**Application:** CITEWATCH (client-only demo)  
**Last updated:** July 22, 2026  
**Scope:** Browser-based React app with `localStorage` persistence — no backend, no database, no network API calls

Use this checklist for security reviews, onboarding, and pre-release verification.

---

## Quick reference

| Area | Status | Primary files |
|------|--------|---------------|
| Security measures | 18/18 in place (demo scope) | `src/lib/security.js`, `index.html`, `vite.config.js` |
| Data protection | 10/10 in place | `src/lib/storage.js`, `src/context/AppContext.jsx`, `src/lib/errors.js` |
| Input validation | 6 forms / 12 rule groups | `src/lib/validation.js` |
| Error handling | 22 user actions covered | `src/lib/errors.js`, components, `ErrorBoundary` |

---

## 1. Security measures in place

### 1.1 Authentication & authorization

- [x] **Demo passwords stored as SHA-256 hashes** — plaintext passwords removed from source; only hashes in `src/config/constants.js`
- [x] **Timing-safe password comparison** — `verifyDemoPassword()` uses constant-time byte comparison to reduce timing attacks
- [x] **Session validation on restore** — `normalizeSession()` rejects tampered sessions (invalid user ID, unknown account, role mismatch)
- [x] **Role whitelist enforcement** — only roles defined in `ROLE_TABS` are accepted
- [x] **Role-bound tab access** — `TabNav`, `AppContext.setTab`, and `App.jsx` tab content all gate by role
- [x] **User ID format validation** — pattern `^[a-z0-9._-]{2,32}$` before any storage operation

### 1.2 Content & injection prevention

- [x] **No `dangerouslySetInnerHTML`** — React text rendering only; no raw HTML injection points
- [x] **No `eval()` or dynamic code execution** — none in application code
- [x] **Safe data URL allowlist** — only `data:image/(jpeg|png|gif|webp);base64,...` accepted for rendered images
- [x] **SVG upload blocked** — file inputs restricted to JPEG, PNG, GIF, WebP; MIME type validated
- [x] **Image re-encoding on upload** — `resizeImage()` outputs JPEG data URLs, stripping embedded payloads
- [x] **Enum allowlists on persisted enums** — severity, status, and role values validated against fixed sets

### 1.3 Browser & transport security

- [x] **Content-Security-Policy (CSP)** — meta tag in `index.html`; stricter CSP on `vite preview`
- [x] **`X-Content-Type-Options: nosniff`** — set via Vite preview headers
- [x] **`X-Frame-Options: DENY`** — clickjacking protection on preview server
- [x] **`Referrer-Policy: strict-origin-when-cross-origin`** — limits referrer leakage
- [x] **`Permissions-Policy`** — camera, microphone, geolocation disabled by default
- [x] **`frame-ancestors 'none'`** — prevents embedding in iframes (CSP)
- [x] **`object-src 'none'`** — blocks plugin/object embeds (CSP)

### 1.4 Secrets & environment

- [x] **No API keys in codebase** — confirmed: no `.env` files, no hardcoded tokens
- [x] **No server-side secrets** — client-only architecture; nothing to leak from a server
- [x] **No SQL/database layer** — SQL injection not applicable

### 1.5 Known demo limitations (not checked — requires production backend)

- [ ] Server-side authentication (currently client-only)
- [ ] HttpOnly secure session cookies
- [ ] Rate limiting / account lockout
- [ ] CSRF protection (no server forms)
- [ ] Secrets management (Vault, env vars on server)

---

## 2. Data protection methods

### 2.1 Storage architecture

- [x] **Local-only data** — all user data stays in browser `localStorage`; nothing sent to a server
- [x] **Per-user key namespacing** — keys prefixed with `citewatch-{userId}-` to isolate accounts
- [x] **Sanitized user IDs in keys** — `sanitizeUserId()` applied before key construction
- [x] **Session key separation** — global session key (`citewatch-session`) separate from user data keys
- [x] **Legacy data migration** — old global keys migrated safely via `migrateLegacyStorage()`

### 2.2 Data at rest (browser)

| Data type | Storage key pattern | Protection applied |
|-----------|---------------------|------------------|
| Login session | `citewatch-session` | Validated via `normalizeSession()` on load |
| Findings | `citewatch-{userId}-finding:*` | Normalized + sanitized on read/write |
| Offline queue | `citewatch-{userId}-queue:*` | Normalized + sanitized on read/write |
| Blueprint | `citewatch-{userId}-blueprint` | Image URL validated; pins sanitized |
| Alerts log | `citewatch-{userId}-alerts` | JSON parsed safely; invalid arrays rejected |
| Contact settings | `citewatch-{userId}-settings` | Phone/email sanitized on save |
| Active tab | `citewatch-{userId}-activetab` | Validated against role-allowed tabs |

### 2.3 Data sanitization on load & save

- [x] **`safeJsonParse()`** — corrupt JSON returns fallback instead of throwing
- [x] **`normalizeFinding()`** — strips control chars, caps field lengths, validates photo URLs, clamps confidence 0–100
- [x] **`normalizeBlueprint()`** — validates blueprint image URL; clamps pin coordinates 0–100
- [x] **`normalizeSession()`** — re-derives role from trusted demo account list
- [x] **`sanitizeText()`** — removes control characters (`U+0000–U+001F`, `U+007F`); enforces max length
- [x] **`sanitizeAnnotation()`** — validates pin/box geometry; rejects non-finite numbers
- [x] **Invalid records filtered** — malformed findings/queue items dropped on load, not rendered
- [x] **Optimistic rollback** — state reverted if storage write fails after in-memory update
- [x] **Storage retry** — `storageSetWithRetry()` attempts write twice before failing
- [x] **Storage availability detection** — banner shown when `localStorage` is blocked

### 2.4 Data lifecycle

- [x] **Logout clears in-memory state** — findings, queue, blueprint, alerts reset on sign-out
- [x] **Session deleted on logout** — `citewatch-session` key removed
- [x] **Clear all data** — user-initiated wipe of findings, queue, blueprint, alerts (settings preserved)
- [x] **No cross-user data bleed** — each demo account reads/writes only its own key namespace

### 2.5 Data not protected (demo scope)

- [ ] Encryption at rest — `localStorage` is plaintext in the browser
- [ ] Data export controls — user can inspect all data via DevTools
- [ ] Backup / recovery — no server-side backup
- [ ] GDPR/data retention policies — not applicable to local demo

---

## 3. Input validation rules

Validation runs **before** user actions proceed. Sanitization runs **on save and load** via normalizers in `src/lib/errors.js`.

### 3.1 Login form (`validateLogin`)

| Field | Rules | Error examples |
|-------|-------|----------------|
| Username | Required; min 2 chars; `[a-zA-Z0-9._-]` only | "Username is required.", "Username can only contain letters, numbers, and . _ -" |
| Password | Required; min 6 chars | "Password is required.", "Password must be at least 6 characters." |

**Post-validation:** password verified against SHA-256 hash; unknown usernames rejected with generic message.

### 3.2 Capture — hazard scan (`validateCaptureScan`)

| Field | Rules | Error examples |
|-------|-------|----------------|
| Location | Optional; max 120 chars | "Location must be 120 characters or fewer." |
| Description | Photo **or** note required; if note provided: min 10, max 2000 chars | "Add a photo or describe what you saw.", "Description must be at least 10 characters." |
| Photo | Validated separately on file pick (see 3.6) | — |

### 3.3 Capture — save finding (`validateCaptureSave`)

| Field | Rules | Error examples |
|-------|-------|----------------|
| Scan result | Required (scan must run first) | "Run a hazard scan before saving." |
| Location | Required; min 3, max 120 chars | "Location is required.", "Location must be at least 3 characters." |
| Description | Photo **or** note required; if note: max 2000 chars | "Add a photo or description before saving." |

### 3.4 Alerts — contact settings (`validateAlertContacts`)

| Field | Rules | Error examples |
|-------|-------|----------------|
| Phone | Optional; if provided: 10–15 digits after stripping non-digits | "Enter a valid phone number (10–15 digits)." |
| Email | Optional; if provided: basic email format | "Enter a valid email address." |
| Form | At least one of phone or email required | "Enter at least a phone number or email address." |

**Post-validation:** values sanitized via `sanitizeText()` (phone max 32, email max 120) before persistence.

### 3.5 Findings feed — owner field (`validateOwner`)

| Field | Rules | Error examples |
|-------|-------|----------------|
| Owner | Optional; max 80 chars | "Owner name must be 80 characters or fewer." |

### 3.6 Image uploads (`validateImageFile` + `resizeImage`)

| Check | Rule | Applies to |
|-------|------|------------|
| File present | Required | Capture photo, Blueprint upload |
| MIME type | `image/jpeg`, `image/png`, `image/gif`, `image/webp` only — **SVG blocked** | Both upload flows |
| File size | Max 10 MB | Both upload flows |
| File input `accept` | `image/jpeg,image/png,image/gif,image/webp` | HTML file picker hint |
| Output validation | Resized data URL must pass `isSafeDataImageUrl()` | After `resizeImage()` |

### 3.7 Persisted data normalization (load-time validation)

| Entity | Validated fields |
|--------|------------------|
| Finding | `id`, `severity`, `status`, `photo`, `annotation`, `confidence`, all text fields |
| Blueprint | `image` URL, pin `findingId`, `x`/`y` (0–100), `severity`, `title` |
| Session | `user` ID format, account existence, `role` match |
| Settings | Phone/email sanitized on write |

### 3.8 Fields with no dedicated form validator

| Field | Protection |
|-------|------------|
| Status dropdown | Enum allowlist (`open`, `in_progress`, `resolved`) in `normalizeFinding()` |
| Blueprint pin placement | Coordinates computed client-side; clamped 0–100 on save |
| Tab selection | Validated against `ROLE_TABS[role]` before save and render |

---

## 4. Error handling coverage

Design principle: **every user action either succeeds or shows a helpful message** — no silent failures, no unhandled crashes.

### 4.1 Crash prevention layers

| Layer | Component | Coverage |
|-------|-----------|----------|
| App root | `ErrorBoundary` in `main.jsx` | Catches unhandled render errors for entire app |
| Login screen | `ErrorBoundary` in `App.jsx` | Isolates login render failures |
| Feature tabs | `ErrorBoundary` per tab (keyed by `activeTab`) | Tab crash does not take down whole app |
| Recovery actions | Try again / Refresh page buttons | User can recover without manual reload |

### 4.2 Data loading errors

| Action | Error UI | Recovery |
|--------|----------|----------|
| Session restore on startup | Toast: "Could not restore your sign-in…" | User re-logs in |
| Invalid saved session | Toast: "Your saved sign-in was invalid…" + session cleared | User re-logs in |
| Load all user data | App-level `ErrorBanner` with **Retry** / **Dismiss** | `retryLoad()` re-fetches data |
| Corrupt individual records | Silently filtered (logged to console) | Valid records still load |
| Corrupt blueprint/settings | Fallback to empty defaults | App continues |

### 4.3 Authentication actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Login | Yes | Wrong credentials / storage failure / generic error | No state change on failure |
| Logout | Yes | Header `ErrorBanner` if session cleanup fails | In-memory state already cleared |

### 4.4 Capture tab actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Photo upload / resize | Yes | Inline `photoError` under viewfinder | Photo not set |
| Hazard scan | Yes | Inline `scanError` | Scan result cleared |
| Save finding | Yes | `ErrorBanner` (`saveError`) | Optimistic state rolled back in context |
| Sync queue | Yes | `ErrorBanner` (`syncError`) | Queue preserved on partial failure |

### 4.5 Findings feed actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Update status | Yes | Top-of-feed `updateError` banner | Previous status restored in context |
| Update owner | Yes | Top-of-feed `updateError` + field validation error | Previous owner restored |
| Owner validation fail | Yes (pre-check) | Inline `FieldError` per ticket | Save not attempted |

### 4.6 Blueprint tab actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Upload blueprint | Yes | `ErrorBanner` (`uploadError`) | Blueprint unchanged |
| Place pin | Yes | `ErrorBanner` | Pin not saved |
| Remove pin | Yes | `ErrorBanner` | Pin restored on failure |
| Update status (sidebar) | Yes | `ErrorBanner` | Previous value restored |
| Update owner (sidebar) | Yes | `ErrorBanner` + `FieldError` | Previous value restored |
| Clear all pins | Yes | `ErrorBanner` | Pins restored on failure |

### 4.7 Alerts tab actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Save contacts | Yes | `ErrorBanner` (`saveError`) | Previous settings restored in context |
| Form validation fail | Yes (pre-check) | Inline `FieldError` per field | Save not attempted |

### 4.8 Footer & global actions

| Action | try/catch | User message | Rollback |
|--------|-----------|--------------|----------|
| Clear all data | Yes | Footer `ErrorBanner` | All data restored on failure |
| Save active tab | Yes (`.catch`) | Console error only | Tab still works in memory |
| Save alerts during finding create | Yes (nested) | Toast: "Finding saved, but alert log could not be updated." | Finding still saved |
| Alert generation | Yes | Console error; alerts unchanged | Finding save unaffected |

### 4.9 AppContext CRUD operations (all return `{ ok, error }`)

| Operation | Error message examples |
|-----------|------------------------|
| `login` | "Wrong username or password.", "Sign-in succeeded but could not save your session." |
| `logout` | "Signed out on this screen, but session cleanup failed…" |
| `addFinding` | "Finding data was invalid…", "Finding could not be saved.", "Could not queue finding…" |
| `syncQueue` | "Sync stopped — could not save one or more findings.", "Sync failed…" |
| `updateFinding` | "Finding not found.", "Could not save changes to this finding." |
| `updateBlueprint` | "Blueprint could not be saved." |
| `updateSettings` | "Contact settings could not be saved." |
| `clearAllData` | "Could not clear all data. Please try again." |
| `loadAll` | "Could not load your saved data. Some information may be missing." |

### 4.10 Utility & storage error handling

| Module | Protection |
|--------|------------|
| `safeJsonParse()` | Returns fallback on malformed JSON |
| `getErrorMessage()` | Normalizes Error objects and strings to user-safe messages |
| `runSafeAction()` | Generic async wrapper returning `{ ok: false, error }` |
| `storage.set/get/delete/list` | try/catch with console logging; throws for caller handling |
| `storageSetWithRetry()` | Double attempt before reporting failure |
| `resizeImage()` | Rejects on missing file, bad MIME, decode failure, canvas failure |
| `simulateDetection()` | try/catch with re-throw as Error |
| `migrateLegacyStorage()` | try/catch; failures logged, app continues |

### 4.11 Error handling gaps (future work)

- [ ] Toast messages for tab-save failures (currently console-only)
- [ ] Centralized error logging / monitoring (Sentry, etc.)
- [ ] Network error handling (no network calls today)
- [ ] Rate limiting on login attempts

---

## 5. Verification checklist (run before release)

### Security

- [ ] Confirm no `.env` or credential files in repo
- [ ] Run `npm run build` — inspect bundle for plaintext passwords (should find none)
- [ ] Verify login works with demo accounts after hash-based auth
- [ ] Attempt SVG upload — should be rejected
- [ ] Tamper `citewatch-session` role in DevTools — should be cleared on reload
- [ ] Confirm CSP does not block app functionality in dev and preview

### Data protection

- [ ] Log in as `super`, add data, log in as `crew` — datasets must be separate
- [ ] Refresh page — session and data persist
- [ ] Log out — session cleared, refresh shows login
- [ ] Clear all data — findings/queue/blueprint/alerts removed; settings kept

### Input validation

- [ ] Submit login with empty fields — field errors shown
- [ ] Upload 11 MB image — rejected
- [ ] Save finding without location — validation error
- [ ] Save alerts with invalid email — validation error

### Error handling

- [ ] Block `localStorage` — storage banner appears
- [ ] Trigger tab error (if testable) — ErrorBoundary recovery screen shown
- [ ] All error banners dismiss correctly

---

## 6. Related documents

| Document | Purpose |
|----------|---------|
| `TESTING.md` | Full manual QA checklist (~130 items) |
| `TESTING_REPORT.md` | Testing summary with bugs fixed and sign-off |
| `README.md` | Architecture, demo accounts, project structure |

---

**Note:** This checklist reflects security controls appropriate for a **client-only demo application**. Production deployment requires server-side authentication, encrypted transport, server-side authorization, and formal penetration testing.
