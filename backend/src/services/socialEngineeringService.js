import { explainSocialEngineeringMessage } from '../config/geminiClient.js';

const SCAM_RULES = [
  {
    code: 'DIGITAL_ARREST_COERCION',
    category: 'Digital Arrest & Virtual Custody',
    severity: 'high',
    evidenceType: 'detected_evidence',
    title: 'Digital arrest or coerced video-custody language detected',
    detail:
      'Law enforcement and judicial authorities never place individuals under "digital arrest" or conduct interrogation/custody over WhatsApp, Skype, or video calls.',
    patterns: [
      /\bdigital\s+arrest\b/i,
      /\bvirtual\s+custody\b/i,
      /\bunder\s+(?:house|digital|cyber)\s+arrest\b/i,
      /\bstay\s+on\s+(?:this\s+)?(?:video|skype|whatsapp)\s+call\b/i,
      /\bdo\s+not\s+(?:disconnect|leave|hang\s+up)\b/i,
      /\bkeep\s+(?:your\s+)?camera\s+on\b/i,
      /\bno\s+one\s+else\s+(?:in\s+the\s+room|must\s+know)\b/i,
    ],
  },
  {
    code: 'AUTHORITY_IMPERSONATION',
    category: 'Fake Authority Impersonation',
    severity: 'high',
    evidenceType: 'detected_evidence',
    title: 'Law enforcement, court, or government authority claim detected',
    detail:
      'Scammers frequently impersonate CBI, Narcotics Control Bureau (NCB), Enforcement Directorate (ED), Cyber Cell, TRAI, Customs, or courts using forged warrants or parcel-seizure stories.',
    patterns: [
      /\b(?:cbi|ncb|enforcement\s+directorate|cyber\s*(?:cell|police|crime)|crime\s+branch|trai|customs\s+department|income\s+tax|supreme\s+court|high\s+court)\b/i,
      /\barrest\s+warrant\b/i,
      /\bnon[-\s]?bailable\s+warrant\b/i,
      /\bfir\s+(?:registered|filed|number|copy)\b/i,
      /\bparcel\s+(?:seized|intercepted|held)\b/i,
      /\b(?:drugs|narcotics|contraband|illegal\s+sim|aadhaar\s+misuse|money\s+laundering)\b/i,
      /\bsim\s+(?:card\s+)?(?:will\s+be\s+)?(?:blocked|disconnected|deactivated)\b/i,
    ],
  },
  {
    code: 'OTP_CREDENTIAL_THEFT',
    category: 'OTP & Credential Harvesting',
    severity: 'high',
    evidenceType: 'detected_evidence',
    title: 'OTP, PIN, or remote-access credential solicitation detected',
    detail:
      'Legitimate banks, support teams, and government officials never ask for your OTP, ATM/UPI PIN, CVV, or screen-sharing access (AnyDesk/TeamViewer/QuickSupport).',
    patterns: [
      /\b(?:share|send|provide|tell|enter|verify)\s+(?:your\s+|the\s+)?(?:otp|one[-\s]?time\s+password|mpin|upi\s+pin|cvv|atm\s+pin)\b/i,
      /\botp\b.{0,30}\b(?:verify|cancel|refund|reverse|stop|claim|unlock)\b/i,
      /\b(?:anydesk|teamviewer|quicksupport|rustdesk|screen\s*shar(?:e|ing))\b/i,
    ],
  },
  {
    code: 'FINANCIAL_MANIPULATION',
    category: 'Financial Coercion & Fraud',
    severity: 'high',
    evidenceType: 'detected_evidence',
    title: 'Financial transfer, "safe account", or KYC/refund lure detected',
    detail:
      'Requests to transfer funds for "RBI verification", "escrow clearance", "bail", or urgent KYC/account unblocking are classic financial fraud tactics.',
    patterns: [
      /\b(?:safe|verification|escrow|rbi|government|audit)\s+account\b/i,
      /\btransfer\s+(?:the\s+)?(?:money|funds|amount|balance)\b/i,
      /\b(?:rbi|sebi|court)\s+(?:verification|clearance|security)\s+(?:deposit|fee|amount)\b/i,
      /\b(?:account|netbanking|debit\s+card|credit\s+card|upi|wallet)\s+(?:will\s+be\s+|has\s+been\s+)?(?:blocked|suspended|frozen|deactivated|closed)\b/i,
      /\b(?:update|complete|re-?verify)\s+(?:your\s+)?(?:kyc|pan\s+card|pan|aadhaar)\b/i,
      /\b(?:won|winner|lottery|prize\s+money|unclaimed\s+refund|cashback\s+claim)\b/i,
    ],
  },
  {
    code: 'ARTIFICIAL_URGENCY_ISOLATION',
    category: 'Psychological Pressure & Urgency',
    severity: 'caution',
    evidenceType: 'heuristic_warning',
    title: 'Urgency, fear, or secrecy pressure detected',
    detail:
      'Attackers create tight countdowns ("within 2 hours", "immediately") or demand secrecy to stop victims from consulting family or official channels.',
    patterns: [
      /\bwithin\s+(?:\d+\s+)?(?:minutes?|hours?|24\s+hours?|today)\b/i,
      /\b(?:act\s+now|urgent\s+action|immediate\s+action|final\s+warning|last\s+warning|last\s+chance)\b/i,
      /\b(?:do\s+not\s+(?:tell|inform|discuss\s+with)\s+(?:anyone|family|friends)|strictly\s+confidential)\b/i,
      /\b(?:legal\s+action|prosecution|arrested|jail|penalty|frozen)\b/i,
    ],
  },
  {
    code: 'REMOTE_PAYMENT_HANDLE',
    category: 'Suspicious Action Request',
    severity: 'caution',
    evidenceType: 'heuristic_warning',
    title: 'Direct link-click or payment/app-download request detected',
    detail:
      'Unsolicited messages urging you to click a link, install an APK, or approve a UPI collect request bypass normal verification channels.',
    patterns: [
      /\b(?:click\s+(?:the\s+)?(?:below\s+)?link|open\s+this\s+link|tap\s+here)\b/i,
      /\b(?:install|download)\s+(?:this\s+|the\s+)?(?:app|apk|file)\b/i,
      /\bapprove\s+(?:the\s+)?(?:upi|collect|payment)\s+request\b/i,
    ],
  },
];

const URL_EXTRACT_REGEX = /\bhttps?:\/\/[^\s<>"{}|\\^`[\]]+/gi;

function extractSuspiciousUrls(messageText) {
  const rawMatches = messageText.match(URL_EXTRACT_REGEX) || [];
  const unique = [...new Set(rawMatches.map((u) => u.replace(/[.,);!?]+$/, '')))].slice(0, 10);

  return unique.map((rawUrl) => {
    const flags = [];
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname.toLowerCase();
      if (parsed.protocol === 'http:') flags.push('Unencrypted HTTP');
      if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) flags.push('Raw IP host');
      if (parsed.username || parsed.password) flags.push('Userinfo (@) masking');
      if (host.split('.').some((l) => l.startsWith('xn--'))) flags.push('Punycode IDN (xn--)');
      if (
        ['bit.ly', 'tinyurl.com', 't.co', 'rb.gy', 'cutt.ly', 'is.gd', 'shorturl.at'].includes(
          host,
        )
      ) {
        flags.push('URL shortener');
      }
      return { url: rawUrl, hostname: host, structuralFlags: flags };
    } catch {
      return { url: rawUrl, hostname: 'Malformed URL', structuralFlags: ['Malformed syntax'] };
    }
  });
}

function buildRecommendedActions({ findings, extractedUrls }) {
  const codes = new Set(findings.map((f) => f.code));
  const actions = [];

  if (codes.has('DIGITAL_ARREST_COERCION') || codes.has('AUTHORITY_IMPERSONATION')) {
    actions.push(
      'Disconnect any video or voice call immediately. Indian and international law-enforcement agencies never conduct "digital arrests" or demand money over calls.',
    );
  }
  if (codes.has('OTP_CREDENTIAL_THEFT')) {
    actions.push(
      'Never share OTPs, PINs, CVVs, or install screen-sharing tools (AnyDesk/TeamViewer) for anyone claiming to be bank or support staff.',
    );
  }
  if (codes.has('FINANCIAL_MANIPULATION')) {
    actions.push(
      'Do not transfer funds to any "safe", "RBI audit", or "verification" account. Contact your bank only via the official number on the back of your card or official app.',
    );
  }
  if (extractedUrls.length > 0) {
    actions.push(
      'Do not click links inside the message. Inspect extracted URLs in the AegisAware Phishing & URL Lab first.',
    );
  }

  actions.push(
    'Verify independently through official government portals or helplines (in India, report cyber fraud on 1930 or https://cybercrime.gov.in).',
  );
  actions.push(
    'Preserve screenshots, caller numbers, message headers, and transaction IDs as evidence without replying to the sender.',
  );

  return actions;
}

export async function analyzeSocialEngineeringMessage({ messageText, channel = 'other' }) {
  const normalizedText = String(messageText || '').trim();
  const findings = [];

  for (const rule of SCAM_RULES) {
    const matchedSignals = [];
    for (const pattern of rule.patterns) {
      const match = normalizedText.match(pattern);
      if (match && match[0]) {
        const snippet = match[0].trim();
        if (!matchedSignals.includes(snippet)) {
          matchedSignals.push(snippet);
        }
      }
    }

    if (matchedSignals.length > 0) {
      findings.push({
        code: rule.code,
        category: rule.category,
        severity: rule.severity,
        evidenceType: rule.evidenceType,
        title: rule.title,
        detail: rule.detail,
        matchedSignals,
      });
    }
  }

  const extractedUrls = extractSuspiciousUrls(normalizedText);
  if (extractedUrls.length > 0) {
    const hasRiskyUrlFlag = extractedUrls.some((u) => u.structuralFlags.length > 0);
    findings.push({
      code: 'EMBEDDED_URLS_FOUND',
      category: 'Embedded Links',
      severity: hasRiskyUrlFlag ? 'high' : 'caution',
      evidenceType: hasRiskyUrlFlag ? 'detected_evidence' : 'heuristic_warning',
      title: `Message contains ${extractedUrls.length} external link${extractedUrls.length === 1 ? '' : 's'}`,
      detail: hasRiskyUrlFlag
        ? 'Embedded URLs exhibit structural obfuscation (such as shorteners, plain HTTP, raw IP, or @ masking).'
        : 'Unsolicited links inside messages should be verified independently and never trusted blindly.',
      matchedSignals: extractedUrls.map((u) => u.url),
    });
  }

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const cautionCount = findings.filter((f) => f.severity === 'caution').length;

  let riskLevel = 'insufficient_evidence';
  let riskLabel = 'No Known Local Scam Signatures — Remain Cautious (Unverified)';

  if (highCount >= 2 || (highCount >= 1 && cautionCount >= 1)) {
    riskLevel = 'high_risk_indicators';
    riskLabel = 'High-Risk Scam & Social Engineering Indicators Detected';
  } else if (highCount === 1 || cautionCount >= 1) {
    riskLevel = 'suspicious_indicators';
    riskLabel = 'Suspicious Social Engineering Indicators Detected';
  }

  const recommendedActions = buildRecommendedActions({ findings, extractedUrls });

  const aiSummary = await explainSocialEngineeringMessage({
    channel,
    riskLevel,
    findings,
    extractedUrls,
    messageText: normalizedText,
  });

  return {
    channel,
    messagePreview: normalizedText.slice(0, 280),
    characterCount: normalizedText.length,
    riskLevel,
    riskLabel,
    findings,
    extractedUrls,
    recommendedActions,
    aiSummary,
    disclaimer:
      'Pattern checks and AI explanations are awareness and triage aids only. Absence of flagged terms never guarantees a message or caller is genuine—always verify independently via official channels.',
  };
}
