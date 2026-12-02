import dns from 'node:dns/promises';
import net from 'node:net';

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata',
  'metadata.google.internal',
  'metadata.goog',
  'instance-data',
]);

const BLOCKED_HOST_SUFFIXES = ['.localhost', '.local', '.internal', '.arpa'];

function ipv4ToInt(ip) {
  const octets = ip.split('.').map(Number);
  if (octets.length !== 4 || octets.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return (
    ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0
  );
}

function inIpv4Cidr(ipInt, baseIp, prefix) {
  const baseInt = ipv4ToInt(baseIp);
  if (baseInt === null) return false;
  const mask = prefix === 0 ? 0 : (~0 << (32 - prefix)) >>> 0;
  return (ipInt & mask) === (baseInt & mask);
}

const BLOCKED_IPV4_CIDRS = [
  ['0.0.0.0', 8],       // Unspecified / current network
  ['10.0.0.0', 8],      // RFC1918 private
  ['100.64.0.0', 10],   // CGNAT (RFC6598)
  ['127.0.0.0', 8],     // Loopback
  ['169.254.0.0', 16],  // Link-local & AWS/GCP/Azure metadata (169.254.169.254)
  ['172.16.0.0', 12],   // RFC1918 private
  ['192.0.0.0', 24],    // IETF protocol assignments
  ['192.0.2.0', 24],    // TEST-NET-1
  ['192.88.99.0', 24],  // 6to4 relay anycast (deprecated)
  ['192.168.0.0', 16],  // RFC1918 private
  ['198.18.0.0', 15],   // Benchmarking
  ['198.51.100.0', 24], // TEST-NET-2
  ['203.0.113.0', 24],  // TEST-NET-3
  ['224.0.0.0', 4],     // Multicast
  ['240.0.0.0', 4],     // Reserved & broadcast (255.255.255.255)
];

export function isBlockedIpv4(ip) {
  const ipInt = ipv4ToInt(ip);
  if (ipInt === null) return true;
  return BLOCKED_IPV4_CIDRS.some(([base, prefix]) => inIpv4Cidr(ipInt, base, prefix));
}

function expandIpv6(rawIp) {
  const withoutZone = rawIp.split('%')[0].toLowerCase();
  const halves = withoutZone.split('::');
  if (halves.length > 2) return null;

  const parseSide = (side) => {
    if (!side) return [];
    const parts = side.split(':');
    const out = [];
    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];
      if (part.includes('.')) {
        if (i !== parts.length - 1) return null;
        const v4Int = ipv4ToInt(part);
        if (v4Int === null) return null;
        out.push((v4Int >>> 16) & 0xffff, v4Int & 0xffff);
      } else {
        if (!/^[0-9a-f]{1,4}$/.test(part)) return null;
        out.push(Number.parseInt(part, 16));
      }
    }
    return out;
  };

  const left = parseSide(halves[0]);
  if (!left) return null;

  if (halves.length === 1) {
    return left.length === 8 ? left : null;
  }

  const right = parseSide(halves[1]);
  if (!right) return null;

  const missing = 8 - (left.length + right.length);
  if (missing < 1) return null;

  return [...left, ...new Array(missing).fill(0), ...right];
}

function groupsToIpv4String(hi, lo) {
  return `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
}

export function isBlockedIpv6(rawIp) {
  const groups = expandIpv6(rawIp);
  if (!groups) return true;

  const isZeroPrefix = (count) => groups.slice(0, count).every((g) => g === 0);

  // ::/128 (unspecified) or ::1/128 (loopback)
  if (isZeroPrefix(7) && (groups[7] === 0 || groups[7] === 1)) {
    return true;
  }

  // ::ffff:0:0/96 (IPv4-mapped) or ::/96 (IPv4-compatible)
  if (
    isZeroPrefix(5) &&
    (groups[5] === 0xffff || groups[5] === 0x0000)
  ) {
    const embeddedV4 = groupsToIpv4String(groups[6], groups[7]);
    return isBlockedIpv4(embeddedV4);
  }

  // 64:ff9b::/96 or 64:ff9b:1::/48 (NAT64)
  if (groups[0] === 0x0064 && groups[1] === 0xff9b) {
    return true;
  }

  // 100::/64 (Discard-Only)
  if (groups[0] === 0x0100 && groups[1] === 0 && groups[2] === 0 && groups[3] === 0) {
    return true;
  }

  // 2002::/16 (6to4 tunneling) — check embedded IPv4
  if (groups[0] === 0x2002) {
    const embeddedV4 = groupsToIpv4String(groups[1], groups[2]);
    return isBlockedIpv4(embeddedV4);
  }

  // 2001::/32 (Teredo) and 2001:db8::/32 (Documentation)
  if (groups[0] === 0x2001 && (groups[1] === 0x0000 || groups[1] === 0x0db8)) {
    return true;
  }

  // fc00::/7 (Unique Local Addresses — includes AWS fd00:ec2::254 metadata)
  if ((groups[0] & 0xfe00) === 0xfc00) {
    return true;
  }

  // fe80::/10 (Link-local) and fec0::/10 (Deprecated site-local)
  if ((groups[0] & 0xffc0) === 0xfe80 || (groups[0] & 0xffc0) === 0xfec0) {
    return true;
  }

  // ff00::/8 (Multicast)
  if ((groups[0] & 0xff00) === 0xff00) {
    return true;
  }

  return false;
}

export function isBlockedIp(rawIp) {
  const cleaned = String(rawIp || '').replace(/^\[|\]$/g, '').trim();
  const ipVersion = net.isIP(cleaned);
  if (ipVersion === 4) {
    return isBlockedIpv4(cleaned);
  }
  if (ipVersion === 6) {
    return isBlockedIpv6(cleaned);
  }
  return true;
}

export function isBlockedHostname(hostname) {
  const lower = String(hostname || '').toLowerCase().replace(/\.+$/, '');
  if (!lower) return true;
  if (BLOCKED_HOSTNAMES.has(lower)) return true;
  return BLOCKED_HOST_SUFFIXES.some((suffix) => lower.endsWith(suffix));
}

/**
 * Resolves a hostname and verifies every returned IPv4/IPv6 record is globally routable.
 * Returns a pinned IP address so callers can bypass a second DNS lookup and prevent DNS rebinding.
 */
export async function resolveAndValidateHost(hostname) {
  const cleanHost = String(hostname || '').replace(/^\[|\]$/g, '').toLowerCase();

  if (isBlockedHostname(cleanHost)) {
    const err = new Error(`Blocked internal or metadata hostname: ${cleanHost}`);
    err.code = 'SSRF_BLOCKED_HOSTNAME';
    throw err;
  }

  const literalVersion = net.isIP(cleanHost);
  if (literalVersion !== 0) {
    if (isBlockedIp(cleanHost)) {
      const err = new Error(`Blocked non-public IP target: ${cleanHost}`);
      err.code = 'SSRF_BLOCKED_IP';
      throw err;
    }
    return {
      pinnedIp: cleanHost,
      pinnedFamily: literalVersion,
      addresses: [{ address: cleanHost, family: literalVersion }],
    };
  }

  let records;
  try {
    records = await dns.lookup(cleanHost, { all: true, verbatim: true });
  } catch (lookupError) {
    const err = new Error(`DNS lookup failed for ${cleanHost}: ${lookupError.code || lookupError.message}`);
    err.code = 'DNS_LOOKUP_FAILED';
    throw err;
  }

  if (!Array.isArray(records) || records.length === 0) {
    const err = new Error(`DNS lookup returned no addresses for ${cleanHost}`);
    err.code = 'DNS_NO_RECORDS';
    throw err;
  }

  for (const record of records) {
    if (isBlockedIp(record.address)) {
      const err = new Error(
        `DNS resolution for ${cleanHost} included a blocked non-public address.`,
      );
      err.code = 'SSRF_BLOCKED_DNS_RECORD';
      throw err;
    }
  }

  const preferred = records.find((r) => r.family === 4) || records[0];
  return {
    pinnedIp: preferred.address,
    pinnedFamily: preferred.family,
    addresses: records,
  };
}
