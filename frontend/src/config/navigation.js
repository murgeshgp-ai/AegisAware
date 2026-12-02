export const PLATFORM_INFO = {
  name: 'AegisAware',
  subtitle: 'Academic Threat Awareness & Triage Lab',
  phaseLabel: 'Phase 3 · Phishing Lab',
};

export const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/',
    icon: 'LayoutDashboard',
    status: 'active',
    phase: 'Phase 1',
    summary: 'Operational overview, preliminary URL structural check, and response protocols.',
  },
  {
    id: 'phishing',
    label: 'Phishing & URL Lab',
    path: '/phishing',
    icon: 'GlobeLock',
    status: 'active',
    phase: 'Phase 3',
    summary: 'Multi-signal URL parsing, redirect inspection, domain age/DNS checks, and Gemini phishing reasoning.',
    plannedCapabilities: [
      'Server-side URL normalization, punycode/IDN homograph checks, and DNS/WHOIS metadata lookup',
      'Safe non-interactive HTTP header & redirect-chain inspection (no headless execution of untrusted scripts)',
      'Gemini API contextual explanation of social engineering lures and brand impersonation cues',
      'Strict evidence-gated verdicts: never marks a URL safe without verified multi-source corroboration',
    ],
    securityControls: [
      'SSRF protection blocking private/loopback IP ranges on backend fetchers',
      'Backend-only Gemini API key isolation via environment variables',
    ],
  },
  {
    id: 'digital-arrest',
    label: 'Digital Arrest Scams',
    path: '/digital-arrest',
    icon: 'ShieldAlert',
    status: 'planned',
    phase: 'Phase 4',
    summary: 'Interactive call/video coercion simulations, red-flag identification, and emergency verification scripts.',
    plannedCapabilities: [
      'Branching interactive scenarios modeled on real law-enforcement impersonation tactics',
      'Real-time decision feedback highlighting urgency, secrecy, and coerced transfer red flags',
      'Gemini-assisted scenario debriefing tailored to user choices',
      'Official reporting & verification reference directory (Cybercrime Helpline 1930 / portal checklists)',
    ],
    securityControls: [
      'Structured prompt guardrails preventing generation of actionable scam scripts for misuse',
      'User scenario progress persisted per authenticated session in Firestore',
    ],
  },
  {
    id: 'apk-analysis',
    label: 'APK Security Analysis',
    path: '/apk-analysis',
    icon: 'FileSearch',
    status: 'planned',
    phase: 'Phase 5',
    summary: 'Static Android package inspection (manifest, permissions, hashes, certificates) without executing binaries.',
    plannedCapabilities: [
      'Strict static-only ZIP/AndroidManifest.xml inspection in memory or quarantined temp storage',
      'Cryptographic SHA-256 hashing and signing certificate metadata extraction',
      'High-risk permission combination flagging (e.g., READ_SMS + BIND_ACCESSIBILITY_SERVICE + SYSTEM_ALERT_WINDOW)',
      'Clear "Insufficient Evidence" state when static checks find no known bad indicators',
    ],
    securityControls: [
      'Zero binary execution: uploaded APKs are never installed, emulated, or invoked',
      'File size caps, magic-byte validation (PK header), and automatic temp-file cleanup',
    ],
  },
  {
    id: 'learning',
    label: 'Learning & Quizzes',
    path: '/learning',
    icon: 'GraduationCap',
    status: 'planned',
    phase: 'Phase 6',
    summary: 'Structured cybersecurity awareness modules, diagnostic quizzes, and knowledge retention tracking.',
    plannedCapabilities: [
      'Topic-by-topic curriculum covering Phishing, Digital Arrest Coercion, and Mobile Malware Hygiene',
      'Scenario-based multiple-choice quizzes with immediate technical rationales',
      'Firestore-backed completion progress and score history per learner',
    ],
    securityControls: [
      'Server-validated quiz scoring and strict Firestore per-user read/write rules',
    ],
  },
  {
    id: 'profile',
    label: 'Profile & Account',
    path: '/profile',
    icon: 'UserCheck',
    status: 'active',
    phase: 'Phase 2',
    summary: 'Firebase Authentication, personal scan/quiz history, and privacy-respecting account controls.',
    plannedCapabilities: [
      'Email/password and OAuth sign-in powered by Firebase Authentication',
      'Personal history of saved URL assessments, simulation completions, and quiz scores',
      'Role-aware academic community profile settings',
    ],
    securityControls: [
      'Firebase ID token verification middleware on Express API routes',
      'Least-privilege Cloud Firestore Security Rules scoped to request.auth.uid',
    ],
  },
];
