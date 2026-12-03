# AegisAware – Cyber Security Threat Detection & Awareness Platform

An academic, full-stack cybersecurity threat detection, triage, and awareness platform covering **Phishing & Suspicious URLs**, **Social Engineering & Digital Arrest Scams**, and **Static Android APK Security Analysis**.

---

## Table of Contents

1. [Project Overview & Objectives](#1-project-overview--objectives)
2. [Active Platform Modules](#2-active-platform-modules)
3. [Social Engineering & Scam Analysis Capabilities](#3-social-engineering--scam-analysis-capabilities)
4. [APK Security Analysis Capabilities & Limitations](#4-apk-security-analysis-capabilities--limitations)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture & Project Structure](#6-system-architecture--project-structure)
7. [API Endpoints](#7-api-endpoints)
8. [Installation & Local Development](#8-installation--local-development)
9. [Environment Variables](#9-environment-variables)
10. [Security Controls](#10-security-controls)
11. [Testing Commands & Verified Results](#11-testing-commands--verified-results)
12. [Known Limitations & Future Improvements](#12-known-limitations--future-improvements)
13. [Disclaimer](#13-disclaimer)

---

## 1. Project Overview & Objectives

**AegisAware** is a full-stack cybersecurity web application built with React, Vite, Tailwind CSS, Node.js, Express, Firebase Authentication, Cloud Firestore, and the Google Gemini API.

### Project Objectives
- Provide an accessible, practical threat-triage workspace for students, faculty, and community members facing phishing links, coercive impersonation scams, and suspicious Android `.apk` packages.
- Combine deterministic technical inspection (URL/DNS/redirect checks, scam-pattern detection, and non-executing static APK manifest/permission parsing) with server-side AI explanations.
- Enforce an **evidence-first analysis policy**: AegisAware distinguishes observed evidence from heuristic warnings, never fabricates security metrics, and never claims an unflagged URL, message, or APK is guaranteed safe.

---

## 2. Active Platform Modules

All five core modules (Phases 1–5) are implemented and active:

| Module | Route | Phase | Summary |
| :--- | :--- | :--- | :--- |
| **Dashboard** | `/` | Phase 1 | Operations overview, session-accurate metrics, client-side preliminary URL structural pre-screen, interactive incident triage checklist, threat focus cards, and build roadmap |
| **Profile & Account** | `/profile` | Phase 2 | Firebase Email/Password authentication, backend ID token verification check, and Cloud Firestore academic profile management (`users/{uid}`) |
| **Phishing & URL Lab** | `/phishing` | Phase 3 | SSRF-guarded URL normalization, DNS resolution, manual HTTP redirect tracing (max `5` hops), Gemini contextual debrief, phishing link anatomy guide, and per-user Firestore scan history |
| **Social Engineering & Scam Analysis** | `/social-engineering` | Phase 4 | Multi-channel scam & coercion analysis for digital arrest scams, authority impersonation, banking/OTP fraud, and WhatsApp/phishing messages with Gemini debrief and Firestore history |
| **APK Security Analysis** | `/apk-analysis` | Phase 5 | Non-executing static `.apk` inspection extracting `AndroidManifest.xml` metadata, permissions, SHA-256/MD5 hashes, and structural risk indicators with Firestore history |

*(Note: `/digital-arrest` automatically redirects to `/social-engineering` for backwards compatibility.)*

---

## 3. Social Engineering & Scam Analysis Capabilities

Implemented in [socialEngineeringService.js](backend/src/services/socialEngineeringService.js), [socialEngineeringRoutes.js](backend/src/routes/socialEngineeringRoutes.js), and [SocialEngineeringPage.jsx](frontend/src/pages/SocialEngineeringPage.jsx):

- **Supported Channels:** `whatsapp`, `sms`, `email`, `call_transcript`, and `other` (`10`–`4000` characters).
- **Threat Categories Detected:**
  1. **Digital Arrest & Virtual Custody:** Detects coercive video-call/Skype custody demands, isolation tactics, and "digital arrest" threats.
  2. **Fake Authority Impersonation:** Flags impersonation of CBI, NCB, ED, Cyber Cell, Crime Branch, TRAI, Customs, Income Tax, or courts, as well as fake FIRs, non-bailable warrants, and parcel-seizure stories.
  3. **OTP & Credential Theft:** Detects requests for OTPs, MPINs, UPI PINs, CVVs, or remote-access tools (`AnyDesk`, `TeamViewer`, `QuickSupport`, `RustDesk`).
  4. **Financial Coercion & Banking Fraud:** Flags "safe/RBI/audit account" transfers, escrow/clearance fees, KYC suspension threats, and lottery/refund lures.
  5. **Urgency & Secrecy Pressure:** Flags artificial countdowns (`within 2 hours`, `final warning`) and secrecy demands.
  6. **Embedded Link Extraction:** Extracts URLs found in the message and inspects their structure (plain HTTP, raw IP hosts, `@` userinfo masking, `xn--` Punycode, URL shorteners) with one-click navigation to `/phishing`.
- **Evidence Distinction & AI Context:** Findings explicitly separate `detected_evidence` from `heuristic_warning`. When `GEMINI_API_KEY` is configured, `explainSocialEngineeringMessage` returns a structured summary, impersonation analysis, manipulation tactics, and safe actions.
- **Authenticated History:** Users can save, view, and delete reports under `users/{uid}/socialEngineeringAnalyses/{analysisId}`.

---

## 4. APK Security Analysis Capabilities & Limitations

Implemented in [apkAnalysisService.js](backend/src/services/apkAnalysisService.js), [apkBinaryXmlParser.js](backend/src/services/apkBinaryXmlParser.js), [apkPermissionsCatalog.js](backend/src/services/apkPermissionsCatalog.js), [apkAnalysisRoutes.js](backend/src/routes/apkAnalysisRoutes.js), and [ApkAnalysisPage.jsx](frontend/src/pages/ApkAnalysisPage.jsx):

### Capabilities
- **Strict Upload Validation:** Accepts `.apk` files up to `20 MB` strictly in memory (`multer.memoryStorage()`), verifying `PK` ZIP magic bytes (`0x50 0x4B 0x03 0x04`), entry count limits (`6000`), uncompressed size limits (`120 MB`), and manifest size limits (`5 MB`).
- **Cryptographic & Archive Inspection:** Computes `SHA-256` and `MD5` digests, counts `classes*.dex` files, lists native `.so` ABIs under `lib/`, lists v1 signature files under `META-INF/`, flags Zip-Slip path traversal entries (`../`), and flags embedded executables/APKs/DEX payloads inside `assets/` or `res/raw/`.
- **Binary `AndroidManifest.xml` Parsing (AXML):** Pure-JavaScript static parser extracting `packageName`, `applicationLabel`, `versionName`, `versionCode`, `minSdkVersion`, `targetSdkVersion`, `debuggable`, `allowBackup`, `usesCleartextTraffic`, exported components (`android:exported="true"`), and declared `<uses-permission>` entries.
- **Dangerous Permission & Combination Analysis:** Evaluates permissions against a security catalog (`BIND_ACCESSIBILITY_SERVICE`, `READ_SMS`, `RECEIVE_SMS`, `SEND_SMS`, `SYSTEM_ALERT_WINDOW`, `REQUEST_INSTALL_PACKAGES`, `BIND_DEVICE_ADMIN`, location, microphone, camera, contacts, storage) and flags high-risk combinations (such as `Accessibility + SMS/Overlay` and `SMS + Overlay`).
- **Zero Binary Execution:** Uploaded APKs are never written to execution directories, installed, or run.

### Limitations
- Static inspection only: DEX bytecode is **not** decompiled or executed in a dynamic sandbox, so obfuscated runtime payloads or dynamic network C2 calls cannot be observed.
- Parses v1 `META-INF/` signature presence (`*.RSA`, `*.DSA`, `*.EC`, `*.SF`), not APK Signature Scheme v2/v3 ZIP Signing Block X.509 certificate chains.
- Does not parse `resources.arsc`; when `android:label` points to a compiled resource ID (`@0x...`), the report honestly marks it as unresolved (`Unavailable / Resource Ref`) instead of guessing.
- Clean static results return `unverified_static_only` (`No High-Risk Static Indicators — Unverified`) and never claim an APK is completely safe.

---

## 5. Technology Stack

| Layer | Technologies & Versions |
| :--- | :--- |
| **Frontend** | React (`^19.3.1`), Vite (`^8.4.0`), Tailwind CSS (`^4.3.5`), `@tailwindcss/vite`, React Router DOM (`^7.18.7`), Lucide React (`^1.86.0`), Firebase Web SDK (`^13.4.0`), Oxlint (`^1.94.0`) |
| **Backend** | Node.js (`>=20.0.0`, ESM), Express (`^4.21.2`), `@google/genai` (`^3.6.1`), Firebase Admin SDK (`^13.2.0`), Multer (`^2.5.0`), AdmZip (`^0.6.1`), Zod (`^3.24.2`), Helmet (`^8.1.0`), CORS (`^2.8.5`), `express-rate-limit` (`^7.5.0`), `dotenv` (`^16.4.7`) |
| **Authentication & Database** | Firebase Authentication (Email/Password), Cloud Firestore (Production mode with default-deny `firestore.rules`) |
| **AI Integration** | Google Gemini API via `@google/genai` Interactions API (`store: false`, server-side only) |
| **Deployment Config** | Vercel (`frontend/vercel.json`) and Render (`render.yaml`) |

---

## 6. System Architecture & Project Structure

```text
+-------------------------------+     HTTP/HTTPS + Bearer ID Token      +----------------------------------+
|     React + Vite Frontend     | ------------------------------------> |      Node.js + Express API       |
|   (frontend/, port 5173)      | <------------------------------------ |      (backend/, port 5000)       |
+---------------+---------------+            JSON Responses             +---+------------------+-----------+
                |                                                           |                  |
                | Firebase Web SDK                                          | Admin SDK        | @google/genai
                | (Email/Password Auth)                                     | (ADC / Cert)     | (Backend-only)
                v                                                           v                  v
+-------------------------------+                                   +---------------+  +------------------+
|    Firebase Authentication    |                                   |Cloud Firestore|  |  Google Gemini   |
+-------------------------------+                                   |(users/{uid}/.)|  | Interactions API |
                                                                    +---------------+  +------------------+
```

```text
cyber-awareness-platform/
├── .gitignore
├── README.md
├── firestore.rules
├── render.yaml
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── tests/
│   │   └── phase4And5.test.js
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
│       │   ├── apkAnalysisRoutes.js
│       │   ├── authRoutes.js
│       │   ├── healthRoutes.js
│       │   ├── socialEngineeringRoutes.js
│       │   └── urlAnalysisRoutes.js
│       ├── services/
│       │   ├── apkAnalysisService.js
│       │   ├── apkBinaryXmlParser.js
│       │   ├── apkPermissionsCatalog.js
│       │   ├── socialEngineeringService.js
│       │   ├── ssrfGuard.js
│       │   └── urlAnalysisService.js
│       └── utils/
│           └── firestoreHelpers.js
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── .oxlintrc.json
    ├── README.md
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vercel.json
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
        │   ├── apk/
        │   │   ├── ApkHistoryList.jsx
        │   │   ├── ApkReportView.jsx
        │   │   └── ApkUploadForm.jsx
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
        │   ├── socialEngineering/
        │   │   ├── ScamHistoryList.jsx
        │   │   ├── ScamMessageForm.jsx
        │   │   ├── ScamTacticsGuide.jsx
        │   │   └── ScamVerdictReport.jsx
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
        │   ├── ApkAnalysisPage.jsx
        │   ├── DashboardPage.jsx
        │   ├── ModulePreviewPage.jsx
        │   ├── NotFoundPage.jsx
        │   ├── PhishingLabPage.jsx
        │   ├── ProfileAuthPage.jsx
        │   └── SocialEngineeringPage.jsx
        └── utils/
            ├── apiClient.js
            └── urlPrecheck.js
```

---

## 7. API Endpoints

All `/api` routes enforce an in-memory global rate limiter (`150` requests per `15` minutes per IP). Protected routes require `Authorization: Bearer <firebase-id-token>` verified by `requireAuth`.

| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | No | Global (`150 / 15m`) | Service health, `phase: 5`, and boolean `firebaseAdminConfigured` / `geminiConfigured` status |
| `GET` | `/api/auth/me` | Yes | Global (`150 / 15m`) | Returns verified Firebase token claims and `users/{uid}` Firestore profile |
| `PUT` | `/api/auth/profile` | Yes | Global (`150 / 15m`) | Validates `displayName`, `organization`, and `role` via Zod and updates `users/{uid}` |
| `POST` | `/api/url-analysis/analyze` | Yes | Global + `30 / 15m` | Runs SSRF-safe URL/DNS/redirect inspection + optional Gemini debrief and optionally saves to `users/{uid}/urlScans` |
| `GET` | `/api/url-analysis/history` | Yes | Global (`150 / 15m`) | Lists up to `20` saved URL scans for `req.user.uid` |
| `DELETE` | `/api/url-analysis/history/:scanId` | Yes | Global (`150 / 15m`) | Deletes a URL scan owned by `req.user.uid` |
| `POST` | `/api/social-engineering/analyze` | Yes | Global + `30 / 15m` | Runs scam/impersonation/OTP detection + optional Gemini debrief and optionally saves to `users/{uid}/socialEngineeringAnalyses` |
| `GET` | `/api/social-engineering/history` | Yes | Global (`150 / 15m`) | Lists up to `20` saved scam analyses for `req.user.uid` |
| `DELETE` | `/api/social-engineering/history/:analysisId` | Yes | Global (`150 / 15m`) | Deletes a scam analysis owned by `req.user.uid` |
| `POST` | `/api/apk-analysis/analyze` | Yes | Global + `15 / 15m` | Accepts `multipart/form-data` (`apk` field, max `20 MB`), performs static APK inspection, and optionally saves to `users/{uid}/apkAnalyses` |
| `GET` | `/api/apk-analysis/history` | Yes | Global (`150 / 15m`) | Lists up to `20` saved APK reports for `req.user.uid` |
| `DELETE` | `/api/apk-analysis/history/:analysisId` | Yes | Global (`150 / 15m`) | Deletes an APK report owned by `req.user.uid` |

---

## 8. Installation & Local Development

### Prerequisites
- **Node.js** `>=20.0.0` and **npm**
- A **Firebase project** with Email/Password Authentication enabled, Cloud Firestore in Production mode, Web App config, and an Admin SDK service account JSON stored **outside** the repository
- *(Optional)* A **Google Gemini API key**

### Setup Steps

```bash
# 1. Clone repository
git clone https://github.com/murgeshgp-ai/AegisAware.git
cd AegisAware

# 2. Install dependencies
npm --prefix backend install
npm --prefix frontend install
```

```bash
# 3. Create environment files (macOS / Linux / Git Bash)
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

```powershell
# 3. Create environment files (Windows PowerShell)
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

4. Publish `firestore.rules` in **Firebase Console → Firestore Database → Rules**.
5. Start backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
npm --prefix backend run dev
```

```bash
# Terminal 2 — Frontend (http://localhost:5173)
npm --prefix frontend run dev
```

---

## 9. Environment Variables

Both `backend/.env` and `frontend/.env` are ignored by `.gitignore`. Never commit secrets or place service account JSON files inside the repository.

### Backend (`backend/.env` — from `backend/.env.example`)

| Variable | Required | Default / Example | Description |
| :--- | :--- | :--- | :--- |
| `PORT` | No | `5000` | Express server port |
| `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Comma-separated allowed `http(s)` origins |
| `FIREBASE_PROJECT_ID` | No | `aegisaware` | Firebase project ID |
| `GOOGLE_APPLICATION_CREDENTIALS` | Yes (local / secret file) | `C:/path/outside/project/service-account.json` | Absolute path to Firebase Admin JSON outside repo |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Alternative (PaaS) | *(blank)* | Raw JSON credentials string for PaaS deployments (e.g., Render) |
| `GEMINI_API_KEY` | Optional | *(blank)* | Server-side Gemini API key; deterministic analysis still runs if blank |
| `GEMINI_MODEL` | No | `gemini-3.8-flash` | Preferred Gemini model (with `gemini-3.5-flash-lite` fallback) |

### Frontend (`frontend/.env` — from `frontend/.env.example`)

| Variable | Required | Default / Example | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | No | `http://localhost:5000` | Backend API base URL |
| `VITE_FIREBASE_API_KEY` | Yes | *(from Firebase Console)* | Firebase Web App API key |
| `VITE_FIREBASE_AUTH_DOMAIN` | Yes | `<project-id>.firebaseapp.com` | Firebase Auth domain |
| `VITE_FIREBASE_PROJECT_ID` | Yes | `aegisaware` | Firebase project ID |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional | `<project-id>.firebasestorage.app` | Firebase Storage bucket |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional | *(from Firebase Console)* | Firebase Cloud Messaging sender ID |
| `VITE_FIREBASE_APP_ID` | Yes | *(from Firebase Console)* | Firebase Web App ID |

---

## 10. Security Controls

- **Authentication & Authorization:** Protected API endpoints enforce `requireAuth` (`adminAuth.verifyIdToken(idToken)`) and scope all Firestore reads, writes, and deletes strictly to `req.user.uid`.
- **Server-Side Secret Isolation:** `GEMINI_API_KEY` and Firebase Admin credentials never leave the backend.
- **SSRF & DNS Rebinding Protection (`ssrfGuard.js` & `urlAnalysisService.js`):** Blocks dangerous URI schemes (`javascript:`, `data:`, `vbscript:`, `file:`, `blob:`), internal/metadata hostnames, and private/loopback/CGNAT/link-local/metadata IPv4 and IPv6 ranges; pins resolved IPs per hop to prevent DNS rebinding; revalidates up to `5` redirect hops with `5000ms` timeouts and immediate response body disposal.
- **Safe APK Upload & Parsing (`apkAnalysisRoutes.js` & `apkAnalysisService.js`):** Buffers uploads strictly in memory (`20 MB` max), enforces `.apk` extension and `PK` magic bytes, blocks Zip-Slip (`../`) entries, enforces decompression caps (`6000` entries / `120 MB`), and never executes uploaded files.
- **HTTP Hardening & Rate Limiting:** Uses `helmet`, restricted `CORS_ORIGIN`, `100kb` JSON body cap, `app.set('trust proxy', 1)`, Zod schema validation, and tiered rate limiters (`150 / 15m` globally, `30 / 15m` on URL/scam analysis, `15 / 15m` on APK uploads).
- **Cloud Firestore Rules (`firestore.rules`):** Default-deny baseline (`allow read, write: if false;`), owner-only validated access on `users/{userId}`, and owner-only read / client `write: if false` on `urlScans`, `socialEngineeringAnalyses`, `apkAnalyses`, `simulationAttempts`, and `quizAttempts`.

---

## 11. Testing Commands & Verified Results

### Commands

```bash
# Backend unit, security, and API integration tests
npm --prefix backend test

# Frontend lint and production build
npm --prefix frontend run lint
npm --prefix frontend run build
```

### Verified Results
- **Backend Automated Test Suite (`npm --prefix backend test`):** **9 / 9 passed** (`0` failed, `0` skipped) covering Phase 4 scam/digital-arrest/OTP/benign detection, Phase 5 binary AXML parsing, permission-combo detection, invalid magic-byte/empty-file rejection, embedded payload & traversal checks, SSRF regression, and unauthenticated `401` enforcement across all protected routes.
- **Frontend Lint (`npm --prefix frontend run lint`):** Passed via `oxlint` with **0 warnings and 0 errors** across `39` files.
- **Frontend Production Build (`npm --prefix frontend run build`):** Passed via `vite build` in `1.11s`.
- **Live Authenticated E2E Check:** Verified live `http://localhost:5000` and `http://localhost:5173/` with temporary Firebase users across `/api/health`, `/api/auth/me`, `/api/url-analysis/*`, `/api/social-engineering/*` (with live Gemini response), and multipart `/api/apk-analysis/*`, including cross-user isolation (`404` on cross-UID delete) and browser rendering checks across desktop (`1280x800`) and mobile (`390x844`) viewports.

---

## 12. Known Limitations & Future Improvements

### Known Limitations
- **APK Dynamic/Bytecode Coverage:** Static inspection only; obfuscated DEX code, native `.so` logic, and runtime network calls are not evaluated.
- **APK v2/v3 Signing & `resources.arsc`:** V2/v3 ZIP Signing Block certificates and compiled string-table label references (`@0x...`) are not decoded.
- **In-Memory Rate Limiting:** `express-rate-limit` uses default per-process memory storage rather than a distributed store.
- **URL Inspection Scope:** Does not run headless browser detonation, WHOIS domain-age queries, or external commercial threat-intelligence feed lookups.

### Future Improvements
- Add `resources.arsc` label decoding and APK Signature Scheme v2/v3 certificate extraction.
- Integrate external threat-intelligence feeds (e.g., Safe Browsing / URLhaus / WHOIS age) alongside local SSRF-safe checks.
- Add Redis-backed distributed rate limiting for multi-instance production scaling.

---

## 13. Disclaimer

> **Important Notice:** AegisAware is an academic cybersecurity threat-triage and awareness platform. URL checks, social-engineering analysis, and static APK inspection are **diagnostic and educational aids only** and do not replace dynamic sandboxing, endpoint protection, or manual verification.
>
> **Absence of flagged indicators never guarantees a URL, message, caller, or APK is safe.** Always verify links, callers, and applications independently through official portals, banks, or verified app stores before sharing credentials, transferring funds, or installing software.
