// src/data/_positioning.ts
// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for self-description (see docs/01-网站战略方向.md §8
// and docs/03-合规词替换清单.md §3–§4).
//
// Purpose: Hero / Router / About / Quality / FAQ / Case blocks all draw their
// claim sentences from here, so the wording cannot drift between pages.
//
// Hard rules encoded below:
//   • We are an engineering-led supply chain, not a single heavy-asset plant.
//   • We hold NO OEM authorisation. Never imply one.
//   • Lead time is confirmed in the quotation. Never write a fixed lead time.
//   • Machine and brand names are compatibility references only.
// ─────────────────────────────────────────────────────────────────────────────

/** The four self-description anchors (docs/03 §4). */
export const POSITIONING = {
  /** 主张核心 — what we actually do. */
  core: 'We engineer the blade and manage the supply chain that delivers it.',
  /** 信任核心 — why the buyer can rely on the outcome. */
  trust: 'One supplier network, coordinated quality control, documentation that travels with the part.',
  /** 替换核心 — how compatibility is established. */
  replacement: 'Compatibility established by drawing, OEM part number with revision, or physical sample.',
  /** 边界声明 — the compliance line that must accompany compatibility claims. */
  boundary: 'We are not authorised by the machine manufacturers. We manufacture to your approved specification.',
} as const;

/**
 * Claim whitelist — phrasings that are safe to use site-wide
 * (docs/03-合规词替换清单.md §3).
 */
export const CLAIM_WHITELIST: ReadonlyArray<string> = [
  'Custom-manufactured to your drawing, sample or machine context',
  'Engineering-led supply chain for precision industrial blades',
  'Coordinated DFM, heat treatment, precision grinding and inspection',
  'Manufactured through our vetted specialty blade manufacturing network',
  'Supplied with EN 10204 3.1 material traceability and CMM dimensional inspection reports',
  'First-article approval before serial production',
  'One supplier network across circular, straight, carbide-tipped and coated blade specialists',
  'Fast-track replacement quote and reverse engineering from a worn sample',
  'Engineering response within one business day',
];

/**
 * Forbidden phrasings and their compliant replacements (docs/03 §1 A-chapter).
 * Used by the copy audit; kept here so the rule set has one home.
 */
export const FORBIDDEN_PHRASES: ReadonlyArray<{ from: string; to: string; level: string }> = [
  { from: 'Manufactured in-house', to: 'Manufactured to your specification', level: 'hard' },
  { from: 'Our factory', to: 'Our manufacturing network', level: 'hard' },
  { from: 'In-house vacuum furnace', to: 'Vacuum hardening performed at qualified partner plants', level: 'hard' },
  { from: 'In-house PVD coating', to: 'PVD coating applied at qualified partner plants', level: 'hard' },
  { from: 'OEM Authorized', to: 'Non-authorised aftermarket replacement', level: 'hard' },
  { from: 'Genuine OEM', to: 'Non-authorised aftermarket replacement', level: 'hard' },
  { from: 'In stock', to: 'Build-to-Order · Lead time confirmed in the quotation', level: 'hard' },
  { from: 'Ready to ship', to: 'Build-to-Order · Lead time confirmed in the quotation', level: 'hard' },
  { from: 'Our own production line', to: 'Matched to the production line best suited to the geometry', level: 'hard' },
  {
    from: 'We manufacture everything',
    to: 'We engineer and manage the supply of every blade we supply',
    level: 'hard',
  },
  {
    from: 'Our machinists',
    to: 'Qualified partner plants matched by geometry, material and coating capability',
    level: 'hard',
  },
];

/**
 * Mandatory disclaimer — required wherever a machine or brand name appears
 * (docs/03-合规词替换清单.md §2.3).
 */
export const BRAND_DISCLAIMER =
  'Named machine brands are referenced for compatibility context only. They do not imply authorisation, affiliation, or universal fit across that manufacturer\u2019s range. Parts are manufactured to buyer-approved drawings, OEM part specifications, or physical samples.';

/** Neutral closing disclaimer used on the homepage. */
export const NETWORK_DISCLAIMER =
  'Custom Machine Knives is an engineering-led supply chain for industrial machine knives. Production runs through a vetted network of specialised blade plants in Maanshan, China. Machine and brand names used on this site identify the equipment a blade fits only; we are not affiliated with, endorsed by or authorised by those manufacturers. Every part is confirmed against your own drawing, part number plus revision, or physical sample before production.';

/** Build-to-order wording — replaces any fixed lead-time promise. */
export const BUILD_TO_ORDER_NOTE =
  'Build-to-Order. Lead time is confirmed in the quotation and depends on geometry, material, heat treatment and any coating.';
