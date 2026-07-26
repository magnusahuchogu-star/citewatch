# CITEWATCH — Complete Manual Test Checklist

Use demo accounts: `super` / `demo123`, `safety` / `demo123`, `crew` / `demo123`

---

## 1. App startup & global UI

### Loading states
- [ ] Fresh load shows **"Starting CITEWATCH..."** briefly, then login or main app
- [ ] After login, **"Loading your findings..."** appears while data loads

### Storage banner
- [ ] Yellow storage banner appears when `localStorage` is blocked (optional: test in strict private mode)
- [ ] Banner text: *"Storage is unavailable…"*

### Toast notifications
- [ ] Toast appears bottom-center on storage/load errors and auto-dismisses after ~4 seconds

### Load error banner (app level)
- [ ] If data fails to load, error banner shows with **Retry** and **Dismiss**
- [ ] **Retry** reloads saved data
- [ ] **Dismiss** hides the banner

---

## 2. Login screen

### Fields
- [ ] **Username** input accepts text
- [ ] **Password** input masks characters and matches dark theme (including autofill)

### Sign in button
- [ ] **Sign in** with valid credentials (`super` / `demo123`) → enters main app
- [ ] **Sign in** with valid credentials (`safety` / `demo123`) → enters main app
- [ ] **Sign in** with valid credentials (`crew` / `demo123`) → enters main app
- [ ] **Sign in** with wrong password → error: *"Wrong username or password"*
- [ ] **Sign in** while request runs → button shows spinner + *"Signing in…"*, fields disabled

### Validation (submit empty or invalid)
- [ ] Empty username → *"Username is required"*
- [ ] Empty password → *"Password is required"*
- [ ] Username under 2 chars → validation error
- [ ] Username with invalid chars (e.g. `user@name`) → validation error
- [ ] Password under 6 chars → validation error
- [ ] Field errors clear when you edit the field
- [ ] Invalid fields show red border

### Demo hint
- [ ] Demo account hints display all three roles

---

## 3. Header (logged in)

### Stats (verify counts update after actions)
- [ ] **Open** — non-resolved findings count
- [ ] **Critical** — open critical findings count
- [ ] **Queued** — offline queue count
- [ ] **Alerts sent** — alert log count

### User badge
- [ ] Correct **name** displays for logged-in user
- [ ] Correct **role** displays (Superintendent / Safety Officer / Field Crew)

### Log out button
- [ ] **Log out** → returns to login screen
- [ ] After logout, refreshing page stays on login (session cleared)

---

## 4. Tab navigation

### Superintendent / Safety Officer (5 tabs)
- [ ] **Dashboard** tab switches view, shows active underline
- [ ] **Capture** tab switches view
- [ ] **Findings feed** tab switches view
- [ ] **Blueprint** tab switches view
- [ ] **Alerts** tab switches view

### Field Crew (3 tabs only)
- [ ] **Dashboard**, **Capture**, **Findings feed** visible
- [ ] **Blueprint** and **Alerts** tabs **not shown**
- [ ] Crew cannot access blueprint/alerts by any means

### Tab persistence
- [ ] Switch to a tab (e.g. Capture), refresh page → same tab restored
- [ ] Log out and log in as different user → each user has own last tab

### Mobile
- [ ] Tab bar scrolls horizontally on narrow screens

---

## 5. Dashboard (read-only)

### Metric cards (6)
- [ ] **Open findings** count matches feed
- [ ] **Critical open** count matches feed
- [ ] **Resolved this week** updates when finding marked resolved
- [ ] **Total logged** count correct
- [ ] **Queued offline** count matches Capture queue
- [ ] **Alerts sent** count matches Alerts log

### Severity breakdown
- [ ] Critical / High / Medium bars and counts display
- [ ] Bars scale relative to highest count

### By hazard standard
- [ ] All 5 OSHA standards listed with bars and counts
- [ ] Counts update after saving new findings

### Recent findings
- [ ] Shows up to 5 most recent findings with location and time ago
- [ ] Empty state: *"No findings logged yet"* when no data

---

## 6. Capture tab

### Offline mode toggle
- [ ] Toggle **off** (default) — findings save immediately
- [ ] Toggle **on** — offline banner appears
- [ ] Toggle disabled while syncing or saving

### Offline queue banner
- [ ] Offline + empty queue → *"You are offline. New findings will be queued…"*
- [ ] Offline + queued items → shows queue count
- [ ] Online + queued items → *"Back online…"* banner with **Sync now**

### Sync now button
- [ ] **Sync now** moves queued findings to feed
- [ ] Button shows *"Syncing…"* while in progress
- [ ] Header **Queued** stat drops to 0 after sync
- [ ] Synced findings show in feed (no longer marked queued)
- [ ] Critical/high synced findings trigger alerts

### Photo capture
- [ ] **Shutter button** opens file picker
- [ ] Valid image loads in viewfinder with loading spinner
- [ ] Invalid file type → error message
- [ ] File over 10 MB → error message
- [ ] Shutter disabled while photo loading

### Annotation tools (after photo loaded)
- [ ] **Pin** button activates pin mode (highlighted)
- [ ] **Box** button activates box mode (highlighted)
- [ ] Tap photo in pin mode → red pin marker appears
- [ ] Drag on photo in box mode → red box marker appears
- [ ] **Clear mark** removes annotation
- [ ] Scanline animation plays during scan when photo present

### Finding details form
- [ ] **Location** input accepts text
- [ ] **What did you see?** textarea accepts text
- [ ] Hint shows when both photo and note are empty

### Scan for hazards button
- [ ] Disabled while scanning or saving
- [ ] Label is *"Scan for hazards"* → *"Scanning…"* → *"Re-scan"* after result
- [ ] Scan with photo only (no note) → succeeds
- [ ] Scan with note only (10+ chars, no photo) → succeeds
- [ ] Scan with neither photo nor note → validation error
- [ ] Scan with note under 10 chars → validation error
- [ ] Scan with keyword (e.g. "guardrail") → matching OSHA hazard result
- [ ] Scan with no keyword → best-guess result with lower confidence
- [ ] Result card shows severity tag, title, standard, citations, confidence, sim note

### Save finding button (after scan)
- [ ] **Save finding** only appears after successful scan
- [ ] Shows *"Saving…"* while saving
- [ ] Save without location → validation error
- [ ] Save with location under 3 chars → validation error
- [ ] Save with valid location → finding saved, form resets
- [ ] Saved finding appears in **Findings feed** and **Dashboard**
- [ ] Critical/high finding (online save) creates 2 alert log entries (SMS + Email)
- [ ] Offline save → finding queued, not in feed until sync

### Error banners (Capture)
- [ ] Sync error banner **Dismiss** works
- [ ] Save error banner **Dismiss** works

---

## 7. Findings feed tab

### Filter dropdowns (3)
- [ ] **All statuses** / Open / In progress / Resolved — filters list
- [ ] **All severities** / Critical / High / Medium — filters list
- [ ] **All hazard types** / each OSHA standard — filters list
- [ ] Combined filters work together
- [ ] No matches → *"Nothing matches these filters"*
- [ ] Findings sorted by severity (critical first), then newest

### Finding ticket display
- [ ] Photo thumbnail shows when finding has photo
- [ ] Annotation marker visible on thumbnail
- [ ] *"No photo"* placeholder when no photo
- [ ] Severity tag, standard code, title, location, note, time ago, confidence display
- [ ] Queued findings show *"· queued"* in meta

### Status dropdown (per finding)
- [ ] Change to **In progress** → saves, persists on refresh
- [ ] Change to **Resolved** → saves, persists on refresh
- [ ] Ticket shows *"· saving…"* while updating
- [ ] Ticket dims and is non-interactive while saving

### Assign owner input (per finding)
- [ ] Enter owner name and blur → saves on change
- [ ] Blur without change → no save triggered
- [ ] Owner over 80 chars → validation error, not saved
- [ ] Valid owner persists on refresh

### Update error
- [ ] Failed update shows inline error at top of feed

---

## 8. Blueprint tab

### Upload blueprint image button
- [ ] **Upload blueprint image** opens file picker
- [ ] Valid image loads on canvas
- [ ] Shows *"Uploading…"* / spinner while processing
- [ ] Invalid file type → error banner
- [ ] File over 10 MB → error banner
- [ ] Empty state: *"No blueprint uploaded yet"*

### Blueprint canvas
- [ ] Uploaded image displays full width
- [ ] Placed pins show in correct severity color (red/amber/blue)
- [ ] Pin tooltip shows finding title on hover

### Findings to place list
- [ ] Only unplaced findings listed
- [ ] All placed → *"All findings are placed, or none exist yet"*
- [ ] **Place** button arms finding for placement (button → *"Click plan"*)
- [ ] Click **Place** again → disarms (toggles off)
- [ ] Click blueprint image while armed → pin placed, finding removed from pending list
- [ ] Saving overlay shows while pin saves
- [ ] Placed pins persist on refresh

### Clear all pins button
- [ ] **Disabled** when no pins exist
- [ ] **Enabled** when pins exist
- [ ] Click → confirm dialog appears
- [ ] Confirm → all pins removed, findings return to pending list
- [ ] Cancel → pins unchanged

### Error banner (Blueprint)
- [ ] Upload/save errors show banner with **Dismiss**

### Legend
- [ ] Critical / High / Medium color legend displays

---

## 9. Alerts tab

### Alert contacts form
- [ ] **Phone number (SMS)** input accepts text
- [ ] **Email address** input accepts text
- [ ] Fields pre-fill from saved settings on load

### Save contacts button
- [ ] **Save contacts** with valid phone only → saves, button briefly shows *"Saved"*
- [ ] **Save contacts** with valid email only → saves
- [ ] **Save contacts** with both → saves
- [ ] Empty both fields → *"Enter at least a phone number or email address"*
- [ ] Invalid phone (under 10 digits) → validation error
- [ ] Invalid email format → validation error
- [ ] Shows *"Saving…"* while saving
- [ ] Saved contacts persist on refresh

### Save error banner
- [ ] Failed save shows error banner with **Dismiss**

### Alert log (read-only)
- [ ] Empty state: *"No alerts sent yet…"*
- [ ] After critical/high finding saved, SMS and Email rows appear
- [ ] Each row shows channel, recipient, message, time ago
- [ ] Recipient uses saved phone/email (or fallback placeholder)

---

## 10. Footer

### Clear all data button
- [ ] **Clear all data** → confirm dialog
- [ ] Confirm → findings, queue, blueprint pins, and alerts cleared for current user
- [ ] Contact settings **not** cleared
- [ ] Cancel → no changes
- [ ] Shows *"Clearing…"* while running
- [ ] Failed clear shows error banner with **Dismiss**
- [ ] Header stats reset to 0 after clear

---

## 11. Data persistence (cross-session)

Test with `super` account unless noted.

- [ ] Log in, create a finding, refresh → still logged in, finding still there
- [ ] Switch tabs, refresh → same tab restored
- [ ] Save alert contacts, refresh → contacts still there
- [ ] Upload blueprint + place pins, refresh → blueprint and pins still there
- [ ] Queue finding offline, refresh → queue count preserved
- [ ] Log in as `super`, add data, log out, log in as `crew` → crew sees **separate empty** dataset
- [ ] Log back in as `super` → super's data still intact

---

## 12. Role-based access

| Test | super | safety | crew |
|------|-------|--------|------|
| Dashboard visible | [ ] | [ ] | [ ] |
| Capture visible | [ ] | [ ] | [ ] |
| Findings feed visible | [ ] | [ ] | [ ] |
| Blueprint visible | [ ] | [ ] | [ ] |
| Alerts visible | [ ] | [ ] | [ ] |
| Can save critical finding → alerts fire | [ ] | [ ] | [ ] |

---

## 13. Mobile / responsive (optional)

Test at ~375px width (iPhone) or device toolbar.

- [ ] Login card fits screen, inputs usable
- [ ] Header stacks: brand → stats grid → user badge
- [ ] Tab bar scrolls horizontally
- [ ] Capture grid stacks vertically
- [ ] Finding tickets stack single-column, photo full width
- [ ] Filter dropdowns go full width
- [ ] Alert rows stack vertically
- [ ] Footer stacks, **Clear all data** full width
- [ ] Touch targets feel large enough (tabs, shutter, tool buttons)
- [ ] No horizontal page scroll

---

## 14. End-to-end happy path (smoke test)

Run once start-to-finish:

- [ ] 1. Log in as `super`
- [ ] 2. Capture tab → add photo → pin annotation → enter location + note with "guardrail" → **Scan** → **Save finding**
- [ ] 3. Dashboard → counts updated
- [ ] 4. Findings feed → change status to **In progress**, assign owner
- [ ] 5. Blueprint → upload plan → **Place** finding on map
- [ ] 6. Alerts → verify SMS + Email log entries → save contact info
- [ ] 7. Refresh page → everything still there
- [ ] 8. **Log out** → back to login

---

**Total checklist items: ~130**
