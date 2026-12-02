const SUSPICIOUS_HOST_TOKENS = [
  'login',
  'verify',
  'kyc',
  'update',
  'secure',
  'account',
  'wallet',
  'support',
  'unlock',
  'refund',
];

const IPV4_REGEX = /^(\d{1,3}\.){3}\d{1,3}$/;

export function analyzeUrlStructure(rawInput) {
  const trimmed = (rawInput || '').trim();

  if (!trimmed) {
    return {
      valid: false,
      error: 'Enter a URL (for example, https://example.com/login) to run a structural pre-screen.',
    };
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('file:')
  ) {
    return {
      valid: true,
      normalizedUrl: trimmed,
      hostname: 'N/A (non-network scheme)',
      protocol: lower.split(':')[0] + ':',
      findings: [
        {
          severity: 'high',
          code: 'DANGEROUS_SCHEME',
          title: 'Executable or local URI scheme detected',
          detail:
            'Schemes such as javascript:, data:, vbscript:, or file: can execute scripts or access local resources and should not be opened from untrusted messages.',
        },
      ],
      verdict: 'suspicious_indicators',
      verdictLabel: 'High-Risk URI Scheme Detected',
      disclaimer:
        'Client-side structural check only. Treat executable or non-HTTP links from untrusted sources as hazardous.',
    };
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return {
      valid: false,
      error: 'The input could not be parsed as a valid URL. Check for spaces or malformed characters.',
    };
  }

  if (
    !parsed.hostname ||
    (!parsed.hostname.includes('.') &&
      !IPV4_REGEX.test(parsed.hostname) &&
      !parsed.hostname.includes(':'))
  ) {
    return {
      valid: false,
      error: 'Enter a complete domain or host (e.g., https://portal.example.org).',
    };
  }

  const findings = [];
  const hostname = parsed.hostname.toLowerCase();
  const labels = hostname.split('.').filter(Boolean);

  if (!hasScheme) {
    findings.push({
      severity: 'info',
      code: 'SCHEME_ASSUMED',
      title: 'Protocol omitted in input',
      detail: 'Parsed with https:// solely to inspect host structure; verify the actual scheme in the source message.',
    });
  }

  if (parsed.protocol === 'http:') {
    findings.push({
      severity: 'caution',
      code: 'INSECURE_HTTP',
      title: 'Unencrypted HTTP protocol',
      detail: 'Traffic over plain http:// is not encrypted in transit and is unsuitable for logins or payments.',
    });
  }

  if (parsed.username || parsed.password) {
    findings.push({
      severity: 'high',
      code: 'EMBEDDED_CREDENTIALS',
      title: 'Userinfo (@) present before host',
      detail:
        'Attackers place a trusted brand before "@" (e.g., https://bank.com@evil.tld) to disguise the real destination host.',
    });
  }

  const cleanHost = hostname.replace(/^\[|\]$/g, '');
  if (IPV4_REGEX.test(cleanHost) || cleanHost.includes(':')) {
    findings.push({
      severity: 'high',
      code: 'IP_LITERAL_HOST',
      title: 'Direct IP address used instead of domain name',
      detail: 'Legitimate consumer portals rarely ask users to sign in via raw IP addresses.',
    });
  }

  if (labels.some((label) => label.startsWith('xn--'))) {
    findings.push({
      severity: 'high',
      code: 'PUNYCODE_IDN',
      title: 'Punycode / IDN label (xn--) detected',
      detail:
        'Internationalized domain labels starting with xn-- can be abused for homograph lookalike attacks using visually similar Unicode characters.',
    });
  }

  if (labels.length >= 4) {
    findings.push({
      severity: 'caution',
      code: 'DEEP_SUBDOMAIN',
      title: `Deep subdomain nesting (${labels.length} labels)`,
      detail:
        'Long subdomain chains can push the actual registered domain out of view on mobile screens.',
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    findings.push({
      severity: 'caution',
      code: 'NON_STANDARD_PORT',
      title: `Non-standard network port (:${parsed.port})`,
      detail: 'Standard public web portals almost exclusively serve traffic over ports 443 or 80.',
    });
  }

  const hyphenCount = (hostname.match(/-/g) || []).length;
  const matchedTokens = SUSPICIOUS_HOST_TOKENS.filter((token) => hostname.includes(token));
  if (hyphenCount >= 2 && matchedTokens.length > 0) {
    findings.push({
      severity: 'caution',
      code: 'DECEPTIVE_HOST_KEYWORDS',
      title: 'Multi-hyphenated host with trust/action keywords',
      detail: `Hostname combines multiple hyphens with sensitive terms (${matchedTokens.join(', ')}), a common pattern in lookalike phishing domains.`,
    });
  }

  if (trimmed.length > 120) {
    findings.push({
      severity: 'info',
      code: 'LONG_URL',
      title: `Long URL (${trimmed.length} characters)`,
      detail: 'Excessively long query strings or paths can hide redirect parameters or tracking payloads.',
    });
  }

  const hasRiskSignals = findings.some((item) => item.severity === 'high' || item.severity === 'caution');

  return {
    valid: true,
    normalizedUrl: parsed.href,
    hostname,
    protocol: parsed.protocol,
    findings,
    verdict: hasRiskSignals ? 'suspicious_indicators' : 'unverified_no_local_flags',
    verdictLabel: hasRiskSignals
      ? 'Suspicious Structural Indicators Detected'
      : 'No Local Structural Flags — Unverified',
    disclaimer:
      'Preliminary browser-side syntax check only. It cannot verify domain reputation, DNS history, redirects, or page content, and never guarantees a link is safe.',
  };
}
