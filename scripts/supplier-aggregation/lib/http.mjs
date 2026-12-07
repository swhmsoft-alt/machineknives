/**
 * Supplier aggregation — HTTP layer.
 *
 * Why curl and not fetch/https:
 *   On this Windows host Node's `fetch` (undici) and `https` time out at ~12s and
 *   ECONNRESET on retry, while `curl` from the same shell works (see
 *   scripts/verify-inquiry-api.mjs for the same workaround).
 *
 * Hard rules enforced here:
 *   - serial requests only, caller must await sleep() between requests
 *   - robots.txt compliance: Kaipu disallows every URL containing a query string
 *     (`Disallow: /*?*`) plus a fixed path blacklist; those URLs are refused
 *     before any network call
 *   - no login / captcha / access-control bypass, no high concurrency
 */

import { execFileSync } from 'node:child_process';

const USER_AGENT = 'custommachineknives-supplier-aggregation/0.1 (+internal data collection; low-rate)';

/** Kaipu robots.txt `User-agent: *` rules, transcribed verbatim. */
const KAIPU_DISALLOWED_PREFIXES = [
  '/admin',
  '/recommended/',
  '/vd/',
  '/controller',
  '/index/getLanguage',
  '/News/GetPro',
  '/News/GetNews',
  '/product-ajax/getStartOrderData',
  '/Inquiry/Sorttion',
];

/**
 * Returns { allowed: boolean, reason: string | null }.
 * @param {string} url
 */
export function checkRobots(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return { allowed: false, reason: 'invalid_url' };
  }

  if (parsed.hostname.endsWith('kaipublades.com')) {
    if (parsed.search && parsed.search.length > 0) {
      return { allowed: false, reason: 'kaipu_robots_disallow_query_string' };
    }
    for (const prefix of KAIPU_DISALLOWED_PREFIXES) {
      if (parsed.pathname.startsWith(prefix)) {
        return { allowed: false, reason: `kaipu_robots_disallow_path:${prefix}` };
      }
    }
  }

  return { allowed: true, reason: null };
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Fetch a URL as text via curl.
 * @param {string} url
 * @param {{ timeoutSec?: number }} [options]
 * @returns {{ url: string, ok: boolean, status: number | null, body: string, error: string | null }}
 */
export function fetchText(url, options = {}) {
  const timeoutSec = options.timeoutSec ?? 30;
  const guard = checkRobots(url);
  if (!guard.allowed) {
    return { url, ok: false, status: null, body: '', error: `robots_blocked:${guard.reason}` };
  }

  const args = [
    '--silent',
    '--show-error',
    '--location',
    '--max-redirs',
    '5',
    '--max-time',
    String(timeoutSec),
    '--user-agent',
    USER_AGENT,
    '--write-out',
    '\n__HTTP_STATUS__:%{http_code}',
    url,
  ];

  try {
    const stdout = execFileSync('curl', args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
    const marker = '\n__HTTP_STATUS__:';
    const idx = stdout.lastIndexOf(marker);
    if (idx === -1) {
      return { url, ok: false, status: null, body: stdout, error: 'missing_status_marker' };
    }
    const body = stdout.slice(0, idx);
    const status = Number.parseInt(stdout.slice(idx + marker.length).trim(), 10);
    return {
      url,
      ok: Number.isFinite(status) && status >= 200 && status < 300,
      status: Number.isFinite(status) ? status : null,
      body,
      error: Number.isFinite(status) && status >= 200 && status < 300 ? null : `http_status_${status}`,
    };
  } catch (err) {
    return { url, ok: false, status: null, body: '', error: `curl_failed:${String(err.message).slice(0, 300)}` };
  }
}

/**
 * Extract every <loc> value from an XML sitemap or sitemap index.
 * @param {string} xml
 * @returns {string[]}
 */
export function parseSitemapLocs(xml) {
  const locs = [];
  const re = /<loc>\s*(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?\s*<\/loc>/gi;
  let match;
  while ((match = re.exec(xml)) !== null) {
    const value = match[1].trim();
    if (value) locs.push(value);
  }
  return locs;
}
