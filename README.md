# CITEWATCH

**Automated site safety scanning for construction teams** — log hazards, track findings, overlay them on site blueprints, and simulate OSHA-grounded alerts. Built as a demo app with simulated detection and local-only data storage.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-Private-lightgrey)

---

## Overview

CITEWATCH helps superintendents, safety officers, and field crew capture site hazards, classify them against real OSHA citation standards, and manage remediation from a single dashboard. Detection is **simulated** (keyword-based, not computer vision), but the workflow mirrors how a production safety tool would behave.

### Key features

- **Role-based access** — Superintendent, Safety Officer, and Field Crew accounts with tailored navigation
- **Hazard capture** — Photo upload, pin/box annotations, and keyword-driven hazard scanning
- **Findings feed** — Filter, assign owners, and update status (open → in progress → resolved)
- **Blueprint overlay** — Upload a site plan and pin findings to their physical locations
- **Alert simulation** — Critical/high findings trigger demo SMS and email log entries
- **Offline queue** — Capture findings offline and sync when back online
- **Persistent storage** — All data saved per user in the browser via `localStorage`
- **Mobile-ready** — Responsive layout with touch-friendly controls and safe-area support
- **Form validation** — Client-side validation on login, capture, alerts, and inline edits

---

## Demo accounts

| Username | Password | Role            | Access                                      |
|----------|----------|-----------------|---------------------------------------------|
| `super`  | `demo123`| Superintendent  | Dashboard, Capture, Findings, Blueprint, Alerts |
| `safety` | `demo123`| Safety Officer  | Dashboard, Capture, Findings, Blueprint, Alerts |
| `crew`   | `demo123`| Field Crew      | Dashboard, Capture, Findings                |

> These are simulated accounts. No real authentication backend exists.

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- npm (included with Node.js)

### Installation

```bash
git clone <repository-url>
cd my-app-local
npm install
```

### Development

```bash
npm run dev
```

Open the URL shown in the terminal (typically `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

---

## Project structure

```
src/
├── app/                    # Root application shell
│   └── App.jsx
├── components/
│   ├── common/             # Reusable UI (spinners, banners, markers)
│   ├── features/           # Feature screens grouped by domain
│   │   ├── alerts/
│   │   ├── blueprint/
│   │   ├── capture/
│   │   ├── dashboard/
│   │   ├── findings/
│   │   └── login/
│   └── layout/             # Header, footer, tab navigation
├── config/
│   └── constants.js        # Storage keys, demo accounts, hazard catalog
├── context/
│   └── AppContext.jsx      # Global state and data persistence
├── lib/
│   ├── storage.js          # localStorage adapter with per-user namespacing
│   ├── utils.js            # Helpers (image resize, time ago, detection sim)
│   └── validation.js       # Shared form validation rules
├── styles/
│   └── index.css           # Global styles and responsive breakpoints
└── main.jsx                # Application entry point

public/                     # Static assets (favicon, icons)
```

---

## Data & persistence

All user data is stored **locally in the browser** under per-account keys (e.g. `citewatch-super-finding:*`). Nothing is sent to a server.

| Data            | Persisted | Scope    |
|-----------------|-----------|----------|
| Login session   | Yes       | Global   |
| Findings        | Yes       | Per user |
| Offline queue   | Yes       | Per user |
| Blueprint & pins| Yes       | Per user |
| Alert log       | Yes       | Per user |
| Contact settings| Yes       | Per user |
| Active tab      | Yes       | Per user |

Use **Clear all data** in the footer to reset findings, queue, blueprint pins, and alerts for the current user.

---

## Hazard detection (simulated)

Scanning matches keywords in the user's description against a catalog of OSHA standards (e.g. `1926.501` fall protection, `1926.1053` ladders). When no keyword matches, a best-guess hazard is returned with lower confidence. This is for demonstration only — not a real vision or ML model.

---

## Tech stack

| Layer      | Choice                          |
|------------|---------------------------------|
| UI         | React 19                        |
| Build      | Vite 8                          |
| Styling    | Plain CSS (custom design tokens)|
| Storage    | Browser `localStorage`          |
| Linting    | Oxlint                          |
| Fonts      | Oswald, Inter, IBM Plex Mono    |

---

## Browser support

Works in modern evergreen browsers (Chrome, Firefox, Safari, Edge). Requires `localStorage` — private browsing modes that block storage will show a warning banner.

---

## License

Private — not licensed for public distribution unless otherwise specified.
