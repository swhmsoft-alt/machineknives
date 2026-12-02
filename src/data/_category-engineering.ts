// src/data/_category-engineering.ts
// ─────────────────────────────────────────────────────────────────────────────
// Typed content model for the /products/<category>/ level-1 landing pages.
//
// Why this file exists
// --------------------
// The /custom/ hub (src/data/_custom-page.ts) already carries a world-class
// engineering model — geometry, precision targets, failure diagnosis, quality
// gates. The five catalogue category pages were thin by comparison: a hero, a
// couple of SKU cards and a generic CTA.
//
// This module is the category-level *downscale* of that model. It is pure
// data: no view logic, no markup. Each level-1 category gets one record with
//
//   heroSpecs         → the three hard numbers rendered under the H1
//   geometryProfiles  → the edge / bevel geometry table (segment 3)
//   precisionTargets  → the dimensional control table (segment 3)
//   diagnoses         → the two failure modes this category actually causes
//                        (segment 4), each linking to the existing blog
//                        tools via topicHref()
//   oemMachineLines   → the machine families this blade family replaces
//
// Rules honoured here
// -------------------
//   • No invented OEM part numbers. Only machine family names are recorded;
//     the actual dimension / tooth-pitch data comes from the product files.
//   • Every diagnostic countermeasure is a real engineering measure with a
//     numeric target — the same style as /custom/.
//   • Internal links point only at blog topics that already exist
//     (src/data/topics.ts) so no new pages are required.
//
// Update CATEGORY_PAGES_LAST_REVIEWED whenever the on-page content changes
// materially so the freshness signal stays honest.
// ─────────────────────────────────────────────────────────────────────────────

import { topicHref } from '~/data/topics';

/** The five catalogue families that get an engineering landing page. */
export type Level1CategoryKey = 'circular' | 'straight' | 'serrated' | 'shear' | 'granulator';

/** Freshness signal for the category landing pages. */
export const CATEGORY_PAGES_LAST_REVIEWED = '2026-12-02';

/** One hard engineering number, rendered in the Hero spec strip. */
export interface HeroSpec {
  label: string;
  value: string;
}

/** One edge / bevel geometry option and the substrates it suits. */
export interface GeometryProfile {
  /** Short geometry name used as the row header. */
  profile: string;
  /** Angle / configuration detail. */
  geometry: string;
  /** Substrates this geometry is the right choice for. */
  substrates: string;
  /** The selection note a buyer actually needs. */
  note: string;
}

/** One dimensional control target and how it is held. */
export interface PrecisionTarget {
  /** What is controlled. */
  metric: string;
  /** The controlled value. */
  value: string;
  /** The process that holds it. */
  method: string;
}

/** A failure mode, its root cause and the countermeasure. */
export interface DiagnosisRow {
  failure: string;
  rootCause: string;
  solution: string;
  /** Numeric target of the countermeasure. */
  specs: string;
  /** Links to the existing blog tools. */
  links: ReadonlyArray<{ label: string; href: string }>;
}

/** The full engineering record for one level-1 category. */
export interface CategoryEngineering {
  /** Category key — must match the Level1Category slug used by the router. */
  key: Level1CategoryKey;
  /** Human label used in the SKU section heading. */
  label: string;
  /**
   * Context string pre-written into the RFQ workbench `requirements` field
   * so the sales engineer sees which category the enquiry came from.
   */
  rfqInterest: string;
  /** Three hard numbers under the H1. */
  heroSpecs: ReadonlyArray<HeroSpec>;
  /** Edge / bevel geometry table. */
  geometryProfiles: ReadonlyArray<GeometryProfile>;
  /** Dimensional control table. */
  precisionTargets: ReadonlyArray<PrecisionTarget>;
  /** The two failure modes this family causes most often. */
  diagnoses: ReadonlyArray<DiagnosisRow>;
  /** Machine families this blade family is built to replace. */
  oemMachineLines: ReadonlyArray<string>;
}

// ─── Circular slitter blades ────────────────────────────────────────────────

const CIRCULAR: CategoryEngineering = {
  key: 'circular',
  label: 'Circular Slitter Blades',
  rfqInterest: 'Circular Slitter Blades',
  heroSpecs: [
    { label: 'Dimensional tolerance', value: '± 0.01 mm OD · ≤ 0.003 mm axial runout' },
    { label: 'Cutting face finish', value: 'Ra ≤ 0.1 µm mirror-ground' },
    { label: 'Engineering turnaround', value: 'Quote in 1 business day · dispatch in 2–3 weeks' },
  ],
  geometryProfiles: [
    {
      profile: 'Single Bevel',
      geometry: '15°–25° one-sided bevel',
      substrates: 'BOPP / PET film, paper, label stock',
      note: 'Sharpest and cheapest. Not for glass-filled or foil-laminated media.',
    },
    {
      profile: 'Double Bevel',
      geometry: '15°–25° symmetric both faces',
      substrates: 'Aluminium foil, tape, paper, laminate',
      note: 'Balanced support on both sides — the right choice when a blade is re-sleeved.',
    },
    {
      profile: 'Dished (Cup) Slitter',
      geometry: '0.5–2.0 mm dish across the body',
      substrates: 'Corrugated board, multi-ply, stiff web',
      note: 'Resists wandering and vibration on thick, rigid webs.',
    },
    {
      profile: 'Pneumatic Crush Cut',
      geometry: 'Conical 15°–30°, disc without a bore',
      substrates: 'Aluminium cans, PET bottle flakes',
      note: 'Runs in a pneumatic slitter station — no shaft, no bearing housing.',
    },
  ],
  precisionTargets: [
    { metric: 'Outer diameter', value: '± 0.01 mm', method: 'Five-axis CNC profile grinding, CMM on every blade' },
    { metric: 'Axial runout', value: '≤ 0.003 mm', method: 'Balanced body, double-sided grinding in one setup' },
    {
      metric: 'Cutting-face roughness',
      value: 'Ra ≤ 0.1 µm',
      method: 'Constant-temperature belt grinding, per-batch reading',
    },
    { metric: 'Flatness', value: '≤ 0.005 mm', method: 'Stress-relieved before the final grind' },
    { metric: 'Hardness', value: 'HRC 58–62', method: 'Vacuum quench, double temper, optional −196 °C cryo' },
  ],
  diagnoses: [
    {
      failure: 'Galling, adhesive build-up and film melting at high slitting speed',
      rootCause:
        'Friction heat at the edge lets packaging film or adhesive weld onto the blade face. A coarsely ground face (Ra above 0.4 µm) accelerates it.',
      solution:
        'Mirror-grind the cutting face to Ra ≤ 0.1 µm and apply PTFE or low-friction DLC, with single- or double-bevel geometry tuned to the substrate.',
      specs: 'Ra ≤ 0.1 µm · friction coefficient reduced by more than 60%',
      links: [
        { label: 'Coating comparison', href: topicHref('coatings-comparison') },
        { label: 'Troubleshooting guides', href: topicHref('troubleshooting') },
      ],
    },
    {
      failure: 'Edge chipping on glass-filled film, tape and foil laminates',
      rootCause:
        'Glass fibre, calcium carbonate filler or metal foil abrades the edge far faster than the base substrate would, and residual austenite left by heat treatment adds internal stress at the edge.',
      solution:
        'Move onto a tough refined-carbide matrix (DC53 or ASP-23) with vacuum quench plus −196 °C cryogenic treatment; sub-micron tungsten carbide where the feed is continuously abrasive.',
      specs: 'HRC 58–61 (± 1) · DC53 + cryogenic treatment',
      links: [
        { label: 'Material comparison', href: topicHref('material-comparison') },
        { label: 'Material grade converter', href: topicHref('material-grade-converter') },
      ],
    },
  ],
  oemMachineLines: [
    'Kampf',
    'Atlas',
    'Tidland',
    'Dienes',
    'Goebel',
    'Bielomatik',
    'Pasaban',
    'Rotomec',
    'Klockner-Bartelt',
  ],
};

// ─── Straight machine knives ────────────────────────────────────────────────

const STRAIGHT: CategoryEngineering = {
  key: 'straight',
  label: 'Straight Machine Knives',
  rfqInterest: 'Straight Machine Knives',
  heroSpecs: [
    { label: 'Flatness control', value: '≤ 0.005 mm over full blade length' },
    { label: 'Edge geometry', value: '15 µm micro-hone · 18° clearance (tissue duty)' },
    { label: 'Engineering turnaround', value: 'Quote in 1 business day · dispatch in 2–3 weeks' },
  ],
  geometryProfiles: [
    {
      profile: 'Single Bevel (Top Knife)',
      geometry: '18°–25° rake, one face relieved',
      substrates: 'Paper, tissue, film, non-woven',
      note: 'The primary top knife on sheeters and slitter-rewinders.',
    },
    {
      profile: 'Double Bevel (Bed Knife)',
      geometry: '10°–18° symmetric, both faces relieved',
      substrates: 'Tissue, non-woven, coated board',
      note: 'Wear is shared between two edges — preferred on high-speed tissue lines.',
    },
    {
      profile: 'Micro-Hone Guillotine',
      geometry: '0°–3° included angle, 10–30 µm hone',
      substrates: 'Film, laminate, label stock',
      note: 'The hone width, not the steel grade, is what controls burr here.',
    },
    {
      profile: 'Trimmer / Scraper Straight',
      geometry: '25°–30° rake, heavy section',
      substrates: 'Corrugated, board, fibre',
      note: 'A more open rake for thick, fibrous webs.',
    },
  ],
  precisionTargets: [
    { metric: 'Flatness over 1000 mm', value: '≤ 0.005 mm', method: 'Double-sided constant-temperature grinding' },
    {
      metric: 'Parallelism, top knife to bed knife',
      value: '≤ 0.005 mm',
      method: 'Matched pair measured together on the CMM',
    },
    { metric: 'Straightness', value: '≤ 0.10 mm per 1000 mm', method: 'CNC milling of the blank before grinding' },
    { metric: 'Edge micro-hone', value: '10–30 µm', method: 'Diamond hone finishing per application' },
    { metric: 'Hardness', value: 'HRC 58–62', method: 'Vacuum quench, double temper' },
  ],
  diagnoses: [
    {
      failure: 'Line wander and chatter on a high-speed web',
      rootCause:
        'Flatness and parallelism between the top knife and the bed knife are insufficient, so the cutting point migrates across the sheet instead of staying on one line.',
      solution:
        'Double-sided constant-temperature grinding with flatness and parallelism locked to ≤ 0.005 mm, and a thermal-expansion allowance written into the drawing.',
      specs: 'Flatness and parallelism ≤ 0.005 mm · 100% CMM report',
      links: [
        { label: 'Troubleshooting guides', href: topicHref('troubleshooting') },
        { label: 'Material grade converter', href: topicHref('material-grade-converter') },
      ],
    },
    {
      failure: 'Burr and curl along the slit edge',
      rootCause:
        'An over-sharp edge (micro-hone under 5 µm) with too little clearance angle makes the web curl plastically instead of parting cleanly.',
      solution:
        'Set a 15 µm micro-hone with an 18° clearance angle for high-speed tissue duty, and move to a tougher matrix (DC53) rather than chasing hardness.',
      specs: '15 µm hone · 18° clearance · burr ≤ 50 µm',
      links: [
        { label: 'Material comparison', href: topicHref('material-comparison') },
        { label: 'Coating comparison', href: topicHref('coatings-comparison') },
      ],
    },
  ],
  oemMachineLines: ['Bedford', 'Tidland', 'Maxwell', 'Dornier', 'Harris', 'BCE', 'Windmöller'],
};

// ─── Serrated blades ────────────────────────────────────────────────────────

const SERRATED: CategoryEngineering = {
  key: 'serrated',
  label: 'Serrated Industrial Blades',
  rfqInterest: 'Serrated Industrial Blades',
  heroSpecs: [
    { label: 'Tooth pitch range', value: '6–32 TPI (V / Hook / Scallop)' },
    { label: 'Tooth form tolerance', value: '± 0.05 mm pitch, gauged per 10 teeth' },
    { label: 'Engineering turnaround', value: 'Quote in 1 business day · dispatch in 2–3 weeks' },
  ],
  geometryProfiles: [
    {
      profile: 'V-Tooth',
      geometry: '30°–60° included, sharp apex',
      substrates: 'Film, paper, tear strip',
      note: 'Clean tear for easy-open packaging and label stock.',
    },
    {
      profile: 'Hook-Tooth',
      geometry: '60°–75°, forward rake',
      substrates: 'Foil, thick film, laminate',
      note: 'Pulls material into the cut; handles tough multilayer structures.',
    },
    {
      profile: 'Scallop-Tooth',
      geometry: 'Rounded gullets, decorative arc',
      substrates: 'Laminated paper, gift wrap',
      note: 'Soft, decorative edge that will not cut the face of the pack.',
    },
    {
      profile: 'Straight / Slotted Tooth',
      geometry: 'Square gullets, constant pitch',
      substrates: 'Perforation, easy-tear, venting',
      note: 'The perforation form — pitch is set by the stripper, not by the blade alone.',
    },
  ],
  precisionTargets: [
    {
      metric: 'Tooth pitch',
      value: '6 / 8 / 10 / 12 / 16 / 24 / 32 TPI',
      method: 'Broaching or form-grinding on a master profile',
    },
    { metric: 'Tooth form tolerance', value: '± 0.05 mm', method: 'Optical comparator against the master tooth form' },
    { metric: 'Blade flatness', value: '≤ 0.005 mm', method: 'Surface grinding before tooth forming' },
    { metric: 'Hardness', value: 'HRC 56–60', method: 'Vacuum quench, double temper' },
    { metric: 'Edge micro-hone', value: '≤ 0.05 µm', method: 'Final honing pass after tooth forming' },
  ],
  diagnoses: [
    {
      failure: 'Tooth-root chipping and broken gullets',
      rootCause:
        'Stress concentrates at the sharp gullet root. A cold-formed tooth with no hone radius in the root initiates a crack that then runs into the body of the blade.',
      solution:
        'Specify a 0.05–0.10 mm hone radius in the gullet root, use a tough matrix (DC53 / ASP-23) with cryogenic treatment, and deburr the root after forming rather than leaving a sharp burr.',
      specs: 'Root hone radius 0.05–0.10 mm · HRC 58–61',
      links: [
        { label: 'Material comparison', href: topicHref('material-comparison') },
        { label: 'Materials encyclopedia', href: topicHref('materials-encyclopedia') },
      ],
    },
    {
      failure: 'Thread-like drag and fuzzy edges on film',
      rootCause:
        'Grinding marks left along the tooth flank act as a secondary rake and tear the film instead of parting it, which shows up as drag on the web and poor register downstream.',
      solution:
        'Finish the tooth flank to Ra ≤ 0.4 µm along the cutting direction and specify a tooth profile with a positive rake so the tooth climbs into the material rather than dragging.',
      specs: 'Flank Ra ≤ 0.4 µm · positive rake',
      links: [
        { label: 'Coating comparison', href: topicHref('coatings-comparison') },
        { label: 'Troubleshooting guides', href: topicHref('troubleshooting') },
      ],
    },
  ],
  oemMachineLines: ['Ishida', 'Multivac', 'Ulma', 'Bosch', 'Krones', 'SIG', 'Herma'],
};

// ─── Shear blades ───────────────────────────────────────────────────────────

const SHEAR: CategoryEngineering = {
  key: 'shear',
  label: 'Industrial Shear Blades',
  rfqInterest: 'Industrial Shear Blades',
  heroSpecs: [
    { label: 'Cutting capacity', value: 'Mild steel plate up to 12 mm' },
    { label: 'Bevel angle', value: '1.5° / 2° / 3°, single or reversible four-edge' },
    { label: 'Engineering turnaround', value: 'Large-tool review in 1 business day' },
  ],
  geometryProfiles: [
    {
      profile: 'Single Bevel Shear',
      geometry: '1.5°–3° rake, one face relieved',
      substrates: 'Mild steel plate',
      note: 'Simpler to regrind; the standard form for thinner plate.',
    },
    {
      profile: 'Reversible Four-Edge',
      geometry: 'Four usable edges per blade',
      substrates: 'Stainless, mixed plate, scrap',
      note: 'Doubles the service life between changes and reduces stock.',
    },
    {
      profile: 'Swing-Beam Heavy Section',
      geometry: '2°–3°, thick body with reinforced spine',
      substrates: 'Plate up to 12 mm, structural sections',
      note: 'Built to absorb the impact load of long, heavy cuts.',
    },
    {
      profile: 'Fine-Finish Shear',
      geometry: '1.5°–2°, honed cutting face',
      substrates: 'Aluminium, stainless, visible-edge sheet',
      note: 'For cut edges the customer actually sees.',
    },
  ],
  precisionTargets: [
    {
      metric: 'Blade length up to 1000 mm',
      value: '± 0.01 mm',
      method: 'Five-axis CNC profile grinding, CMM on every blade',
    },
    { metric: 'Flatness', value: '≤ 0.02 mm', method: 'Surface grinding with stress relief between passes' },
    { metric: 'Bevel angle', value: '± 0.5°', method: 'Verified per edge on the grinder' },
    { metric: 'Hardness', value: 'HRC 55–60', method: 'Shock-resistant grade, vacuum quench, double temper' },
    { metric: 'Edge retention', value: '3–4 usable edges per blade', method: 'Reversible four-edge geometry' },
  ],
  diagnoses: [
    {
      failure: 'Edge chipping after a few thousand cuts',
      rootCause:
        'Impact load from a misaligned hold-down or a scaled plate edge exceeds the toughness of the selected grade, and the shock concentrates on the very edge of the bevel.',
      solution:
        'Select a shock-resistant grade (H13 or 6CrW2Si) where impact loads dominate, widen the bevel angle to spread the load, and correct the hold-down alignment before blaming the steel.',
      specs: 'H13 / 6CrW2Si · HRC 55–60 · bevel 3°',
      links: [
        { label: 'Material comparison', href: topicHref('material-comparison') },
        { label: 'Material grade converter', href: topicHref('material-grade-converter') },
      ],
    },
    {
      failure: 'Blade fractures across the body instead of dulling',
      rootCause:
        'The grade is too hard and too brittle for the shock duty. A hard edge on a large body stores energy and releases it as a clean fracture rather than as gradual wear.',
      solution:
        'Drop one hardness band and double-temper for toughness, and specify a reversible four-edge geometry so a chipped blade can be rotated instead of scrapped.',
      specs: 'HRC 52–57 · double temper · four-edge reversible',
      links: [
        { label: 'Materials encyclopedia', href: topicHref('materials-encyclopedia') },
        { label: 'Troubleshooting guides', href: topicHref('troubleshooting') },
      ],
    },
  ],
  oemMachineLines: ['Thalgo', 'Faccin', 'Durma', 'Erichsen', 'Messer', 'Ferrari', 'Gong'],
};

// ─── Granulator knives ──────────────────────────────────────────────────────

const GRANULATOR: CategoryEngineering = {
  key: 'granulator',
  label: 'Granulator Knives',
  rfqInterest: 'Granulator Knives',
  heroSpecs: [
    { label: 'Rotor-to-bed clearance', value: '0.1–0.3 mm, matched rotor/stator sets' },
    { label: 'Edge retention', value: 'Four reversible edges per rotor knife' },
    { label: 'Engineering turnaround', value: 'Quote in 1 business day · dispatch in 2–3 weeks' },
  ],
  geometryProfiles: [
    {
      profile: 'Rotor Knife (Moving)',
      geometry: '30°–40° bevel, 2–4 usable edges',
      substrates: 'Rigid plastics, film, injection scrap',
      note: 'Cuts against the stationary bed; the clearance is what does the work.',
    },
    {
      profile: 'Bed / Stator Knife',
      geometry: '0°–3° rake, single edge',
      substrates: 'Rigid plastics, rubber, filled feedstock',
      note: 'The anvil. Its wear sets the effective gap, so it is replaced as a set.',
    },
    {
      profile: 'Carbide-Tipped Rotor',
      geometry: '30°–40° with tungsten-carbide insert',
      substrates: 'Glass-filled, contaminated recycling feed',
      note: 'For the most abrasive feed, where HSS edge life is measured in hours.',
    },
    {
      profile: 'Revolving Multi-Edge Rotor',
      geometry: '4 × 30°–35° bevel, indexed on a splined hub',
      substrates: 'High-volume post-consumer recycling',
      note: 'Four regrinds per blade — the cheapest way to raise uptime per euro.',
    },
  ],
  precisionTargets: [
    { metric: 'Flatness', value: '± 0.02 mm', method: 'CNC milling of the rotor slot, stress-relieved' },
    { metric: 'Bevel angle', value: '30° / 35° / 40°', method: 'Form-ground on a dedicated bevel machine' },
    { metric: 'Rotor-to-bed clearance', value: '0.1–0.3 mm', method: 'Set per material at commissioning' },
    { metric: 'Hardness', value: 'HRC 58–62', method: 'Vacuum quench, double temper' },
    { metric: 'Hub bore', value: 'H7 fit, keyway per machine', method: 'Boring and reaming on the machine hub' },
  ],
  diagnoses: [
    {
      failure: 'Chipping on glass-fibre reinforced feedstock',
      rootCause:
        'Glass fibre is the abrasive — it cuts the edge like a saw rather than wearing it. A high-carbon grade chips at the impact line where the fibre bundle breaks.',
      solution:
        'Move onto a tough matrix (DC53) with cryogenic treatment and a reinforced micro-hone, or use a carbide-tipped rotor when the contamination rate is consistently high.',
      specs: 'DC53 + cryo · HRC 58–61 · carbide tip for abrasive duty',
      links: [
        { label: 'Material comparison', href: topicHref('material-comparison') },
        { label: 'Material grade converter', href: topicHref('material-grade-converter') },
      ],
    },
    {
      failure: 'Broken knife after a metal impact',
      rootCause:
        'Foreign metal in the feed stream loads the edge far beyond the cutting force. A hard, low-toughness grade then fractures instead of yielding.',
      solution:
        'Specify a shock-resistant grade (H13 / 6CrW2Si) at a lower hardness band, add a thick transition radius behind the edge, and fit a magnet or metal separator upstream of the granulator.',
      specs: 'H13 · HRC 52–56 · thick transition radius',
      links: [
        { label: 'Materials encyclopedia', href: topicHref('materials-encyclopedia') },
        { label: 'Troubleshooting guides', href: topicHref('troubleshooting') },
      ],
    },
  ],
  oemMachineLines: ['Rapid', 'Cumberland', 'Herbold', 'Mitterer', 'Weima', 'Shred Tech'],
};

// ─── Registry ───────────────────────────────────────────────────────────────

/**
 * The engineering record for every level-1 category that gets an engineering
 * landing page. Keyed by the category slug used by the router, so the page
 * template can look a record up with the slug it already has.
 */
export const CATEGORY_ENGINEERING: Record<Level1CategoryKey, CategoryEngineering> = {
  circular: CIRCULAR,
  straight: STRAIGHT,
  serrated: SERRATED,
  shear: SHEAR,
  granulator: GRANULATOR,
};

/**
 * Look up the engineering record for a category slug. Returns undefined for
 * slugs outside the five catalogue families (e.g. 'custom'), so the page
 * template can degrade gracefully instead of crashing.
 */
export function getCategoryEngineering(slug: string): CategoryEngineering | undefined {
  return (CATEGORY_ENGINEERING as Record<string, CategoryEngineering>)[slug];
}
