export const THREAT_VECTORS = [
  {
    id: 'phishing',
    route: '/phishing',
    title: 'Phishing & Credential Harvesting',
    category: 'URL & Link Threats',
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
    id: 'social-engineering',
    route: '/social-engineering',
    title: 'Social Engineering & Scam Analysis',
    category: 'Scams, Fraud & Coercion',
    phase: 'Phase 4',
    icon: 'ShieldAlert',
    description:
      'Manipulation and coercion campaigns including digital arrest scams, fake authority impersonation, banking and financial fraud messages, OTP theft attempts, and suspicious WhatsApp or phishing messages.',
    observedTactics: [
      'Digital arrest scams & fake police/customs/court warrants over video calls',
      'Banking/financial fraud alerts, KYC threats, and OTP theft attempts',
      'Suspicious WhatsApp messages & phishing lures exploiting artificial urgency',
    ],
    primaryDefense:
      'Law enforcement and banks never arrest over video calls, demand OTPs, or ask for funds to verify innocence; verify independently via official channels.',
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
      'Legitimate institutions and law enforcement never require immediate secrecy, OTP sharing, continuous video monitoring, or instant transfers.',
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
      'Capture the exact URL, message text, caller ID, transaction reference, or APK hash without executing suspicious files or granting permissions.',
  },
];

export const BUILD_PHASES = [
  {
    phase: 'Phase 1',
    title: 'Architecture & Dashboard Shell',
    status: 'Completed',
    detail: 'Vite + React + Tailwind CSS workspace, modular layout, and client-side URL structural pre-screen.',
  },
  {
    phase: 'Phase 2',
    title: 'Backend API & Authentication',
    status: 'Completed',
    detail: 'Node.js + Express server, environment-protected secrets, Firebase Auth, and Firestore rules.',
  },
  {
    phase: 'Phase 3',
    title: 'Phishing & URL Analysis Lab',
    status: 'Completed',
    detail: 'SSRF-guarded URL/DNS/redirect checks paired with Gemini API contextual explanation and scan history.',
  },
  {
    phase: 'Phase 4',
    title: 'Social Engineering & Scam Analysis',
    status: 'Completed',
    detail:
      'Digital arrest scams, fake authority impersonation, banking/OTP fraud, and suspicious WhatsApp/phishing message analysis.',
  },
  {
    phase: 'Phase 5',
    title: 'Static APK Security Analyzer',
    status: 'Completed',
    detail: 'Non-executing manifest, permission, certificate, and SHA-256 inspection pipeline.',
  },
];
