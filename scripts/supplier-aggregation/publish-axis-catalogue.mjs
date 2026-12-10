/**
 * Stage 16 — build the frontend-safe catalogue layer for the axis pages.
 *
 * Purpose
 * -------
 * The Kaipu scrape holds 130 single-item records, but 0 of them carry a
 * technical specification (the only `source_specifications` rows are
 * "Model No." and "Brand"). A product detail page per record would
 * therefore be a thin page with an invented or empty spec table, which
 * this project forbids.
 *
 * What this script publishes instead is the *category-level* truth that the
 * records actually support:
 *
 *   - how many production records back each axis category,
 *   - which blade types those records cover, with the marketing wording
 *     removed from the source names,
 *   - any specification value that literally exists on a record.
 *
 * Hard rules honoured here
 * ------------------------
 *   • Supplier identity, brand, model number, MOQ, source URL and source
 *     image are NEVER written to the output. They stay in
 *     `supplier-aggregation/` as the backend record.
 *   • Nothing is invented: every label is derived from a record name, every
 *     spec value is quoted verbatim from a record field.
 *   • Records that are only present in the sitemap
 *     (`sitemap_only_possible_historical`) are excluded from the published
 *     counts, because we cannot claim they are in production.
 *   • Records that are not cutting tools (pumps, gaskets, seals, wheels)
 *     are excluded.
 *   • `raw/` is never modified.
 *
 * Output: src/data/_supplier-catalogue.json
 */

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import prettier from 'prettier';

const HERE = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = resolve(HERE, '../../src/data/supplier-aggregation');
const OUT = resolve(HERE, '../../src/data/_supplier-catalogue.json');

const readJson = (rel, fallback) => {
  const path = resolve(DATA_DIR, rel);
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : fallback;
};

/* ── token filters ───────────────────────────────────────────────────────── */

/** Marketing adjectives / filler words removed from a source name. */
const MARKETING = new Set([
  'reliable',
  'high',
  'quality',
  'performance',
  'durable',
  'precision',
  'advanced',
  'professional',
  'efficient',
  'effective',
  'long',
  'lasting',
  'specialized',
  'safe',
  'sturdy',
  'sharp',
  'premium',
  'best',
  'top',
  'new',
  'industrial',
  'industry',
  'custom',
  'solutions',
  'solution',
  'tools',
  'tool',
  'designed',
  'suitable',
  'use',
  'used',
  'for',
  'and',
  'the',
  'of',
  'in',
  'to',
  'with',
  'daily',
  'home',
  'set',
  'systems',
  'system',
  'management',
  'applications',
  'application',
  'processes',
  'process',
  'processing',
  'handling',
  'material',
  'materials',
  'accurate',
  'accuracy',
  'needs',
  'need',
  'demands',
  'demand',
  'every',
  'all',
  'any',
  'your',
  'our',
  'we',
  'you',
  'that',
  'this',
  'from',
  'into',
  'more',
  'most',
  'very',
  'can',
  'will',
  'are',
  'is',
  'making',
  'make',
  'well',
  'also',
  'such',
  'other',
  'others',
  'one',
  'two',
  'three',
  'kaipu',
  'kai',
  'pu',
  'cape',
  'maanshan',
  'machinery',
]);

/**
 * Records that are not cutting tools.
 *
 * Besides the obvious machine parts (pumps, gaskets, wheels), this also
 * covers machines, dies, moulds and equipment: a bending die or a shaping
 * machine is not a blade, and publishing it as one would put a wrong
 * statement on the axis page.
 */
const NON_BLADE =
  /wheel|gasket|pump|piston|seal|bearing|spring|gear|valve|filter|roller\b|\bmachine\b|\bmachines\b|\bmould\b|\bmold\b|\bdie\b|\bdies\b|\bequipment\b|\bpress\b|\btooling\b/i;

/**
 * Consumer / hobby records.
 *
 * This is a B2B industrial catalogue: a household paper blade set or a DIY
 * trimming tool is not an industrial production type, and listing it next to
 * slitter and shearing blades would misrepresent what the factory runs.
 */
const CONSUMER = /\bhome\b|\bhousehold\b|\bdiy\b|\bconsumer\b|\beveryday\b|\bcreative\b/i;

const BLADE_NOUN = /^(blade|blades|knife|knives|cutter|cutters|saw|sawblade|slitter|slitters|shear|shears|scissors?)$/;

/** Filler adjectives that survive the marketing filter but carry no type meaning. */
const NOISE = new Set([
  'everyday',
  'creative',
  'diy',
  'tech',
  'tolerance',
  'series',
  'parts',
  'part',
  'processing',
  'process',
  'machine',
  'machines',
  'working',
  'work',
  'multi',
  'double',
  'triple',
  'complete',
  'full',
  'half',
  'making',
  'product',
  'products',
  'type',
  'types',
  'kind',
  'sort',
  'style',
  'grade',
  'class',
  'die',
  'dies',
  'mould',
  'mold',
  'equipment',
  'spare',
  'spares',
  'accessories',
  'component',
  'components',
  'projects',
  'project',
  'design',
  'manufacturing',
  'production',
  'plans',
  'plan',
  'items',
  'item',
  'resources',
  'resource',
  'renewable',
  'regenerated',
  'regeneration',
  'recycling',
  'duty',
  'grade',
  'series',
]);

/**
 * Form descriptors that qualify a type without defining it. A record set
 * that only adds one of these to an existing type is the same type.
 */
const GENERIC_FORM = new Set(['foil', 'sheet', 'strip', 'plate', 'bar', 'wire', 'tube', 'roll', 'coil']);

/**
 * Blade-noun family. "blade" / "knife" / "cutter" describe the same product
 * family for catalogue purposes, but a saw or a slitter is a genuinely
 * different type and must stay its own entry.
 */
const NOUN_FAMILY = {
  saw: 'saw',
  sawblade: 'saw',
  slitter: 'slitter',
  slitters: 'slitter',
  shear: 'shear',
  shears: 'shear',
  scissor: 'scissors',
  scissors: 'scissors',
};

/** Canonical blade noun for a token, so "Blade" and "Blades" merge. */
const NOUN_CANON = {
  blade: 'Blades',
  blades: 'Blades',
  knife: 'Knives',
  knives: 'Knives',
  cutter: 'Cutters',
  cutters: 'Cutters',
  saw: 'Saw Blades',
  sawblade: 'Saw Blades',
  slitter: 'Slitter Blades',
  slitters: 'Slitter Blades',
  shear: 'Shear Blades',
  shears: 'Shear Blades',
  scissor: 'Scissors',
  scissors: 'Scissors',
};

/**
 * The industry word of a page, used to fold a redundant word into the key.
 *
 * On the metalworking page "Punching Blades" and "Punching Metal Blades" are
 * one type — "metal" only repeats the page's own industry. Folding that one
 * word into the key keeps the type count honest without touching the
 * published wording, which still comes from the source name. Only the page's
 * own industry word is folded; a second qualifier ("rolling mill") still
 * separates two real types.
 */
const INDUSTRY_DOMAIN_WORD = {
  'Rubber and Tire Blades': 'rubber',
  'Plastic Cutting Blades': 'plastic',
  'Paper Cutting Blades': 'paper',
  'Metal Shear Knives, Metalworking Blades': 'metal',
  'Leather Cutting Knives and Blades': 'leather',
  'Textile Blades and Non-woven Cutting Knives': 'fabric',
  'Wood and Garden Processing Blades': 'wood',
  'Food Processing Blades': 'food',
  'Packaging Blades': 'packag',
};

/* ── industry assignment ─────────────────────────────────────────────────── */

/**
 * Kaipu's six supplier categories -> industry axis entries.
 *
 * Four of the six categories map to more than one industry, so a single
 * record would otherwise appear on two industry pages with the same list.
 * For those categories the record's own name must support the industry,
 * otherwise the record is held back as unclassified.
 */
const KAIPU_CATEGORY_TO_INDUSTRY = {
  'Rubber, Plastic And Chemical Processing And Recycling Blades': ['Rubber and Tire Blades', 'Plastic Cutting Blades'],
  'Paper And Paper Processing Industry Blades': ['Paper Cutting Blades'],
  'Metal Processing Industry Blades': ['Metal Shear Knives, Metalworking Blades'],
  'Leather And Fabric Processing Blades': [
    'Leather Cutting Knives and Blades',
    'Textile Blades and Non-woven Cutting Knives',
  ],
  'Garden Wood Processing Blades': ['Wood and Garden Processing Blades'],
  'Food Processing And Packaging Blades': ['Food Processing Blades', 'Packaging Blades'],
};

/** The domain words a record name must contain to support an industry. */
const INDUSTRY_KEYWORDS = {
  'Rubber and Tire Blades': /rubber|tire|tyre|elastomer/i,
  'Plastic Cutting Blades': /plastic|polypropylene|polyethylene|pvc/i,
  'Paper Cutting Blades': /paper|pulp|reel|sheet/i,
  'Metal Shear Knives, Metalworking Blades': /metal|foil|aluminium|aluminum|copper|steel|rolling|mill|slit/i,
  'Leather Cutting Knives and Blades': /leather|hide/i,
  'Textile Blades and Non-woven Cutting Knives': /fabric|textile|nonwoven|non-woven|clothing|garment/i,
  'Wood and Garden Processing Blades': /wood|garden|landscap|grass|lawn|mower|hedge/i,
  'Food Processing Blades': /food|bakery|bread|meat|poultry|vegetable|fruit|seafood/i,
  'Packaging Blades': /packag|wrapp|film|pouch|carton|bag|labell|label/i,
};

/**
 * Which industry pages may carry this record, and how that was decided.
 *
 * A category that maps to a single industry is direct evidence — the
 * record is published there. A category that maps to several industries
 * needs the record's own product name to name the industry, because the
 * name is the supplier's product title and states what the blade is for.
 *
 * The category string itself is never tested: it names several industries
 * and would match every candidate. The record description is not used
 * either: it is supplier marketing copy that lists several materials at
 * once, so a keyword hit in it is not evidence of what the record is.
 *
 * @returns {{ industries: string[], evidence: 'category'|'name'|'name-both' }}
 */
function industriesFor(record) {
  const candidates = KAIPU_CATEGORY_TO_INDUSTRY[record.source_category] || [];
  if (candidates.length === 0) return { industries: [], evidence: 'category' };
  if (candidates.length === 1) return { industries: candidates, evidence: 'category' };

  const match = (text) =>
    candidates.filter((canonical) => {
      const re = INDUSTRY_KEYWORDS[canonical];
      return re ? re.test(text) : false;
    });

  const byName = match(record.source_product_name || '');
  if (byName.length === 1) return { industries: byName, evidence: 'name' };
  if (byName.length > 1) return { industries: byName, evidence: 'name-both' };

  return { industries: [], evidence: 'category' };
}

/* ── inputs ──────────────────────────────────────────────────────────────── */

const kaipuRaw = readJson('raw/kaipu-products.json', { products: [] });
const kaipu = kaipuRaw.products || [];
const rawGeneratedAt = kaipuRaw.generated_at || null;
const groups = readJson('mappings/axis-groups.json', { shape_axis: [], industry_axis: [] });
const provenance = readJson('reports/category-provenance.json', {});

const kaipuById = new Map(kaipu.map((r) => [`${r.source_supplier}:${r.source_product_id}`, r]));
const provById = new Map((provenance.kaipu_products || []).map((p) => [p.source_record_id, p.provenance]));

/* ── label derivation ────────────────────────────────────────────────────── */

/**
 * Light stemmer so "rewinder" / "rewinding" / "rewind" collapse to one key.
 * Only the key uses the stem; the published label keeps the source wording.
 */
function stem(token) {
  return token.replace(/(ing|ers|er|ed|s)$/, '');
}

/**
 * Turn a supplier product name into a plain blade-type label.
 *
 * The name keeps its domain nouns (rubber, recycling, paper, shearing, …)
 * and loses the marketing adjectives. The blade noun always ends the label
 * so it reads as a product type, not a sentence.
 *
 * `domainWord` is the page's own industry word. It is folded out of the
 * canonical key — "Punching Blades" and "Punching Metal Blades" on the
 * metalworking page are one type — but it stays in the published wording.
 */
function deriveLabel(rawName, categoryLabel, domainWord) {
  const tokens = String(rawName || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length > 2 && !MARKETING.has(t) && !NOISE.has(t));

  if (tokens.length === 0) return null;

  const bladeTokens = tokens.filter((t) => BLADE_NOUN.test(t));
  const topicTokens = tokens.filter(
    (t) => !BLADE_NOUN.test(t) && t !== 'cutting' && t !== 'shearing' && t !== 'slitting'
  );

  const topic = topicTokens.slice(0, 3).join(' ');
  const hasCutting = tokens.includes('cutting') || tokens.includes('shearing') || tokens.includes('slitting');

  let noun = 'Blades';
  if (bladeTokens.length > 0) {
    noun = NOUN_CANON[bladeTokens[0]] || 'Blades';
  } else if (hasCutting) {
    noun = 'Cutting Blades';
  }

  const head = topic
    .split(' ')
    .filter(Boolean)
    .map((t) => (t.length > 2 ? t[0].toUpperCase() + t.slice(1) : t.toUpperCase()))
    .join(' ');

  // A record whose name carries no domain noun (e.g. "Metal Blades") is a
  // general-purpose blade for its category. It is labelled with the
  // category name instead of a bare "Blades".
  const label = head ? `${head} ${noun}` : `${categoryLabel} ${noun}`;
  if (label.length <= 2) return null;

  // Canonical key: topic token set + blade-noun family. Word order,
  // pluralisation and the choice between "blade" / "knife" / "cutter" must
  // not create two entries for the same type ("Paper Rewinder Blade" and
  // "Rewinder Paper Blade" are one type, not two). A saw stays a saw.
  const family = bladeTokens.length > 0 ? NOUN_FAMILY[bladeTokens[0]] || 'blade' : 'blade';
  const keyTokens = [...new Set(topicTokens)].filter((t) => !GENERIC_FORM.has(t));
  // Fold the page's own industry word out of the key so a type is not split
  // into two entries just because one source name repeats the industry. The
  // word is only dropped when another qualifier is left, so a name that
  // carries nothing but the industry word keeps its own entry.
  const withoutDomain = domainWord ? keyTokens.filter((t) => t !== domainWord && t !== stem(domainWord)) : keyTokens;
  const key = `${
    (withoutDomain.length > 0 ? withoutDomain : keyTokens).map(stem).sort().join('-') || 'generic'
  }|${family}`;
  return { key, label };
}

/* ── build the catalogue ─────────────────────────────────────────────────── */

const pages = {};

/**
 * Only the industry axis is published.
 *
 * The industry axis is derived from the supplier's own category pages — a
 * fact. The shape axis is derived from keyword matching against the product
 * name, and inspection shows mis-assignments (a "Food Packaging Blade"
 * record lands in the circular bucket), so publishing it would put wrong
 * statements on the page. The shape axis stays withheld and is listed in
 * the output with the measured reason.
 */
const PUBLISHED_AXIS = 'industry';
const withheld = [];

/**
 * Every published record, counted once.
 *
 * A record whose name names two industries is published on both axis pages,
 * so the sum of the per-page record counts is larger than the number of
 * records behind it. The output reports both numbers so a reader can tell
 * "records" from "axis placements".
 */
const publishedRecordIds = new Set();
let axisPlacements = 0;

/**
 * Measured reason the shape axis cannot be published.
 *
 * Two independent checks on the 130 records:
 *
 *   1. how many product names state a shape word at all;
 *   2. of those, how many name exactly one shape and are not contradicted
 *      by a second shape word in the record's own description.
 *
 * The numbers are computed here so the reason in the output can never drift
 * away from the data.
 */
const SHAPE_WORDS = [
  { shape: 'Circular Blades and Knives', re: /circular|dished|rotary|disc blade|round blade/i },
  { shape: 'Straight Blades and Flat Knives', re: /straight|flat knife|guillotine|shear blade|bed knife|chopper/i },
  { shape: 'Pointed Tip Blades', re: /pointed tip|pointed blade/i },
  { shape: 'Razor Blades', re: /razor/i },
  { shape: 'Saw Knives and Saw Blades', re: /\bsaw\b|saw blade/i },
  { shape: 'Toothed Blades and Serrated Blades', re: /toothed|serrated|scallop|perforat|\btpi\b|teeth/i },
  { shape: 'Carbide Knives', re: /carbide|tungsten/i },
];

const shapeStats = (() => {
  let namesWithShape = 0;
  let namesWithExactlyOne = 0;
  let unambiguous = 0;
  for (const record of kaipu) {
    const name = record.source_product_name || '';
    const description = record.source_description || '';
    const nameHits = SHAPE_WORDS.filter((w) => w.re.test(name));
    if (nameHits.length === 0) continue;
    namesWithShape += 1;
    if (nameHits.length !== 1) continue;
    namesWithExactlyOne += 1;
    const competing = SHAPE_WORDS.filter((w) => w.shape !== nameHits[0].shape && w.re.test(`${name}\n${description}`));
    if (competing.length === 0) unambiguous += 1;
  }
  return { namesWithShape, namesWithExactlyOne, unambiguous };
})();

const SHAPE_WITHHELD_REASON =
  `shape assignment needs supplier-side evidence: of ${kaipu.length} records, ${shapeStats.namesWithShape} product names state a shape word at all, ` +
  `${shapeStats.namesWithExactlyOne} state exactly one, and ${shapeStats.unambiguous} are free of a contradicting shape word in the record's own description; ` +
  'the remaining shape buckets would be keyword guesses, so the axis is withheld rather than published with wrong statements';

for (const axisName of ['shape', 'industry']) {
  const entries = groups[`${axisName}_axis`] || [];
  if (axisName !== PUBLISHED_AXIS) {
    for (const entry of entries) {
      if (!entry.slug) continue;
      withheld.push({
        slug: entry.slug,
        axis: axisName,
        recordCount: entry.record_count || 0,
        reason: SHAPE_WITHHELD_REASON,
      });
    }
    continue;
  }
  for (const entry of entries) {
    if (!entry.slug) continue;

    const page =
      pages[entry.slug] ||
      (pages[entry.slug] = {
        slug: entry.slug,
        axis: axisName,
        canonical: entry.canonical,
        navLabel: entry.nav_label,
        recordCount: 0,
        typeLabels: new Map(),
        typeRecords: new Map(),
        specValues: {},
        evidence: {},
        excluded: { sitemapOnly: 0, notABlade: 0, consumerOnly: 0, otherIndustry: 0 },
      });

    for (const item of entry.items || []) {
      const routing = item.backend_routing || {};
      const ids = routing.source_record_ids || [];
      const provs = routing.provenance || [];

      const publishedMembers = [];

      ids.forEach((id, index) => {
        const record = kaipuById.get(id);
        if (!record) return;

        const prov = provs[index] || provById.get(id) || 'unknown';
        if (prov === 'sitemap_only_possible_historical') {
          page.excluded.sitemapOnly += 1;
          return;
        }

        const name = record.source_product_name || '';
        if (NON_BLADE.test(name)) {
          page.excluded.notABlade += 1;
          return;
        }
        if (CONSUMER.test(name)) {
          page.excluded.consumerOnly += 1;
          return;
        }

        // The record must belong to this axis category. For a category that
        // maps to several industries the record's own name or description
        // has to name one.
        const assignment = industriesFor(record);
        if (!assignment.industries.includes(entry.canonical)) {
          page.excluded.otherIndustry += 1;
          return;
        }
        page.evidence[assignment.evidence] = (page.evidence[assignment.evidence] || 0) + 1;
        publishedRecordIds.add(record.source_product_id);
        axisPlacements += 1;

        publishedMembers.push(record);
      });

      if (publishedMembers.length === 0) continue;

      page.recordCount += publishedMembers.length;

      for (const record of publishedMembers) {
        const derived = deriveLabel(
          record.source_product_name,
          entry.nav_label || page.navLabel,
          INDUSTRY_DOMAIN_WORD[entry.canonical] || null
        );
        if (!derived) continue;
        if (!page.typeLabels.has(derived.key)) {
          page.typeLabels.set(derived.key, { variants: new Map(), count: 0 });
        }
        const typeEntry = page.typeLabels.get(derived.key);
        typeEntry.count += 1;
        typeEntry.variants.set(derived.label, (typeEntry.variants.get(derived.label) || 0) + 1);

        // Backend-only traceability: which source records back this type.
        // Never written to the frontend-safe output — only to the backend
        // report below, so a product page can be traced back to its records.
        if (!page.typeRecords.has(derived.key)) {
          page.typeRecords.set(derived.key, { label: derived.label, variants: new Map(), records: [] });
        }
        const typeRecordEntry = page.typeRecords.get(derived.key);
        typeRecordEntry.variants.set(derived.label, (typeRecordEntry.variants.get(derived.label) || 0) + 1);
        typeRecordEntry.records.push({
          record_id: record.source_product_id,
          supplier: record.source_supplier,
          source_name: record.source_product_name,
          source_image: (record.source_image_urls || [])[0] || null,
        });
      }

      // Specification values are only quoted when they literally exist.
      for (const record of publishedMembers) {
        for (const [label, field] of [
          ['material', 'source_material'],
          ['thickness', 'source_thickness'],
          ['outer diameter', 'source_outer_diameter'],
          ['inner diameter', 'source_inner_diameter'],
          ['hardness', 'source_hardness'],
          ['dimensions', 'source_dimensions'],
        ]) {
          const value = record[field];
          if (!value) continue;
          if (!page.specValues[label]) page.specValues[label] = new Set();
          page.specValues[label].add(String(value).trim());
        }
      }
    }
  }
}

/* ── serialise ───────────────────────────────────────────────────────────── */

const out = {};
for (const [slug, page] of Object.entries(pages)) {
  const typeLabels = [...page.typeLabels.values()]
    .map((entry) => {
      // The published label is the most frequent surface form for this type;
      // ties are broken by the shorter form.
      const variants = [...entry.variants.entries()].sort(
        (a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0])
      );
      return { label: variants[0][0], recordCount: entry.count };
    })
    .sort((a, b) => b.recordCount - a.recordCount || a.label.localeCompare(b.label));

  out[slug] = {
    slug: page.slug,
    axis: page.axis,
    canonical: page.canonical,
    navLabel: page.navLabel,
    recordCount: page.recordCount,
    typeCount: typeLabels.length,
    typeLabels,
    specValues: Object.fromEntries(Object.entries(page.specValues).map(([k, v]) => [k, [...v].slice(0, 8)])),
    hasSpecs: Object.keys(page.specValues).length > 0,
    excluded: page.excluded,
    evidence: page.evidence,
    note: 'Derived from production records held for this category. Type labels are source names with marketing wording removed; specification values are quoted from the records.',
  };
}

const summary = Object.values(out)
  .map((p) => `${p.slug}:${p.typeCount}t/${p.recordCount}r${p.hasSpecs ? '/specs' : ''}`)
  .join(' ');

const catalogue = {
  // Taken from the source data, not from the clock, so re-running the
  // script on unchanged input produces a byte-identical file.
  generated_at: rawGeneratedAt,
  policy: {
    published_axis: PUBLISHED_AXIS,
    industry_evidence_order: [
      'the supplier category page a record is listed on (single-industry categories)',
      'the record name (supplier product title)',
    ],
    excludes: [
      'sitemap_only_possible_historical — the product page exists but the record is not in the current category listing, so it cannot be claimed as in production',
      'non-blade records (machine parts, dies, moulds, equipment)',
      'consumer / hobby records (household, DIY) — this is an industrial catalogue',
      'records whose name names no industry of a multi-industry category',
      'record descriptions are not used as industry evidence: they are supplier marketing copy that names several materials at once',
    ],
    never_published: ['supplier name', 'brand', 'model number', 'MOQ', 'source URL', 'source image'],
    specification_source: 'quoted verbatim from a record field; absent when the record carries none',
    deduplication:
      'no records are merged: the candidate pairs carry no exact-match evidence, so every published record is counted as it stands in the source data',
  },
  summary: {
    published_pages: Object.keys(out).length,
    published_records: publishedRecordIds.size,
    axis_placements: axisPlacements,
    source_records: kaipu.length,
    withheld_axes: [...new Set(withheld.map((w) => w.axis))],
  },
  withheld,
  pages: out,
};

// Format with the repo's Prettier config so the generated file always
// passes `npm run check:prettier`.
const formatted = await prettier.format(JSON.stringify(catalogue), {
  ...(await prettier.resolveConfig(OUT)),
  parser: 'json',
});

writeFileSync(OUT, formatted, 'utf8');

// ── backend-only traceability report ───────────────────────────────────────
// Which source records back each blade type on each industry page. This file
// stays inside src/data/supplier-aggregation/ (the backend area): it carries
// supplier identity, source names and source image URLs, none of which may
// reach the front end. The product-page generator reads it to check that every
// published field is traceable, and to derive the geometry from the original
// product photographs.
const backendReport = {
  generated_at: rawGeneratedAt,
  note: 'Backend only. Maps each published blade type to the source records behind it.',
  pages: Object.fromEntries(
    Object.entries(pages).map(([slug, page]) => [
      slug,
      {
        slug,
        canonical: page.canonical,
        navLabel: page.navLabel,
        types: [...page.typeRecords.entries()].map(([key, entry]) => {
          const variants = [...entry.variants.entries()].sort(
            (a, b) => b[1] - a[1] || a[0].length - b[0].length || a[0].localeCompare(b[0])
          );
          return {
            key,
            label: variants[0][0],
            recordCount: entry.records.length,
            records: entry.records,
          };
        }),
      },
    ])
  ),
};

const BACKEND_OUT = resolve(DATA_DIR, 'reports/type-records.json');
const backendFormatted = await prettier.format(JSON.stringify(backendReport), {
  ...(await prettier.resolveConfig(BACKEND_OUT)),
  parser: 'json',
});
writeFileSync(BACKEND_OUT, backendFormatted, 'utf8');

console.log(`supplier-catalogue pages=${Object.keys(out).length}\n${summary}`);
console.log(`type-records report -> ${BACKEND_OUT}`);
