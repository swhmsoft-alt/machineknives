/**
 * Supplier aggregation — minimal, dependency-free HTML helpers.
 *
 * Scope: only what the Kaipu / Henglida parsers need. No DOM library is used
 * because the project must not gain new dependencies for this data task.
 */

const ENTITIES = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&mdash;': '—',
  '&ndash;': '–',
  '&plusmn;': '±',
  '&deg;': '°',
  '&micro;': 'µ',
  '&times;': '×',
  '&Phi;': 'Ф',
  '&phi;': 'ф',
};

export function decodeEntities(text) {
  let out = text;
  for (const [key, value] of Object.entries(ENTITIES)) out = out.split(key).join(value);
  out = out.replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)));
  out = out.replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)));
  return out;
}

export function stripTags(html) {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<\/(p|div|tr|li|h[1-6]|table|br)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(cleaned)
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .filter((line) => line.length > 0)
    .join('\n');
}

export function extractTitle(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? decodeEntities(m[1]).replace(/\s+/g, ' ').trim() : null;
}

/** @returns {string[][][]} one array of rows per <table> */
export function extractTables(html) {
  const tables = [];
  const tableRe = /<table[\s\S]*?<\/table>/gi;
  let tm;
  while ((tm = tableRe.exec(html)) !== null) {
    const rows = [];
    const rowRe = /<tr[\s\S]*?<\/tr>/gi;
    let rm;
    while ((rm = rowRe.exec(tm[0])) !== null) {
      const cells = [];
      const cellRe = /<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi;
      let cm;
      while ((cm = cellRe.exec(rm[0])) !== null) {
        cells.push(stripTags(cm[1]).replace(/\n/g, ' ').trim());
      }
      if (cells.some((c) => c.length > 0)) rows.push(cells);
    }
    if (rows.length > 0) tables.push(rows);
  }
  return tables;
}

/** Flatten tables into label/value pairs when a row has exactly two cells. */
export function tablePairs(tables) {
  const pairs = [];
  for (const rows of tables) {
    for (const row of rows) {
      if (row.length === 2 && row[0] && row[1]) pairs.push({ label: row[0], value: row[1] });
    }
  }
  return pairs;
}

export function toAbsoluteUrl(href, baseUrl) {
  if (!href) return null;
  if (href.startsWith('//')) return `https:${href}`;
  try {
    return new URL(href, baseUrl).toString();
  } catch {
    return null;
  }
}

/**
 * Collect image URLs, keeping only those matching `filter`.
 * Thumbnail variants such as `...jpg@4e_500w_500h.src` are reduced to the base URL.
 */
export function extractImages(html, baseUrl, filter) {
  const seen = new Set();
  const out = [];
  const re = /<img[^>]+src=["']([^"']+)["']/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const raw = m[1].trim();
    if (filter && !filter(raw)) continue;
    const absolute = toAbsoluteUrl(raw, baseUrl);
    if (!absolute) continue;
    const base = absolute.replace(/@[^/]*$/, '');
    if (seen.has(base)) continue;
    seen.add(base);
    out.push(base);
  }
  return out;
}

/**
 * Slice plain text between a start marker and the first end marker.
 * @returns {string | null}
 */
export function sliceText(text, startMarker, endMarkers, maxLen = 4000) {
  const start = text.toLowerCase().indexOf(startMarker.toLowerCase());
  if (start === -1) return null;
  const from = start + startMarker.length;
  let end = text.length;
  for (const marker of endMarkers) {
    const idx = text.toLowerCase().indexOf(marker.toLowerCase(), from);
    if (idx !== -1 && idx < end) end = idx;
  }
  const slice = text.slice(from, Math.min(end, from + maxLen)).trim();
  return slice.length > 0 ? slice : null;
}

/** First capture of `re` against plain text, trimmed. */
export function matchText(text, re) {
  const m = re.exec(text);
  return m && m[1] ? m[1].replace(/\s+/g, ' ').trim() : null;
}
