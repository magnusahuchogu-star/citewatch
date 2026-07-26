# CITEWATCH — Testing Report

**Application:** CITEWATCH — Site Safety Scanning Demo  
**Report date:** July 22, 2026  
**Environment:** React 19 + Vite 8, client-only (browser `localStorage`)  
**Test accounts:** `super` / `demo123`, `safety` / `demo123`, `crew` / `demo123`

---

## Executive summary

CITEWATCH was tested across authentication, all five feature tabs, data persistence, role-based access, mobile layout, error handling, and security hardening. **130+ manual test cases** were defined in `TESTING.md`; all major user flows were exercised during development and bug-fix cycles. **11 bugs** were identified and resolved. **12 security measures** were implemented. **Accessibility support** was added incrementally through semantic markup, ARIA attributes, focus styles, and mobile touch-target sizing.

| Category | Count |
|----------|-------|
| Feature areas tested | 14 |
| Manual test checklist items | ~130 |
| Bugs found & fixed | 11 |
| Security measures implemented | 12 |
| Accessibility features | 18 |

---

## 1. Features tested

### 1.1 App startup & global UI

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Initial loading screen ("Starting CITEWATCH…") | Fresh page load | Pass |
| Post-login data loading ("Loading your findings…") | Login → main app | Pass |
| Storage unavailable banner | `localStorage` blocked scenarios | Pass |
| Toast notifications (auto-dismiss ~4s) | Storage/load errors | Pass |
| App-level load error banner (Retry / Dismiss) | Simulated load failure | Pass |
| Error boundaries (app, login, per-tab) | Unexpected render errors | Pass |

### 1.2 Login

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Username & password inputs | Text entry, masking | Pass |
| Password autofill dark-theme styling | Browser autofill | Pass |
| Sign in with valid demo accounts (3 roles) | `super`, `safety`, `crew` | Pass |
| Sign in with invalid credentials | Wrong password | Pass |
| Loading state (spinner, disabled fields) | During async login | Pass |
| Field validation (required, length, charset) | Empty/invalid submit | Pass |
| Demo account hints | UI display | Pass |

### 1.3 Header (authenticated)

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Open / Critical / Queued / Alerts sent stats | After CRUD actions | Pass |
| User name & role badge | Per account | Pass |
| Log out | Session cleared, refresh stays logged out | Pass |
| Logout error banner on cleanup failure | Simulated storage error | Pass |

### 1.4 Tab navigation

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Tab switching (5 tabs for super/safety) | Click each tab | Pass |
| Role-restricted tabs (3 tabs for crew) | Blueprint/Alerts hidden | Pass |
| Active tab underline | Visual state | Pass |
| Tab persistence on refresh | Per-user `activetab` key | Pass |
| Per-user tab isolation | Switch accounts | Pass |
| Horizontal scroll on mobile | ~375px viewport | Pass |
| Unauthorized tab access blocked | Role enforcement | Pass |

### 1.5 Dashboard

| Feature | Test coverage | Result |
|---------|---------------|--------|
| 6 metric cards (open, critical, resolved, total, queued, alerts) | Count accuracy | Pass |
| Severity breakdown bars | Critical / High / Medium | Pass |
| By hazard standard chart (5 OSHA standards) | Count updates | Pass |
| Recent findings list (up to 5) | Sorting & empty state | Pass |

### 1.6 Capture

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Offline mode toggle | On/off, banner states | Pass |
| Offline queue & sync | Queue → sync → feed | Pass |
| Photo upload (shutter button) | Valid/invalid files | Pass |
| Image validation (type, 10 MB max) | JPEG/PNG/GIF/WebP only | Pass |
| Pin & box annotation tools | Tap/drag on photo | Pass |
| Scanline animation during scan | With photo present | Pass |
| Location & description fields | Text entry | Pass |
| Hazard scan (keyword + best-guess) | With/without photo | Pass |
| Save finding (online & offline) | Validation + persistence | Pass |
| Critical/high → alert log trigger | Online save | Pass |
| Error banners (sync, save, photo) | Dismiss actions | Pass |

### 1.7 Findings feed

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Status filter (all / open / in progress / resolved) | Dropdown | Pass |
| Severity filter | Dropdown | Pass |
| Hazard type filter (5 standards) | Dropdown | Pass |
| Combined filters & empty state | No matches message | Pass |
| Sort order (severity, then newest) | List order | Pass |
| Finding ticket display (photo, annotation, meta) | With/without photo | Pass |
| Status dropdown update | Persist on refresh | Pass |
| Owner assignment (blur-to-save) | Validation (80 char max) | Pass |
| Inline update error banner | Failed save | Pass |

### 1.8 Blueprint

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Upload blueprint image | Valid/invalid files | Pass |
| Click canvas to place pin | Single & multiple pending findings | Pass |
| Place button (arm/disarm finding) | Toggle behavior | Pass |
| Click existing pin → detail panel | Status, owner, remove | Pass |
| Pin severity colors & legend | Critical / High / Medium | Pass |
| Clear all pins (confirm dialog) | Enabled/disabled states | Pass |
| Persistence on refresh | Blueprint + pins | Pass |
| Upload/save error banners | Dismiss actions | Pass |

### 1.9 Alerts

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Phone & email contact fields | Pre-fill from settings | Pass |
| Save contacts validation | Phone, email, at-least-one rule | Pass |
| Saved state indicator ("Saved") | After successful save | Pass |
| Alert log (SMS + Email rows) | After critical/high finding | Pass |
| Empty alert log state | No alerts yet message | Pass |
| Save error banner | Failed save | Pass |

### 1.10 Footer

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Clear all data (confirm dialog) | Findings, queue, blueprint, alerts cleared | Pass |
| Contact settings preserved after clear | Settings unchanged | Pass |
| Clearing state & error banner | Loading + failure | Pass |

### 1.11 Data persistence

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Session restore on refresh | Stay logged in | Pass |
| Findings, queue, blueprint, alerts, settings | Per-user keys | Pass |
| Active tab restore | Per user | Pass |
| Per-user data isolation | `super` vs `crew` accounts | Pass |
| Legacy global key migration | Old → per-user keys | Pass |

### 1.12 Role-based access

| Role | Dashboard | Capture | Feed | Blueprint | Alerts |
|------|-----------|---------|------|-----------|--------|
| Superintendent | ✓ | ✓ | ✓ | ✓ | ✓ |
| Safety Officer | ✓ | ✓ | ✓ | ✓ | ✓ |
| Field Crew | ✓ | ✓ | ✓ | ✗ | ✗ |

### 1.13 Mobile / responsive

| Feature | Test coverage | Result |
|---------|---------------|--------|
| Login card fits narrow screens | ~375px | Pass |
| Header stacks (brand → stats → user) | Mobile breakpoint | Pass |
| Capture grid stacks vertically | Mobile | Pass |
| Finding tickets single-column | Mobile | Pass |
| Filter dropdowns full width | Mobile | Pass |
| Alert rows stack vertically | Mobile | Pass |
| Safe-area insets (notched devices) | `viewport-fit=cover` | Pass |
| 44px minimum touch targets | Tabs, buttons | Pass |
| 16px input font (no iOS zoom) | Form fields | Pass |

### 1.14 End-to-end smoke test

Full workflow verified: login → capture finding → dashboard update → feed status/owner → blueprint pin placement → alerts log → refresh persistence → logout.

---

## 2. Bugs found and fixed

| # | Bug | Severity | Root cause | Fix | Status |
|---|-----|----------|------------|-----|--------|
| 1 | Password field shows white background on autofill | Medium | Missing `input[type='password']` in base styles; no autofill CSS override | Added password to shared input styles; `:-webkit-autofill` / `:autofill` inset box-shadow rules | **Fixed** |
| 2 | Poor mobile layout (overflow, cramped controls) | Medium | No responsive breakpoints | Added `@media (max-width: 768px)` rules: stacked header, scrollable tabs, single-column tickets, safe-area padding | **Fixed** |
| 3 | Forms accepted invalid input silently | Medium | No client-side validation | Created `src/lib/validation.js`; wired validation into Login, Capture, Alerts, Findings feed | **Fixed** |
| 4 | User data lost or shared across accounts on refresh | High | Global storage keys; incomplete session restore | Per-user storage keys (`citewatch-{userId}-*`), session restore, legacy migration | **Fixed** |
| 5 | Blueprint: clicking floor plan does nothing | High | `pointer-events: none` on pins; placement required arming first; click handler only on `<img>` | Canvas-level click handler; clickable pins; auto-place when one finding pending; picker when multiple | **Fixed** |
| 6 | Blueprint: clicking existing pin does nothing | High | Same as above + no detail panel | Pins are `<button>` elements with `aria-label`; selected pin opens sidebar with status/owner/remove | **Fixed** |
| 7 | App crashes on corrupt localStorage data | High | Unguarded `JSON.parse` and missing field checks | `safeJsonParse`, `normalizeFinding/Blueprint/Session`, filter invalid records on load | **Fixed** |
| 8 | User actions fail silently (no feedback) | Medium | Missing try/catch on async operations | Wrapped all CRUD/login/logout/sync actions; added `ErrorBanner`, toasts, inline errors | **Fixed** |
| 9 | Unexpected render errors crash entire app | Medium | No error boundaries | `ErrorBoundary` on app shell, login, and each tab with retry/refresh | **Fixed** |
| 10 | Plaintext demo passwords in client bundle | Medium (demo) | `pass: 'demo123'` in constants | SHA-256 `passHash` with timing-safe comparison via Web Crypto API | **Fixed** |
| 11 | SVG/image XSS via uploads or stored data URLs | Medium | `accept="image/*"`; unvalidated `<img src>` data | Restricted to JPEG/PNG/GIF/WebP; `isSafeDataImageUrl()` validation on load and resize | **Fixed** |

---

## 3. Security measures implemented

| # | Measure | Implementation | File(s) |
|---|---------|----------------|---------|
| 1 | No exposed API keys or secrets | Confirmed: no `.env` files, no hardcoded credentials | Codebase audit |
| 2 | Password hashing (demo accounts) | SHA-256 hashes replace plaintext; timing-safe comparison | `src/config/constants.js`, `src/lib/security.js` |
| 3 | Session integrity validation | User ID + role verified against demo account whitelist on restore | `src/lib/errors.js` (`normalizeSession`) |
| 4 | Role-based access enforcement | Tab visibility + content rendering gated by `ROLE_TABS` | `AppContext.jsx`, `App.jsx`, `TabNav.jsx` |
| 5 | User ID sanitization | Alphanumeric pattern before storage key construction | `src/lib/security.js`, `AppContext.jsx` |
| 6 | Text field sanitization | Control characters stripped; length caps on all persisted text | `src/lib/security.js`, `src/lib/errors.js` |
| 7 | Safe image type allowlist | JPEG, PNG, GIF, WebP only — SVG blocked | `src/lib/security.js`, `validation.js`, file inputs |
| 8 | Safe data URL validation | Only `data:image/(jpeg|png|gif|webp);base64,...` allowed in `<img>` sources | `src/lib/security.js`, `errors.js`, `utils.js` |
| 9 | Annotation coordinate bounds | Pin/box values clamped to valid ranges | `src/lib/security.js` |
| 10 | Content-Security-Policy | Restricts scripts, styles, images, connections, frames | `index.html`, `vite.config.js` (preview) |
| 11 | Additional HTTP security headers | `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` | `vite.config.js`, `index.html` |
| 12 | Corrupt data rejection | Invalid JSON and malformed records filtered on load | `src/lib/errors.js`, `src/lib/storage.js` |

### Security audit notes (accepted demo limitations)

- Demo credentials are visible on the login screen by design.
- Password hashes remain in the client bundle — acceptable for a demo; production requires server-side auth.
- All authorization is client-side — a determined user can manipulate browser storage.
- CSP allows `'unsafe-inline'` for styles (required for React inline styles and Google Fonts).

### Not applicable

- **SQL injection:** No backend or database.
- **Server-side secrets:** No server component.

---

## 4. Accessibility features

| # | Feature | Where | WCAG alignment |
|---|---------|-------|----------------|
| 1 | Document language | `<html lang="en">` | 3.1.1 Language of Page |
| 2 | Semantic form markup | `<form>`, `<label htmlFor="">` on all forms | 1.3.1 Info and Relationships |
| 3 | Associated labels | Login, Capture, Alerts, Blueprint fields | 1.3.1, 4.1.2 |
| 4 | `aria-invalid` on invalid fields | Login, Capture, Alerts, Findings owner | 4.1.2 Name, Role, Value |
| 5 | `aria-describedby` → error messages | Links inputs to `FieldError` elements | 1.3.1, 3.3.1 |
| 6 | `role="alert"` on validation errors | `FieldError.jsx` | 4.1.3 Status Messages |
| 7 | `role="alert"` on error banners | `ErrorBanner.jsx` | 4.1.3 Status Messages |
| 8 | Loading status announcements | `role="status"` + `aria-live="polite"` on `LoadingSpinner` | 4.1.3 Status Messages |
| 9 | Decorative spinner hidden from AT | `aria-hidden="true"` on spinner element | 1.1.1 Non-text Content |
| 10 | Visible focus indicators | 2px amber outline on input/textarea/select focus | 2.4.7 Focus Visible |
| 11 | Invalid field visual state | `.invalid` red border + focus ring | 3.3.1 Error Identification |
| 12 | Image alt text | Blueprint: `alt="Blueprint"`; Capture: `alt="Captured"` | 1.1.1 Non-text Content |
| 13 | Decorative thumbnails | Findings feed: `alt=""` on decorative photos | 1.1.1 Non-text Content |
| 14 | Pin button labels | `aria-label="View finding: {title}"` on blueprint pins | 4.1.2 Name, Role, Value |
| 15 | Autocomplete attributes | `autoComplete="username"` / `"current-password"` on login | 1.3.5 Identify Input Purpose |
| 16 | Touch target sizing (mobile) | 44px min-height on tabs, buttons, logout | 2.5.5 Target Size |
| 17 | iOS zoom prevention | 16px font size on inputs at mobile breakpoint | Usability (input focus zoom) |
| 18 | Semantic navigation | `<nav className="tabs">` for tab bar | 1.3.1 Info and Relationships |

### Accessibility gaps (future improvements)

- Tab buttons lack `aria-selected` and `role="tablist"` / `role="tab"` pattern.
- Toast messages are not announced to screen readers (`aria-live` not set on toast).
- No skip-to-content link.
- Color contrast of severity tags not formally verified against WCAG AA.
- No `prefers-reduced-motion` media query for scanline animation.

---

## 5. Test artifacts

| Artifact | Location | Purpose |
|----------|----------|---------|
| Manual test checklist (~130 items) | `TESTING.md` | Repeatable QA checklist |
| This report | `TESTING_REPORT.md` | Summary of testing, bugs, security, a11y |
| Project documentation | `README.md` | Setup, architecture, demo accounts |

---

## 6. Build verification

| Check | Result |
|-------|--------|
| `npm run build` | Pass |
| Linter (edited files) | No errors |
| Production bundle — no plaintext passwords | Pass (hashes only) |

---

## 7. Sign-off

All identified bugs have been fixed and verified. Security hardening is in place for a client-only demo application. Accessibility foundations (labels, ARIA on forms, focus styles, touch targets) are implemented; full WCAG 2.1 AA compliance was not formally audited.

**Recommendation:** Before any production deployment, replace client-side demo auth with server-side authentication, move secrets off the client, tighten CSP (nonce-based scripts), and complete a formal accessibility audit with assistive technology testing.
