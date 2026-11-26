import axios from 'axios';
import type { IncomingHttpHeaders } from 'http';

const locationCache = new Map<string, string | null>();
const MAX_CACHE_SIZE = 5000;

export function normalizeIp(ip: string): string {
  const trimmed = ip.trim();
  return trimmed.startsWith('::ffff:') ? trimmed.slice(7) : trimmed;
}

function getLocalLabel(ip: string): string | null {
  if (!ip || ip === 'unknown') return 'Unknown';
  if (ip === '127.0.0.1' || ip === '::1' || ip === 'localhost') {
    return 'Localhost';
  }
  if (
    ip.startsWith('10.') ||
    ip.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
    ip.startsWith('fc') ||
    ip.startsWith('fd') ||
    ip.startsWith('fe80:')
  ) {
    return 'Private Network';
  }
  return null;
}

function formatParts(parts: Array<string | undefined | null>): string | null {
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const part of parts) {
    const val = part?.trim();
    if (val && !seen.has(val)) {
      seen.add(val);
      cleaned.push(val);
    }
  }
  return cleaned.length > 0 ? cleaned.join(', ') : null;
}

function readHeader(
  headers: IncomingHttpHeaders | undefined,
  name: string,
): string | undefined {
  if (!headers) return undefined;
  const raw = headers[name];
  const val = Array.isArray(raw) ? raw[0] : raw;
  if (!val) return undefined;
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

function cacheSet(ip: string, value: string | null) {
  if (locationCache.size >= MAX_CACHE_SIZE) {
    for (const key of locationCache.keys()) {
      locationCache.delete(key);
      break;
    }
  }
  locationCache.set(ip, value);
}

interface IpWhoIsResponse {
  success?: boolean;
  city?: string;
  region?: string;
  country?: string;
}

/**
 * Resolves an IP address to a human-readable location string.
 * Checks loopback/private ranges, Vercel geo headers, an in-memory cache,
 * and falls back to ipwho.is.
 */
export async function resolveIpLocation(
  rawIp: string,
  headers?: IncomingHttpHeaders,
): Promise<string | null> {
  const ip = normalizeIp(rawIp);
  const local = getLocalLabel(ip);
  if (local) return local;

  const vercelLoc = formatParts([
    readHeader(headers, 'x-vercel-ip-city'),
    readHeader(headers, 'x-vercel-ip-country-region'),
    readHeader(headers, 'x-vercel-ip-country'),
  ]);
  if (vercelLoc) {
    cacheSet(ip, vercelLoc);
    return vercelLoc;
  }

  if (locationCache.has(ip)) {
    return locationCache.get(ip) ?? null;
  }

  try {
    const { data } = await axios.get<IpWhoIsResponse>(
      `https://ipwho.is/${encodeURIComponent(ip)}`,
      { timeout: 2000 },
    );
    const resolved = data?.success
      ? formatParts([data.city, data.region, data.country])
      : null;
    cacheSet(ip, resolved);
    return resolved;
  } catch {
    return null;
  }
}
