export const PLATFORM_INFO = {
  name: 'AegisAware',
  subtitle: 'Cybersecurity Threat Detection & Analysis Lab',
  phaseLabel: 'Phases 1–5 · All Modules Active',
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
      'Server-side URL normalization, punycode/IDN homograph checks, and DNS lookup',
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
    id: 'social-engineering',
    label: 'Social Engineering & Scam Analysis',
    path: '/social-engineering',
    icon: 'ShieldAlert',
    status: 'active',
    phase: 'Phase 4',
    summary:
      'Threat analysis and interactive scenarios covering digital arrest scams, fake authority impersonation, banking and financial fraud messages, OTP theft attempts, suspicious WhatsApp and phishing messages, and social engineering tactics.',
    plannedCapabilities: [
      'Interactive scenario analysis for digital arrest scams and fake law-enforcement or regulatory authority impersonation',
      'Red-flag breakdown for banking/financial fraud alerts, KYC lures, and OTP theft attempts',
      'Structured social engineering tactic analysis for suspicious WhatsApp messages and phishing texts',
      'Gemini-assisted contextual debriefing and official reporting verification checklists (e.g., Cybercrime Helpline 1930)',
    ],
    securityControls: [
      'Structured prompt guardrails preventing generation of actionable scam scripts for misuse',
      'Analysis records and scenario outcomes persisted per authenticated user UID in Firestore',
    ],
  },
  {
    id: 'apk-analysis',
    label: 'APK Security Analysis',
    path: '/apk-analysis',
    icon: 'FileSearch',
    status: 'active',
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
    id: 'profile',
    label: 'Profile & Account',
    path: '/profile',
    icon: 'UserCheck',
    status: 'active',
    phase: 'Phase 2',
    summary: 'Firebase Authentication, personal scan and analysis history, and privacy-respecting account controls.',
    plannedCapabilities: [
      'Email/password authentication powered by Firebase Authentication',
      'Personal history of saved URL assessments and threat analyses',
      'Role-aware academic community profile settings',
    ],
    securityControls: [
      'Firebase ID token verification middleware on Express API routes',
      'Least-privilege Cloud Firestore Security Rules scoped to request.auth.uid',
    ],
  },
];
