import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import { explainPhishingIndicators } from '../config/geminiClient.js';
import { isBlockedIp, resolveAndValidateHost } from './ssrfGuard.js';

const MAX_REDIRECT_HOPS = 5;
const REQUEST_TIMEOUT_MS = 5000;

const DANGEROUS_SCHEMES = ['javascript:', 'data:', 'vbscript:', 'file:', 'blob:'];

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'tiny.cc',
  'rebrand.ly',
]);

const SUSPICIOUS_HOST_TOKENS = [
  'login',
  'signin',
  'verify',
  'kyc',
  'update',
  'secure',
  'account',
  'wallet',
  'support',
  'unlock',
  'refund',
  'customs',
  'police',
];

function createPinnedLookup(pinnedIp, pinnedFamily) {
  return (hostname, options, callback) => {
    const cb = typeof options === 'function' ? options : callback;
    const wantAll = typeof options === 'object' && options !== null && options.all === true;

    if (isBlockedIp(pinnedIp)) {
      const err = new Error('Pinned address failed SSRF validation.');
      err.code = 'SSRF_BLOCKED_PINNED_IP';
      return cb(err);
    }

    if (wantAll) {
      return cb(null, [{ address: pinnedIp, family: pinnedFamily }]);
    }
    return cb(null, pinnedIp, pinnedFamily);
  };
}

function probeSingleHop(targetUrl, pinnedIp, pinnedFamily, method = 'HEAD') {
  return new Promise((resolve, reject) => {
    const isHttps = targetUrl.protocol === 'https:';
    const transport = isHttps ? https : http;
    const defaultPort = isHttps ? 443 : 80;
    const port = targetUrl.port ? Number(targetUrl.port) : defaultPort;

    const options = {
      protocol: targetUrl.protocol,
      hostname: targetUrl.hostname.replace(/^\[|\]$/g, ''),
      port,
      path: `${targetUrl.pathname || '/'}${targetUrl.search || ''}`,
      method,
      lookup: createPinnedLookup(pinnedIp, pinnedFamily),
      servername: isHttps && net.isIP(targetUrl.hostname.replace(/^\[|\]$/g, '')) === 0
        ? targetUrl.hostname
        : undefined,
      headers: {
        'User-Agent': 'AegisAware-Security-Inspector/1.0',
        Accept: '*/*',
        Connection: 'close',
      },
      timeout: REQUEST_TIMEOUT_MS,
    };

    const req = transport.request(options, (res) => {
      const status = res.statusCode || null;
      const location = res.headers.location ? String(res.headers.location) : null;
      const contentType = res.headers['content-type']
        ? String(res.headers['content-type']).split(';')[0].trim()
        : null;
      const serverHeader = res.headers.server ? String(res.headers.server).slice(0, 80) : null;

      // Immediately discard response body; never parse or execute untrusted payloads.
      res.destroy();

      resolve({
        status,
        location,
        contentType,
        serverHeader,
      });
    });

    req.on('socket', (socket) => {
      socket.on('connect', () => {
        if (socket.remoteAddress && isBlockedIp(socket.remoteAddress)) {
          const err = new Error('Socket connected to a blocked non-public IP address.');
          err.code = 'SSRF_BLOCKED_SOCKET';
          req.destroy(err);
        }
      });
    });

    req.on('timeout', () => {
      const err = new Error(`Connection timed out after ${REQUEST_TIMEOUT_MS}ms.`);
      err.code = 'HTTP_TIMEOUT';
      req.destroy(err);
    });

    req.on('error', (err) => {
      reject(err);
    });

    req.end();
  });
}

function collectStructuralFindings(parsed, rawTrimmed, hasScheme) {
  const findings = [];
  const hostname = parsed.hostname.toLowerCase();
  const cleanHost = hostname.replace(/^\[|\]$/g, '');
  const labels = cleanHost.split('.').filter(Boolean);

  if (!hasScheme) {
    findings.push({
      severity: 'info',
      code: 'SCHEME_ASSUMED',
      title: 'Protocol omitted in input',
      detail:
        'Input omitted http:// or https://; parsed with https:// for structural and DNS inspection.',
    });
  }

  if (parsed.protocol === 'http:') {
    findings.push({
      severity: 'caution',
      code: 'INSECURE_HTTP',
      title: 'Unencrypted HTTP protocol',
      detail: 'Plain http:// connections lack transport encryption and TLS server identity checks.',
    });
  }

  if (parsed.username || parsed.password) {
    findings.push({
      severity: 'high',
      code: 'EMBEDDED_CREDENTIALS',
      title: 'Userinfo (@) present before destination host',
      detail:
        'Credentials before "@" (e.g., https://trusted.com@other.tld) are a classic phishing technique to obscure the real host.',
    });
  }

  if (net.isIP(cleanHost) !== 0) {
    findings.push({
      severity: 'high',
      code: 'IP_LITERAL_HOST',
      title: 'Raw IP address used instead of a domain name',
      detail: 'Public authentication or payment portals rarely operate directly on bare IP hosts.',
    });
  }

  if (labels.some((label) => label.startsWith('xn--'))) {
    findings.push({
      severity: 'high',
      code: 'PUNYCODE_IDN',
      title: 'Punycode / IDN homograph prefix (xn--) detected',
      detail:
        'Internationalized domain labels starting with xn-- can impersonate well-known brands with lookalike Unicode glyphs.',
    });
  }

  if (URL_SHORTENERS.has(cleanHost)) {
    findings.push({
      severity: 'caution',
      code: 'URL_SHORTENER',
      title: 'Known URL shortening service',
      detail:
        'Shortened links conceal the true destination host until redirects are resolved and verified.',
    });
  }

  if (net.isIP(cleanHost) === 0 && labels.length >= 4) {
    findings.push({
      severity: 'caution',
      code: 'DEEP_SUBDOMAIN',
      title: `Deep subdomain nesting (${labels.length} labels)`,
      detail:
        'Nested subdomains can mask the actual registered domain on mobile viewports.',
    });
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    findings.push({
      severity: 'caution',
      code: 'NON_STANDARD_PORT',
      title: `Non-standard network port (:${parsed.port})`,
      detail: 'Legitimate consumer web services almost always use standard ports 443 or 80.',
    });
  }

  const hyphenCount = (cleanHost.match(/-/g) || []).length;
  const matchedTokens = SUSPICIOUS_HOST_TOKENS.filter((token) => cleanHost.includes(token));
  if (hyphenCount >= 2 && matchedTokens.length > 0) {
    findings.push({
      severity: 'caution',
      code: 'DECEPTIVE_HOST_KEYWORDS',
      title: 'Multi-hyphenated domain with trust/action terms',
      detail: `Hostname combines multiple hyphens with sensitive terms (${matchedTokens.join(', ')}).`,
    });
  }

  if (rawTrimmed.length > 120) {
    findings.push({
      severity: 'info',
      code: 'LONG_URL',
      title: `Extended URL length (${rawTrimmed.length} characters)`,
      detail: 'Long URLs can conceal nested redirect parameters or tracking tokens.',
    });
  }

  return findings;
}

export async function analyzeUrl({ rawUrl, contextText = '' }) {
  const trimmed = String(rawUrl || '').trim();
  const lower = trimmed.toLowerCase();

  if (DANGEROUS_SCHEMES.some((scheme) => lower.startsWith(scheme))) {
    const scheme = lower.split(':')[0];
    const findings = [
      {
        severity: 'high',
        code: 'DANGEROUS_SCHEME',
        title: `Executable or local URI scheme (${scheme}:)`,
        detail:
          'Non-web URI schemes such as javascript:, data:, vbscript:, or file: can execute script payloads or reference local files.',
      },
    ];

    const aiSummary = await explainPhishingIndicators({
      normalizedUrl: trimmed,
      hostname: 'N/A (non-web URI scheme)',
      verdict: 'high_risk_indicators',
      findings,
      dnsSummary: { resolved: false, addressCount: 0, error: 'Non-HTTP URI scheme rejected before DNS lookup.' },
      redirectChain: [],
      contextText,
    });

    return {
      submittedUrl: trimmed,
      normalizedUrl: trimmed,
      hostname: 'N/A (non-web URI scheme)',
      protocol: `${scheme}:`,
      verdict: 'high_risk_indicators',
      verdictLabel: 'High-Risk Indicators Detected',
      findings,
      dnsSummary: {
        resolved: false,
        addressCount: 0,
        error: 'Non-HTTP URI scheme rejected before DNS lookup.',
      },
      redirectChain: [],
      aiSummary,
      disclaimer:
        'Evidence-based inspection only. Never open executable URI schemes from untrusted messages.',
    };
  }

  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    const err = new Error('The submitted input could not be parsed as a valid URL.');
    err.statusCode = 400;
    err.code = 'INVALID_URL';
    throw err;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    const err = new Error(`Unsupported URL protocol: ${parsed.protocol}. Only http:// and https:// are supported.`);
    err.statusCode = 400;
    err.code = 'UNSUPPORTED_PROTOCOL';
    throw err;
  }

  const cleanHost = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!cleanHost || (!cleanHost.includes('.') && net.isIP(cleanHost) === 0)) {
    const err = new Error('Enter a valid domain name or host.');
    err.statusCode = 400;
    err.code = 'INVALID_HOST';
    throw err;
  }

  const findings = collectStructuralFindings(parsed, trimmed, hasScheme);
  const redirectChain = [];
  let dnsSummary = { resolved: false, addressCount: 0 };

  let currentUrl = parsed;
  const visitedUrls = new Set();

  for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop += 1) {
    if (visitedUrls.has(currentUrl.href)) {
      findings.push({
        severity: 'high',
        code: 'REDIRECT_LOOP',
        title: 'Redirect loop detected',
        detail: `Target redirected back to ${currentUrl.hostname}, creating a circular redirect chain.`,
      });
      break;
    }
    visitedUrls.add(currentUrl.href);

    let validatedHost;
    try {
      validatedHost = await resolveAndValidateHost(currentUrl.hostname);
      if (hop === 0) {
        dnsSummary = {
          resolved: true,
          addressCount: validatedHost.addresses.length,
        };
      }
    } catch (ssrfOrDnsError) {
      if (hop === 0) {
        dnsSummary = {
          resolved: false,
          addressCount: 0,
          error: ssrfOrDnsError.message,
        };
      }

      const isSsrfBlock = String(ssrfOrDnsError.code || '').startsWith('SSRF_');
      findings.push({
        severity: isSsrfBlock ? 'high' : 'caution',
        code: ssrfOrDnsError.code || 'DNS_CHECK_FAILED',
        title: isSsrfBlock
          ? 'Blocked private, loopback, or metadata network target'
          : 'DNS resolution failed or unreachable host',
        detail: ssrfOrDnsError.message,
      });
      break;
    }

    let hopResponse;
    try {
      hopResponse = await probeSingleHop(
        currentUrl,
        validatedHost.pinnedIp,
        validatedHost.pinnedFamily,
        'HEAD',
      );
      if (hopResponse.status === 405 || hopResponse.status === 501) {
        hopResponse = await probeSingleHop(
          currentUrl,
          validatedHost.pinnedIp,
          validatedHost.pinnedFamily,
          'GET',
        );
      }
    } catch (networkError) {
      const isSsrfBlock = String(networkError.code || '').startsWith('SSRF_');
      findings.push({
        severity: isSsrfBlock ? 'high' : 'info',
        code: networkError.code || 'HTTP_INSPECTION_INCOMPLETE',
        title: isSsrfBlock
          ? 'Connection aborted by SSRF socket guard'
          : 'Live HTTP header probe could not complete',
        detail: networkError.message,
      });
      break;
    }

    redirectChain.push({
      hop: hop + 1,
      url: currentUrl.href,
      hostname: currentUrl.hostname,
      status: hopResponse.status,
    });

    const isRedirect =
      hopResponse.status &&
      [301, 302, 303, 307, 308].includes(hopResponse.status) &&
      hopResponse.location;

    if (!isRedirect) {
      break;
    }

    if (hop === MAX_REDIRECT_HOPS) {
      findings.push({
        severity: 'caution',
        code: 'EXCESSIVE_REDIRECTS',
        title: `Redirect chain exceeded ${MAX_REDIRECT_HOPS} hops`,
        detail: 'Multi-hop redirect chains can be used to evade static link scanners.',
      });
      break;
    }

    let nextUrl;
    try {
      nextUrl = new URL(hopResponse.location, currentUrl);
    } catch {
      findings.push({
        severity: 'caution',
        code: 'MALFORMED_REDIRECT',
        title: 'Malformed redirect Location header',
        detail: 'The server returned an invalid redirect target.',
      });
      break;
    }

    if (nextUrl.protocol !== 'http:' && nextUrl.protocol !== 'https:') {
      findings.push({
        severity: 'high',
        code: 'UNSAFE_REDIRECT_SCHEME',
        title: `Redirect attempted non-HTTP scheme (${nextUrl.protocol})`,
        detail: 'Redirects to non-web protocols are blocked and flagged as high risk.',
      });
      break;
    }

    if (nextUrl.hostname.toLowerCase() !== currentUrl.hostname.toLowerCase()) {
      findings.push({
        severity: 'info',
        code: 'CROSS_DOMAIN_REDIRECT',
        title: `Redirects to external host (${nextUrl.hostname})`,
        detail: `Destination shifted from ${currentUrl.hostname} to ${nextUrl.hostname}. Verify whether this destination matches the expected organization.`,
      });
    }

    currentUrl = nextUrl;
  }

  const hasHigh = findings.some((f) => f.severity === 'high');
  const hasCaution = findings.some((f) => f.severity === 'caution');

  let verdict = 'unverified_insufficient_evidence';
  let verdictLabel = 'Unverified — Insufficient Evidence (Not Guaranteed Safe)';

  if (hasHigh) {
    verdict = 'high_risk_indicators';
    verdictLabel = 'High-Risk Indicators Detected';
  } else if (hasCaution) {
    verdict = 'suspicious_indicators';
    verdictLabel = 'Suspicious Indicators Detected';
  }

  const aiSummary = await explainPhishingIndicators({
    normalizedUrl: parsed.href,
    hostname: parsed.hostname.toLowerCase(),
    verdict,
    findings,
    dnsSummary,
    redirectChain,
    contextText,
  });

  return {
    submittedUrl: trimmed,
    normalizedUrl: parsed.href,
    hostname: parsed.hostname.toLowerCase(),
    protocol: parsed.protocol,
    verdict,
    verdictLabel,
    findings,
    dnsSummary,
    redirectChain,
    aiSummary,
    disclaimer:
      'Absence of detected structural or redirect anomalies does NOT prove a URL is safe. Always verify the exact domain independently before entering credentials or authorizing payments.',
  };
}
