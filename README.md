# AegisAware – Cyber Security Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications

An academic, full-stack cybersecurity awareness and threat-triage platform designed to help students, researchers, educators, and community members inspect suspicious URLs, recognize social-engineering tactics, and follow evidence-based verification protocols.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [Project Architecture](#5-project-architecture)
6. [Project Folder Structure](#6-project-folder-structure)
7. [Installation and Setup](#7-installation-and-setup)
8. [Environment Variables](#8-environment-variables)
9. [API Endpoints](#9-api-endpoints)
10. [Security Features](#10-security-features)
11. [Current Project Status](#11-current-project-status)
12. [Future Enhancements](#12-future-enhancements)
13. [Disclaimer](#13-disclaimer)

---

## 1. Project Overview

**AegisAware** is a modular React, Node.js/Express, Firebase, and Google Gemini API web application built in incremental phases for academic cybersecurity education and threat triage.

Rather than relying on synthetic threat counters or unverified "safe/unsafe" badges, AegisAware surfaces deterministic structural, DNS, and HTTP redirect observations alongside structured AI awareness explanations—and enforces an explicit **evidence-first policy**: an absence of detected anomalies never produces a "Safe" guarantee.

---

## 2. Problem Statement

Everyday users—especially students and community members—face three widespread cyber threat vectors:

1. **Phishing & Credential Harvesting:** Deceptive links using Punycode/IDN homographs (`xn--`), `@` userinfo masking, nested subdomains, and URL shorteners delivered over SMS, email, and messaging apps.
2. **Digital Arrest & Coercive Impersonation Scams:** Fraudsters impersonating law-enforcement or regulatory officials over video or voice calls to manufacture urgency and coerce money transfers.
3. **Malicious Sideloaded Android Applications (APKs):** Trojanized `.apk` files distributed outside official app stores that abuse SMS and Accessibility permissions.

AegisAware provides a unified workspace to pre-screen and inspect suspicious links safely, follow incident-response verification checklists, and establish the foundation for upcoming scam simulations, static APK analysis, and learning modules.

---

## 3. Key Features

### Phase 1 – Cybersecurity Dashboard & Local Triage (`/` route)
- **Responsive Operations Shell:** Dark navy and charcoal interface with cyan accents, desktop sidebar, and mobile slide-over drawer.
- **Session-Accurate Readiness Banner:** Displays real activity from the current browser session (local URL pre-checks run, incident triage steps checked, and platform build phase) without fabricated statistics.
- **Client-Side Preliminary URL Structural Pre-Screen:** Parses URLs locally in the browser without fetching the target, checking for executable/local URI schemes (`javascript:`, `data:`, `vbscript:`, `file:`), `@` userinfo masking, raw IP hosts, `xn--` Punycode labels, deep subdomain nesting, non-standard ports, plain `http://`, and multi-hyphenated trust terms.
- **Interactive Incident Response Triage Protocol:** Toggleable three-step verification checklist (*Break Artificial Urgency*, *Verify via Independent Channels*, *Preserve Evidence Before Acting*).
- **Core Threat Focus Cards & Phased Roadmap:** Overview cards for Phishing, Digital Arrest Scams, and Malicious APKs, alongside module specification previews (`/digital-arrest`, `/apk-analysis`, `/learning`) for upcoming phases.

### Phase 2 – Authentication & Cloud Firestore Integration (`/profile` route)
- **Firebase Authentication (Email/Password):** Real account registration, sign-in, `onAuthStateChanged` session tracking, and sign-out using the Firebase Web SDK.
- **Backend ID Token Verification:** Express `requireAuth` middleware verifies Bearer ID tokens using the Firebase Admin SDK (`adminAuth.verifyIdToken`).
- **Academic Community Profile Persistence:** Authenticated users can read and update their profile (`displayName`, `organization`, and `role`: `student`, `researcher`, `educator`, or `community_member`) stored in Cloud Firestore under `users/{uid}`.
- **Restrictive Firestore Security Rules:** Default-deny `firestore.rules` restricting `users/{userId}` reads and validated writes to the authenticated owner while denying direct client writes to backend-managed subcollections.

### Phase 3 – Phishing & Suspicious URL Analysis Lab (`/phishing` route)
- **Server-Side Structural & Network Inspection:** Normalizes submitted URLs, evaluates structural patterns, resolves DNS A/AAAA records, and traces up to `5` HTTP redirect hops (`HEAD` with non-executing `GET` fallback on `405`/`501` and immediate response stream destruction).
- **SSRF & DNS Rebinding Guard:** Blocks private, loopback, CGNAT, link-local, and cloud metadata IPv4/IPv6 addresses, pins the validated IP per hop, and revalidates every redirect destination.
- **Gemini Contextual Awareness Debrief:** Server-side `@google/genai` Interactions API integration (`gemini-3.8-flash` default via `GEMINI_MODEL`, falling back to `gemini-3.5-flash-lite` on transient/availability errors; `geminiClient.js` also lists `gemini-4-hydrogen` as a secondary code fallback subject to API project verification, using `thinking_level: "low"` and JSON Schema `response_format`) explaining observed technical signals and optional user-pasted SMS/email context without claiming unflagged URLs are safe.
- **Per-User Scan History:** Authenticated users can optionally save inspection reports to Firestore (`users/{uid}/urlScans/{scanId}`), reload past reports, and delete their own saved records.
- **Phishing Link Anatomy Reference:** Educational cards illustrating common URL obfuscation techniques.

---

## 4. Technology Stack

| Layer | Technologies & Packages |
| :--- | :--- |
| **Frontend** | React (`^19.3.1`), Vite (`^8.4.0`), Tailwind CSS (`^4.3.5`), `@tailwindcss/vite`, React Router DOM (`^7.18.7`), Lucide React (`^1.86.0`), Firebase Web SDK (`^13.4.0`), Oxlint (`^1.94.0`) |
| **Backend** | Node.js (ESM), Express (`^4.21.2`), `@google/genai` (`^3.6.1`), Firebase Admin SDK (`^13.2.0`), Zod (`^3.24.2`), Helmet (`^8.1.0`), CORS (`^2.8.5`), `express-rate-limit` (`^7.5.0`), `dotenv` (`^16.4.7`) |
| **Authentication & Database** | Firebase Authentication (Email/Password), Cloud Firestore (Production mode with custom `firestore.rules`) |
| **AI Integration** | Google Gemini API via `@google/genai` Interactions API (`store: false`, server-side only) |

---

## 5. Project Architecture

```text
+-------------------------------+     HTTP/HTTPS + Bearer ID Token      +----------------------------------+
|     React + Vite Frontend     | ------------------------------------> |      Node.js + Express API       |
|   (frontend/, port 5173)      | <------------------------------------ |      (backend/, port 5000)       |
+---------------+---------------+            JSON Responses             +-------+------------------+-------+
                |                                                               |                  |
                | Firebase Web SDK                                              | Admin SDK        | @google/genai
                | (Email/Password Auth)                                         | (ADC / JSON)     | (Backend-only)
                v                                                               v                  v
+-------------------------------+                                       +------------------+  +------------------+
|    Firebase Authentication    |                                       | Cloud Firestore  |  |  Google Gemini   |
+-------------------------------+                                       | (users/{uid}/..) |  | Interactions API |
                                                                        +------------------+  +------------------+
```

- **Frontend (`frontend/`):** Manages client-side routing, dark-theme UI rendering, local preliminary URL syntax checks (`urlPrecheck.js`), and Firebase Authentication (`AuthContext.jsx`). Obtains Firebase ID tokens via `getIdToken()` and sends them in `Authorization: Bearer <token>` headers to protected backend endpoints.
- **Backend (`backend/`):** Applies `helmet` security headers, CORS origin filtering, rate limiting, Zod schema validation, and Firebase ID token verification (`requireAuth`). Runs SSRF-protected DNS/redirect inspection and invokes the Gemini API exclusively from the server.
- **Firebase & Firestore:** Firebase Authentication manages user accounts. Cloud Firestore stores `users/{uid}` profiles and backend-written `users/{uid}/urlScans/{scanId}` records. Direct client writes to scan, simulation, APK, and quiz subcollections are denied in `firestore.rules`.
- **Gemini Integration:** `backend/src/config/geminiClient.js` reads `GEMINI_API_KEY` from `backend/.env` and passes only sanitized inspection results and optional user-provided lure text (`store: false`, `max_output_tokens: 900`). If `GEMINI_API_KEY` is blank, deterministic inspection still runs and returns `aiSummary.available: false`.

---

## 6. Project Folder Structure

```text
cyber-awareness-platform/
├── .gitignore
├── README.md
├── firestore.rules
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       │   ├── env.js
│       │   ├── firebaseAdmin.js
│       │   └── geminiClient.js
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── errorHandler.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── healthRoutes.js
│       │   └── urlAnalysisRoutes.js
│       └── services/
│           ├── ssrfGuard.js
│           └── urlAnalysisService.js
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        │   ├── hero.png
        │   ├── react.svg
        │   └── vite.svg
        ├── components/
        │   ├── dashboard/
        │   │   ├── ArchitectureRoadmap.jsx
        │   │   ├── QuickPreCheck.jsx
        │   │   ├── ReadinessBanner.jsx
        │   │   ├── ThreatVectorCards.jsx
        │   │   └── VerificationProtocol.jsx
        │   ├── layout/
        │   │   ├── AppShell.jsx
        │   │   ├── Sidebar.jsx
        │   │   └── TopHeader.jsx
        │   ├── phishing/
        │   │   ├── PhishingAnatomyGuide.jsx
        │   │   ├── ScanHistoryList.jsx
        │   │   ├── UrlAnalysisForm.jsx
        │   │   └── UrlVerdictReport.jsx
        │   └── ui/
        │       ├── SectionCard.jsx
        │       └── StatusBadge.jsx
        ├── config/
        │   ├── firebase.js
        │   ├── icons.js
        │   └── navigation.js
        ├── context/
        │   ├── AuthContext.jsx
        │   └── useAuth.js
        ├── data/
        │   └── dashboardKnowledge.js
        ├── pages/
        │   ├── DashboardPage.jsx
        │   ├── ModulePreviewPage.jsx
        │   ├── NotFoundPage.jsx
        │   ├── PhishingLabPage.jsx
        │   └── ProfileAuthPage.jsx
        └── utils/
            ├── apiClient.js
            └── urlPrecheck.js
```

---

## 7. Installation and Setup

### Prerequisites
- **Node.js** (v20+ recommended; developed on Node.js v26) and **npm**
- A **Firebase project** with:
  - Email/Password sign-in enabled in **Firebase Authentication**
  - **Cloud Firestore** created in Production mode
  - A registered Web App for client SDK configuration
  - A downloaded **Firebase Admin SDK service account JSON file** stored **outside** this repository
- *(Optional for AI debriefs)* A **Google Gemini API key**

### 1. Clone the Repository

```bash
git clone https://github.com/murgeshgp-ai/AegisAware.git
cd AegisAware
```

### 2. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure Environment Files

Create untracked `.env` files from the provided templates (see [Environment Variables](#8-environment-variables)):

```bash
# macOS / Linux (Git Bash)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

```powershell
# Windows PowerShell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Fill in `GOOGLE_APPLICATION_CREDENTIALS` (and optionally `GEMINI_API_KEY`) in `backend/.env`, and your Firebase Web App values in `frontend/.env`.

### 4. Publish Firestore Security Rules

Copy the contents of `firestore.rules` into **Firebase Console → Firestore Database → Rules** and publish them (or deploy via `firebase deploy --only firestore:rules` if Firebase CLI is configured).

### 5. Run the Application

Start the backend and frontend servers in separate terminals:

```bash
# Terminal 1 — Start Express backend (http://localhost:5000)
npm --prefix backend run dev
# Or without watch mode:
npm --prefix backend start
```

```bash
# Terminal 2 — Start Vite frontend (http://localhost:5173)
npm --prefix frontend run dev
```

### 6. Lint and Production Build (Frontend)

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

---

## 8. Environment Variables

Both `backend/.env` and `frontend/.env` are excluded by `.gitignore`. Never commit real credentials or store service account JSON files inside the repository.

### Backend (`backend/.env` — template in `backend/.env.example`)

| Variable | Required | Default / Example | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Port for the Express API server |
| `NODE_ENV` | No | `development` | Runtime environment (`development`, `test`, `production`) |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin for CORS (no trailing slash) |
| `FIREBASE_PROJECT_ID` | No | `aegisaware` | Firebase project ID passed to Firebase Admin SDK |
| `GOOGLE_APPLICATION_CREDENTIALS` | Yes (for Auth/Firestore) | `C:/path/outside/project/service-account.json` | Absolute path to your Firebase Admin service account JSON file stored **outside** the repository |
| `GEMINI_API_KEY` | Optional | *(blank)* | Server-side Google Gemini API key; when blank, deterministic inspection runs without AI debriefs |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` | Preferred Gemini model for `interactions.create` |

### Frontend (`frontend/.env` — template in `frontend/.env.example`)

| Variable | Required | Default / Example | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `http://localhost:5000` | Base URL of the Express backend |
| `VITE_FIREBASE_API_KEY` | Yes | *(from Firebase Console)* | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | `<project-id>.firebaseapp.com` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Yes | `aegisaware` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional | `<project-id>.firebasestorage.app` | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | *(from Firebase Console)* | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Yes | *(from Firebase Console)* | Firebase Web App ID |

---

## 9. API Endpoints

All `/api` routes are subject to an in-memory global rate limiter (`150` requests per `15` minutes per IP). Protected routes require an `Authorization: Bearer <firebase-id-token>` header verified by `requireAuth`.

| Method | Endpoint | Auth Required | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Global (`150 / 15m`) | Returns server status, current phase (`3`), and boolean `firebaseAdminConfigured` and `geminiConfigured` flags |
| `GET` | `/api/auth/me` | Yes (`Bearer` token) | Global (`150 / 15m`) | Returns verified Firebase token claims (`uid`, `email`, `emailVerified`, `name`) and the `users/{uid}` Firestore profile |
| `PUT` | `/api/auth/profile` | Yes (`Bearer` token) | Global (`150 / 15m`) | Validates `displayName`, `organization`, and `role` with Zod and upserts `users/{uid}` in Firestore |
| `POST` | `/api/url-analysis/analyze` | Yes (`Bearer` token) | Global + route (`30 / 15m`) | Validates `{ url, contextText?, saveToHistory? }`, runs SSRF-guarded URL/DNS/redirect inspection and optional Gemini debrief, and optionally saves to `users/{uid}/urlScans` |
| `GET` | `/api/url-analysis/history` | Yes (`Bearer` token) | Global (`150 / 15m`) | Returns up to `20` recent saved scans from `users/{uid}/urlScans` ordered by `createdAt desc` |
| `DELETE` | `/api/url-analysis/history/:scanId` | Yes (`Bearer` token) | Global (`150 / 15m`) | Deletes a specific saved scan under `users/{uid}/urlScans/{scanId}` after confirming existence under the caller's UID |

---

## 10. Security Features

- **Firebase ID Token Verification (`backend/src/middleware/authMiddleware.js`):** Protected backend routes require a valid Firebase ID token verified via `adminAuth.verifyIdToken(idToken)` (verifies signature, project audience, and expiry; token-revocation lookups are not enabled). No mock authentication fallback exists.
- **Server-Side Secret Isolation:** `GEMINI_API_KEY` and `GOOGLE_APPLICATION_CREDENTIALS` remain exclusively on the backend in `backend/.env` and are never sent to the browser.
- **SSRF & DNS Rebinding Protections (`backend/src/services/ssrfGuard.js` & `urlAnalysisService.js`):**
  - Rejects dangerous non-web schemes (`javascript:`, `data:`, `vbscript:`, `file:`, `blob:`) as high-risk before any DNS lookup; rejects other non-HTTP(S) protocols with HTTP `400`.
  - Blocks internal/metadata hostnames (`localhost`, `localhost.localdomain`, `metadata`, `metadata.google.internal`, `metadata.goog`, `instance-data`, and `*.localhost`, `*.local`, `*.internal`, `*.arpa`).
  - Validates IPv4/IPv6 literals and all resolved `dns.lookup(..., { all: true })` records against unspecified, loopback, RFC1918 private, CGNAT (`100.64.0.0/10`), link-local/cloud metadata (`169.254.0.0/16`, `fc00::/7` including `fd00:ec2::254`), IPv4-mapped/compatible IPv6 (`::ffff:0:0/96`, `::/96`), NAT64 (`64:ff9b::/96`), 6to4 (`2002::/16`), Teredo (`2001::/32`), documentation, and multicast ranges.
  - Prevents DNS rebinding during the HTTP probe by pinning the validated IP in a custom `lookup` function passed to Node `http`/`https` requests and rechecking `socket.remoteAddress` on connect.
  - Traces redirects manually up to `5` hops (`5000ms` timeout per hop), revalidating scheme, hostname, and resolved IPs at every hop, and immediately destroys HTTP response bodies without executing HTML or scripts.
  - **Inspection Scope Boundary:** The URL analyzer does not execute JavaScript in a headless browser, query external blocklists/WHOIS databases, or perform TLS certificate revocation checks.
- **Validation, Headers & Rate Limiting:** Validates inputs with Zod (`2048`-char URL cap, `1500`-char context cap), applies `helmet` headers, caps JSON request bodies at `100kb`, restricts CORS to `CORS_ORIGIN`, and applies in-memory `express-rate-limit` policies (`150 / 15m` globally, `30 / 15m` on `/api/url-analysis/analyze`).
- **Cloud Firestore Security Rules (`firestore.rules`):**
  - Default-deny (`allow read, write: if false;`) on unmatched paths.
  - Owner-only `read`, `create`, and `update` on `users/{userId}` with strict field allowlisting (`hasOnly`), string length bounds, `role` enum validation, immutable `uid`/`email`/`createdAt`, and `delete` denied.
  - Owner-only `read` and client `write: if false` on `urlScans`, `simulationAttempts`, `apkAnalyses`, and `quizAttempts` subcollections (backend Admin SDK writes bypass client rules by design).

---

## 11. Current Project Status

| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 1** | React + Vite setup, dark cybersecurity UI, responsive dashboard, client-side URL structural pre-screen, incident triage checklist | **Completed** |
| **Phase 2** | Node.js + Express backend, Firebase Auth (Email/Password), ID token middleware, Cloud Firestore profile storage, restrictive `firestore.rules` | **Completed** |
| **Phase 3** | Phishing & URL Analysis Lab: SSRF-safe DNS/redirect tracing, Gemini structured contextual debrief, per-user Firestore scan history | **Completed** |
| **Phase 4** | Digital Arrest Scam Awareness & Interactive Simulations | Planned |
| **Phase 5** | Static Malicious Application & APK Security Analysis | Planned |
| **Phase 6** | Cybersecurity Learning Centre, Scored Quizzes & End-to-End Hardening | Planned |

---

## 12. Future Enhancements

The following capabilities are **planned (not yet implemented)** and currently appear as specification preview pages in the navigation:

- **Phase 4 – Digital Arrest Scam Simulator (`/digital-arrest`):** Branching interactive call/video coercion scenarios highlighting fake warrants, artificial urgency, and isolation tactics, paired with Gemini debriefing and official helpline verification checklists.
- **Phase 5 – Static APK Security Analysis (`/apk-analysis`):** Strictly non-executing static inspection of uploaded `.apk` archives (ZIP magic-byte validation, SHA-256 hashing, `AndroidManifest.xml` high-risk permission combinations, and signing certificate metadata without installing or running binaries).
- **Phase 6 – Learning Centre & Quizzes (`/learning`):** Topic-based awareness curriculum and server-scored quizzes persisted per user in Cloud Firestore.

---

## 13. Disclaimer

> **Important Notice:** AegisAware is an academic cybersecurity awareness and threat-triage platform. Client-side structural checks, server-side DNS/redirect traces, and Gemini AI explanations are **educational and diagnostic aids only**—they do not perform full sandbox detonation, exhaustive threat-intelligence lookups, or real-time malware scanning.
>
> **Absence of flagged indicators never guarantees that a URL, message, or website is safe.** When no anomalies are observed, AegisAware explicitly reports **`Unverified — Insufficient Evidence (Not Guaranteed Safe)`**. Always verify domains independently through official applications or trusted public channels before entering credentials, installing software, or authorizing financial transactions.
