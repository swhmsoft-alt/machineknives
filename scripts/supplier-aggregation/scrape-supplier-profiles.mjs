/**
 * Supplier master data (company identity + contact + self-declared claims).
 *
 * Why this exists: the product scrape only captured product records. Supplier
 * identity, contact details and capability statements were missing entirely.
 *
 * Rules:
 *   - everything is copied verbatim from public pages; nothing is inferred
 *   - every capability statement is stored as a *claim* with
 *     `verification_status: "unverified"` — a supplier website is not proof of
 *     stock, export ability, certifications or capacity
 *   - conflicting company names are recorded, not resolved
 *
 * Output:
 *   src/data/supplier-aggregation/raw/supplier-profiles.json
 *   src/data/supplier-aggregation/normalized/suppliers.json (merged)
 *   src/data/supplier-aggregation/raw/.cache/profiles/*.html
 *
 * Run: node scripts/supplier-aggregation/scrape-supplier-profiles.mjs [--refresh]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchText, sleep } from './lib/http.mjs';
import { extractTitle, stripTags } from './lib/html.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const RAW_FILE = resolve(DATA_DIR, 'raw/supplier-profiles.json');
const SUPPLIERS_FILE = resolve(DATA_DIR, 'normalized/suppliers.json');
const CACHE_DIR = resolve(DATA_DIR, 'raw/.cache/profiles');
const REQUEST_INTERVAL_MS = 1500;
const REFRESH = process.argv.includes('--refresh');

const SOURCES = [
  {
    supplier_id: 'kaipu',
    pages: [
      { role: 'contact', url: 'https://www.kaipublades.com/contact.html' },
      { role: 'company', url: 'https://www.kaipublades.com/maanshan-cape-machinery-blade-co-ltd.html' },
    ],
    name_patterns: [/Maanshan [A-Za-z]+ Machinery Blade Co\., Ltd\./g],
    brand_patterns: [/\bkaipu\b/gi, /\bcape\b/gi],
    contact_person_patterns: [/\b(?:Mr|Ms|Mrs)\.\s+[A-Za-z]+/g],
  },
  {
    supplier_id: 'henglida',
    pages: [
      { role: 'contact', url: 'https://industrial-knife.com/contact-us.html' },
      { role: 'company', url: 'https://industrial-knife.com/company-profile.html' },
    ],
    name_patterns: [/Henglida Machine Blade Co\., Ltd\./g],
    brand_patterns: [/\bHENGLIDA\b/g],
  },
];

const CONTACT_LABELS = [
  'Office Address',
  'Address',
  'Add.',
  'Mobile Phone',
  'Mobile-Phone',
  'Tel',
  'Tel.',
  'Fax',
  'Fax.',
  'E-mail',
  'Email',
  'Email Address',
  'Contact (Supervisor)',
];

const CLAIM_PATTERNS = [
  /\d[\d,]*\s*(square-meter|square meter|m²)/i,
  /\d[\d,]*\s*employees/i,
  /\d+\s*(years|decades)/i,
  /\d[\d,]*\s*(workshops|machine tools|testing instruments|patents)/i,
  /ISO\s?\d+/i,
  /\bAAA\b/,
  /SIEMENS|Volkswagen|Mitsubishi|TFI/i,
  /countries and regions/i,
  /certified/i,
];

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function cachePathFor(supplierId, role) {
  return resolve(CACHE_DIR, `${supplierId}-${role}.html`);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function extractContact(text) {
  const lines = text.split('\n').map((l) => l.trim());
  const contact = {};
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    for (const label of CONTACT_LABELS) {
      const re = new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:?\\s*(.*)$`, 'i');
      const m = re.exec(line);
      if (!m) continue;
      const inline = m[1].trim();
      const value = inline.length > 0 ? inline : (lines[i + 1] || '').trim();
      if (!value || value.length < 4) continue;
      const key = label.toLowerCase().replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '');
      if (!contact[key]) contact[key] = value;
    }
  }
  return contact;
}

function extractEmails(text) {
  return unique(text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []);
}

function extractPhones(text, contact) {
  const out = [];
  for (const line of text.split('\n')) {
    if (!/tel|phone|mobile|fax/i.test(line)) continue;
    const matches = line.match(/\+?\d[\d\s\-()]{6,20}\d/g) || [];
    for (const m of matches) out.push(m.trim());
  }
  // label/value pairs where the number sits on the following line
  for (const [key, value] of Object.entries(contact)) {
    if (!/tel|phone|mobile|fax/.test(key)) continue;
    const matches = String(value).match(/\+?\d[\d\s\-()]{6,20}\d/g) || [];
    for (const m of matches) out.push(m.trim());
  }
  return unique(out);
}

function extractClaims(text, sourceUrl) {
  const claims = [];
  const seen = new Set();
  const raw = text.split(/(?<=[.!?])\s+/);
  const sentences = [];
  for (const sentence of raw) {
    const clean = sentence.replace(/\s+/g, ' ').trim();
    if (!clean) continue;
    // fragments such as "is an industrial blade manufacturer with ..." belong to
    // the previous sentence; keep the subject so the claim stays readable
    if (/^[a-z]/.test(clean) && sentences.length > 0) {
      sentences[sentences.length - 1] = `${sentences[sentences.length - 1]} ${clean}`;
      continue;
    }
    sentences.push(clean);
  }
  for (const clean of sentences) {
    if (clean.length < 30 || clean.length > 400) continue;
    if (clean.endsWith('...')) continue;
    if (!CLAIM_PATTERNS.some((p) => p.test(clean))) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    claims.push({ statement: clean, source_url: sourceUrl, verification_status: 'unverified' });
    if (claims.length >= 25) break;
  }
  return claims;
}

async function loadPage(supplierId, page) {
  const cachePath = cachePathFor(supplierId, page.role);
  if (!REFRESH && existsSync(cachePath)) {
    return { html: readFileSync(cachePath, 'utf8'), from_cache: true, error: null };
  }
  try {
    const { ok, body } = await fetchText(page.url);
    if (!ok || !body || body.length < 500) {
      return { html: '', from_cache: false, error: `non-ok response (${ok})` };
    }
    mkdirSync(CACHE_DIR, { recursive: true });
    writeFileSync(cachePath, body, 'utf8');
    await sleep(REQUEST_INTERVAL_MS);
    return { html: body, from_cache: false, error: null };
  } catch (err) {
    return { html: '', from_cache: false, error: String(err && err.message ? err.message : err) };
  }
}

async function buildProfile(source) {
  const profile = {
    supplier_id: source.supplier_id,
    generated_at: new Date().toISOString(),
    pages: [],
    company_name_variants: [],
    brand_as_stated: [],
    contact_persons: [],
    contact: {},
    emails: [],
    phones: [],
    claims: [],
    name_discrepancy: false,
    verification_status: 'unverified',
    note: 'All values are copied verbatim from the supplier public website. Capability statements are supplier claims only and are not verified.',
  };

  for (const page of source.pages) {
    const { html, from_cache, error } = await loadPage(source.supplier_id, page);
    const pageRecord = {
      role: page.role,
      url: page.url,
      fetched_from_cache: from_cache,
      error,
      title: null,
    };

    if (error) {
      profile.pages.push(pageRecord);
      continue;
    }

    const text = stripTags(html).replace(/&nbsp;?/g, ' ');
    pageRecord.title = extractTitle(html);
    profile.pages.push(pageRecord);

    for (const pattern of source.name_patterns) {
      for (const m of text.match(pattern) || []) profile.company_name_variants.push(m);
    }
    profile.company_name_variants = unique(profile.company_name_variants);

    Object.assign(profile.contact, extractContact(text));
    profile.emails = unique([...profile.emails, ...extractEmails(text)]);
    profile.phones = unique([...profile.phones, ...extractPhones(text, profile.contact)]);
    for (const pattern of source.brand_patterns || []) {
      for (const m of text.match(pattern) || []) profile.brand_as_stated.push(m);
    }
    profile.brand_as_stated = unique(profile.brand_as_stated);
    for (const pattern of source.contact_person_patterns || []) {
      for (const m of text.match(pattern) || []) profile.contact_persons.push(m);
    }
    profile.contact_persons = unique(profile.contact_persons);
    if (page.role === 'company') {
      profile.claims = [...profile.claims, ...extractClaims(text, page.url)];
    }
  }

  profile.name_discrepancy = profile.company_name_variants.length > 1;
  if (profile.name_discrepancy) {
    profile.name_discrepancy_note =
      'The supplier website uses more than one company name. Both are recorded verbatim; neither is treated as the confirmed legal entity.';
  }
  return profile;
}

function mergeIntoSuppliers(profiles) {
  const suppliers = readJson(SUPPLIERS_FILE, { suppliers: [] });
  const list = Array.isArray(suppliers) ? suppliers : suppliers.suppliers || [];
  for (const supplier of list) {
    const profile = profiles.find((p) => p.supplier_id === supplier.supplier_id);
    if (!profile) continue;
    supplier.profile = {
      company_name_variants: profile.company_name_variants,
      name_discrepancy: profile.name_discrepancy,
      brand_as_stated: profile.brand_as_stated,
      contact_persons: profile.contact_persons,
      contact: profile.contact,
      emails: profile.emails,
      phones: profile.phones,
      claims: profile.claims,
      source_pages: profile.pages,
      verification_status: 'unverified',
      captured_at: profile.generated_at,
    };
    if (profile.company_name_variants.length > 0) {
      supplier.name_as_stated_on_site = profile.company_name_variants[0];
    }
  }
  writeJson(SUPPLIERS_FILE, Array.isArray(suppliers) ? list : { ...suppliers, suppliers: list });
  return list.length;
}

const profiles = [];
const failures = [];
for (const source of SOURCES) {
  const profile = await buildProfile(source);
  profiles.push(profile);
  for (const page of profile.pages) {
    if (page.error) failures.push({ supplier_id: source.supplier_id, url: page.url, error: page.error });
  }
}

writeJson(RAW_FILE, {
  generated_at: new Date().toISOString(),
  note: 'Raw supplier profile capture. Values are verbatim from public pages; claims are unverified.',
  profiles,
  failures,
});

const merged = mergeIntoSuppliers(profiles);

console.log(
  `profiles: suppliers=${profiles.length} merged=${merged} failures=${failures.length} ` +
    profiles
      .map(
        (p) =>
          `${p.supplier_id}(names=${p.company_name_variants.length},emails=${p.emails.length},` +
          `phones=${p.phones.length},claims=${p.claims.length},discrepancy=${p.name_discrepancy})`,
      )
      .join(' '),
);
for (const failure of failures) console.log(`  failure: ${failure.supplier_id} ${failure.url} -> ${failure.error}`);
