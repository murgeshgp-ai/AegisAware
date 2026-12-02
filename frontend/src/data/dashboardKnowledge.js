export const THREAT_VECTORS = [
  {
    id: 'phishing',
    route: '/phishing',
    title: 'Phishing & Credential Harvesting',
    category: 'Social Engineering',
    phase: 'Phase 3',
    icon: 'GlobeLock',
    description:
      'Deceptive links, lookalike domains, and urgent account-suspension lures designed to steal credentials or session tokens.',
    observedTactics: [
      'IDN homograph / punycode lookalike domains (xn--)',
      'Subdomain spoofing (e.g., bank-login.example.tld)',
      'Urgent KYC, parcel, or tax-refund payment links',
    ],
    primaryDefense:
      'Never authenticate through an unsolicited link; inspect the exact registered domain and navigate independently.',
  },
  {
    id: 'digital-arrest',
    route: '/digital-arrest',
    title: 'Digital Arrest Scams',
    category: 'Coercive Impersonation',
    phase: 'Phase 4',
    icon: 'ShieldAlert',
    description:
      'Scammers impersonating police, customs, or cyber-cell officers over video calls to coerce victims into isolation and "verification" transfers.',
    observedTactics: [
      'Fake FIRs, forged court warrants, or fabricated courier seizure claims',
      'Demand to stay on continuous video call ("virtual custody")',
      'Pressure to transfer funds to "safe" or "RBI audit" accounts',
    ],
    primaryDefense:
      'Law enforcement agencies do not conduct arrests over video calls or demand money transfers to clear charges.',
  },
  {
    id: 'apk-malware',
    route: '/apk-analysis',
    title: 'Malicious Android Applications (APKs)',
    category: 'Mobile Malware',
    phase: 'Phase 5',
    icon: 'FileSearch',
    description:
      'Trojanized APKs sideloaded via messaging apps that abuse Accessibility Services, SMS interception, and overlay permissions.',
    observedTactics: [
      'Banking/utility impersonation distributed as direct .apk files on chat apps',
      'Excessive permissions: READ_SMS, RECEIVE_SMS, BIND_ACCESSIBILITY_SERVICE',
      'Self-signed or mismatched developer certificates',
    ],
    primaryDefense:
      'Install apps only from official stores, reject sideloaded APKs from unknown senders, and audit Accessibility permissions.',
  },
];

export const EMERGENCY_TRIAGE_STEPS = [
  {
    id: 'pause',
    step: '01',
    title: 'Break Artificial Urgency',
    detail:
      'Legitimate institutions and law enforcement never require immediate secrecy, continuous video monitoring, or instant payments.',
  },
  {
    id: 'verify',
    step: '02',
    title: 'Verify via Independent Channels',
    detail:
      'Close the message or call. Manually open the official app, type the known official domain, or dial a verified public helpline.',
  },
  {
    id: 'preserve',
    step: '03',
    title: 'Preserve Evidence Before Acting',
    detail:
      'Capture the exact URL, caller ID, transaction reference, or APK hash without executing suspicious files or granting permissions.',
  },
];

export const BUILD_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Architecture & Dashboard Shell',
    status: 'In Progress',
    detail: 'Vite + React + Tailwind CSS workspace, modular layout, and client-side URL structural pre-screen.',
  },
  {
    phase: 'Phase 2',
    title: 'Backend API & Authentication',
    status: 'Planned',
    detail: 'Node.js + Express server, environment-protected secrets, Firebase Auth, and Firestore rules.',
  },
  {
    phase: 'Phase 3',
    title: 'Phishing & URL Analysis Engine',
    status: 'Planned',
    detail: 'Server-side URL/DNS/header checks paired with Gemini API contextual explanation.',
  },
  {
    phase: 'Phase 4',
    title: 'Digital Arrest Scam Simulator',
    status: 'Planned',
    detail: 'Interactive branching coercion scenarios with real-time red-flag breakdown.',
  },
  {
    phase: 'Phase 5',
    title: 'Static APK Security Analyzer',
    status: 'Planned',
    detail: 'Non-executing manifest, permission, certificate, and SHA-256 inspection pipeline.',
  },
  {
    phase: 'Phase 6',
    title: 'Learning Centre, Quizzes & Hardening',
    status: 'Planned',
    detail: 'Educational modules, scored quizzes, Firestore persistence, and full end-to-end verification.',
  },
];
