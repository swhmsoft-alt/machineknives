// src/data/_axis-catalog.ts
// ─────────────────────────────────────────────────────────────────────────────
// Pure data for the two-axis product centre (Blades By Shape / Blades By Industry).
//
// Rules honoured here
//   • Strict data–view separation: no markup, no component imports.
//   • No product detail pages exist for these entries — a category page is the
//     only page. Every item is a blade TYPE, never a supplier SKU.
//   • No supplier identity, no source URL, no source image, no supplier copy.
//   • No invented specifications. Every dimension / hardness / tolerance is
//     stated as "per drawing"; only material grades already used site-wide
//     (D2, SKD11, M2 HSS, carbide) are named.
//   • `evidence` records where the item list came from:
//       'supplier-category-list' — grouped from supplier category listings
//       'category-page-only'     — axis exists, no item-level data collected
//   • `reviewRequired` is true on every entry until a human signs it off.
// ─────────────────────────────────────────────────────────────────────────────

export type AxisKind = 'shape' | 'industry';

export interface AxisEntry {
  /** URL segment under /products/. */
  slug: string;
  axis: AxisKind;
  /** Short label used in navigation and pills. */
  navLabel: string;
  /** Visible <h1>. */
  h1: string;
  seoTitle: string;
  seoDescription: string;
  /** One-paragraph positioning copy. */
  intro: string;
  /** Blade types offered on this axis. Generic type names only. */
  items: string[];
  /** Where the item list came from. */
  evidence: 'supplier-category-list' | 'category-page-only';
  /** Number of de-duplicated supplier groups behind the item list (null = unknown). */
  sourceGroupCount: number | null;
  /** Hero image — placeholder until real photography is supplied. */
  heroImage: string;
  reviewRequired: boolean;
  /** ISO date of the human sign-off; present once reviewRequired is false. */
  reviewedAt?: string;
}

const PLACEHOLDER_HERO = '/images/products/axis-placeholder.svg';

/** Material grades already used across the site; no new claims are introduced. */
export const AXIS_MATERIALS = ['D2', 'SKD11', 'M2 HSS', 'tungsten carbide'];

/** Shown on every axis page: nothing is published as a fixed specification. */
export const AXIS_SPEC_POLICY =
  'Dimensions, bevel angles, hardness and tolerances are manufactured to your drawing or sample. No fixed catalogue specification is published for this category.';

export const SHAPE_AXIS_ENTRIES: AxisEntry[] = [
  {
    slug: 'pointed-tip',
    axis: 'shape',
    navLabel: 'Pointed Tip',
    h1: 'Pointed Tip Blades & Knives',
    seoTitle: 'Pointed Tip Blades — Custom Machine Knives',
    seoDescription:
      'Pointed tip machine knives made to drawing: piercing, punching and insertion blades in D2, SKD11, M2 HSS and carbide.',
    intro:
      'Pointed tip blades are ground for piercing, punching and insertion work where the tip geometry decides the cut. Tip angle, edge radius and relief are set from your drawing or from a worn sample.',
    items: ['Piercing tip blades', 'Insertion and stabbing knives', 'Punch-tip blades', 'Pointed slitter knives'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'razor',
    axis: 'shape',
    navLabel: 'Industrial Razor Blades',
    h1: 'Industrial Razor Blades & Slit Knives',
    seoTitle: 'Industrial Razor Blades — Custom Machine Knives',
    seoDescription:
      'Industrial razor blades and single-edge slit knives made to drawing for film, foil, tape and non-woven converting.',
    intro:
      'Industrial razor blades are thin single- and double-edge knives used on razor slitters and converting lines. Edge thickness, bevel and corner radius are ground to your slitter setup.',
    items: ['Single-edge razor slitter blades', 'Double-edge razor blades', 'Slit knives for film and foil', 'Razor blades for non-woven lines'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'saw',
    axis: 'shape',
    navLabel: 'Saw Blades',
    h1: 'Saw Blades & Toothed Cutting Knives',
    seoTitle: 'Saw Blades — Custom Machine Knives',
    seoDescription:
      'Saw blades and toothed cutting knives made to drawing for metal fabrication, wood and composite cutting.',
    intro:
      'Saw blades and toothed cutting knives are produced with tooth profiles, pitch and set matched to the material and feed rate. Tooth geometry is confirmed against your drawing before production.',
    items: ['Metal cutting saw blades', 'Wood and composite saw blades', 'Toothed cutting knives', 'Segmented and carbide-tipped saw blades'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 2,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'carbide',
    axis: 'shape',
    navLabel: 'Carbide Knives',
    h1: 'Carbide Knives & Carbide-Tipped Blades',
    seoTitle: 'Carbide Knives — Custom Machine Knives',
    seoDescription:
      'Carbide knives and carbide-tipped blades made to drawing for abrasive, high-wear cutting applications.',
    intro:
      'Carbide knives are used where tool steel edges wear too fast: abrasive, high-speed or contaminated cutting. Grade, tip geometry and brazing or solid-carbide construction are selected per application.',
    items: ['Solid carbide knives', 'Carbide-tipped blades', 'Carbide inserts for cutting knives', 'Carbide granulator and shredder knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 1,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
];

export const INDUSTRY_AXIS_ENTRIES: AxisEntry[] = [
  {
    slug: 'packaging',
    axis: 'industry',
    navLabel: 'Packaging',
    h1: 'Blades for Packaging Lines',
    seoTitle: 'Packaging Blades — Custom Machine Knives',
    seoDescription:
      'Machine knives for packaging lines: form-fill-seal, pouch, tray and wrapping applications, made to drawing.',
    intro:
      'Packaging lines cut film, laminate, foil and tray material at high speed. We supply the knives and blades these lines consume, ground to the machine manufacturer’s geometry.',
    items: ['Form-fill-seal knives', 'Pouch and bag cutting blades', 'Tray and lid cutting knives', 'Wrapping and overwrap blades'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 5,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'paper-cutting',
    axis: 'industry',
    navLabel: 'Paper Cutting',
    h1: 'Blades for Paper Cutting & Converting',
    seoTitle: 'Paper Cutting Blades — Custom Machine Knives',
    seoDescription:
      'Paper cutting blades for sheeters, rewinders, trimmers and pulp lines, made to drawing in D2, SKD11 and M2 HSS.',
    intro:
      'Paper and pulp converting consumes blades on sheeters, rewinders, trimmers and roll cutters. Geometry is matched to the machine and to the paper grade so the edge stays clean across the shift.',
    items: ['Sheeter and cross-cut blades', 'Rewinder and slitter blades', 'Paper roll and log saws', 'Edge trimming knives', 'Guillotine paper knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 16,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'food-processing',
    axis: 'industry',
    navLabel: 'Food Processing',
    h1: 'Blades for Food Processing',
    seoTitle: 'Food Processing Blades — Custom Machine Knives',
    seoDescription:
      'Food processing blades and slicing knives made to drawing for cutting, portioning and slicing lines.',
    intro:
      'Food processing blades are ground for clean cuts and stable edges on slicing, portioning and dicing lines. Material and finish are selected for the product and the washdown regime.',
    items: ['Slicing and portioning blades', 'Dicing and cubing knives', 'Food cutting machine blades', 'Slaughter and processing line knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 5,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'rubber-tire',
    axis: 'industry',
    navLabel: 'Rubber & Tire',
    h1: 'Blades for Rubber & Tire Processing',
    seoTitle: 'Rubber & Tire Blades — Custom Machine Knives',
    seoDescription:
      'Rubber and tire processing blades for cutting, shredding and recycling lines, made to drawing.',
    intro:
      'Rubber and tire processing is abrasive and shock-loaded. Blades are built with the edge geometry and grade that hold up on cutting, shredding and recycling lines.',
    items: ['Rubber cutting knives', 'Tire processing and shredding blades', 'Rubber recycling blades', 'Rubber strip and sheet cutting knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 13,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'textile-nonwoven',
    axis: 'industry',
    navLabel: 'Textile & Non-woven',
    h1: 'Blades for Textile & Non-woven Cutting',
    seoTitle: 'Textile & Non-woven Blades — Custom Machine Knives',
    seoDescription:
      'Textile and non-woven cutting blades for cross-cutters, slitters and fabric cutting machines, made to drawing.',
    intro:
      'Textile and non-woven lines need edges that cut fibre without fraying. We grind blades for cross-cutters, slitters and fabric cutting machines to the machine geometry.',
    items: ['Fabric cross-cut blades', 'Non-woven slitting knives', 'Textile cutting machine blades', 'Fibre and web cutting knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 9,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'meat-poultry',
    axis: 'industry',
    navLabel: 'Meat & Poultry',
    h1: 'Blades for Meat & Poultry Processing',
    seoTitle: 'Meat & Poultry Blades — Custom Machine Knives',
    seoDescription:
      'Meat and poultry processing blades for portioning, deboning and cutting lines, made to drawing.',
    intro:
      'Meat and poultry lines run blades on portioning, deboning and cutting equipment. Edge geometry and material are selected for the cut and for the cleaning regime.',
    items: ['Portioning and cutting blades', 'Deboning knives', 'Poultry processing line blades', 'Grinder and emulsifier plates and knives'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'plastic-cutting',
    axis: 'industry',
    navLabel: 'Plastic Cutting',
    h1: 'Blades for Plastic Cutting & Recycling',
    seoTitle: 'Plastic Cutting Blades — Custom Machine Knives',
    seoDescription:
      'Plastic cutting and recycling blades for granulators, shredders and sheet lines, made to drawing.',
    intro:
      'Plastic cutting covers sheet, film and recycled material. Blades are ground for granulators, shredders and cutting lines, with the edge and grade matched to the polymer and the contamination level.',
    items: ['Plastic recycling blades', 'Granulator and shredder knives', 'Plastic sheet and film cutting knives', 'Chemical and polymer processing blades'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 13,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
];

const INDUSTRY_AXIS_ENTRIES_2: AxisEntry[] = [
  {
    slug: 'metalworking',
    axis: 'industry',
    navLabel: 'Metalworking',
    h1: 'Blades for Metalworking & Slitting',
    seoTitle: 'Metalworking Blades — Custom Machine Knives',
    seoDescription:
      'Metalworking blades: shear knives, slitting knives, foil cutters and punching blades, made to drawing.',
    intro:
      'Metalworking consumes shear knives, slitting knives and punching blades across plate, coil, foil and tube lines. Geometry and grade are matched to the material and the machine.',
    items: ['Shear and guillotine knives', 'Coil slitting knives', 'Foil and thin-metal cutting knives', 'Punching and piercing blades', 'Metal cutting saw blades', 'Rolling mill and mill knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 21,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'leather-cutting',
    axis: 'industry',
    navLabel: 'Leather Cutting',
    h1: 'Blades for Leather Cutting',
    seoTitle: 'Leather Cutting Blades — Custom Machine Knives',
    seoDescription: 'Leather cutting knives and blades for splitting, skiving and cutting machines, made to drawing.',
    intro:
      'Leather cutting needs a clean, non-fraying edge on splitting, skiving and cutting machines. Blades are ground to the machine geometry and to the hide thickness.',
    items: ['Leather splitting knives', 'Skiving and shaving blades', 'Leather cutting machine blades', 'Die-cutting and trimming knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 9,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'divider-machine',
    axis: 'industry',
    navLabel: 'Divider Machine Blade',
    h1: 'Divider Machine Blades',
    seoTitle: 'Divider Machine Blades — Custom Machine Knives',
    seoDescription: 'Divider machine blades made to drawing for dividing, splitting and separating lines.',
    intro:
      'Divider machine blades separate material into lanes or portions on dividing lines. Edge geometry, thickness and mounting are produced to the machine drawing.',
    items: ['Divider machine blades', 'Lane separating knives', 'Splitting and dividing knives'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'carton-cutting',
    axis: 'industry',
    navLabel: 'Carton Cutting',
    h1: 'Blades for Carton Cutting',
    seoTitle: 'Carton Cutting Blades — Custom Machine Knives',
    seoDescription: 'Carton cutting blades for carton erecting, slotting and cutting machines, made to drawing.',
    intro:
      'Carton cutting blades run on erecting, slotting and cutting machines. We grind them to the machine geometry so the board is cut cleanly without crushing.',
    items: ['Carton cutting knives', 'Slotting and scoring blades', 'Carton erector blades'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'cardboard',
    axis: 'industry',
    navLabel: 'Cardboard',
    h1: 'Blades for Cardboard & Corrugated Cutting',
    seoTitle: 'Cardboard Cutting Blades — Custom Machine Knives',
    seoDescription: 'Cardboard and corrugated cutting blades for slitting, scoring and cross-cutting lines, made to drawing.',
    intro:
      'Cardboard and corrugated board are cut on slitting, scoring and cross-cutting lines. Blades are ground to the machine geometry and to the board grade.',
    items: ['Corrugated slitting knives', 'Scoring and creasing blades', 'Cross-cut and cut-off blades', 'Board trimming knives'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'lithium-electrode',
    axis: 'industry',
    navLabel: 'Lithium Electrode',
    h1: 'Blades for Lithium Electrode Slitting',
    seoTitle: 'Lithium Electrode Blades — Custom Machine Knives',
    seoDescription: 'Slitting and splitting blades for lithium battery electrode production, made to drawing.',
    intro:
      'Electrode slitting and splitting blades are ground for clean, burr-free edges on coated foil. Geometry and finish are set from your drawing and the machine setup.',
    items: ['Electrode slitting blades', 'Electrode splitting knives', 'Coated foil cutting blades'],
    evidence: 'category-page-only',
    sourceGroupCount: null,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
  {
    slug: 'wood-garden',
    axis: 'industry',
    navLabel: 'Wood & Garden',
    h1: 'Blades for Wood & Garden Processing',
    seoTitle: 'Wood & Garden Blades — Custom Machine Knives',
    seoDescription: 'Wood processing, landscaping and garden machinery blades made to drawing.',
    intro:
      'Wood and garden processing covers woodworking, landscaping and garden machinery. Blades are ground to the machine geometry with the tooth or edge profile the material requires.',
    items: ['Woodworking cutting blades', 'Landscaping and mower blades', 'Garden machinery knives', 'Wood slicing and chipping knives'],
    evidence: 'supplier-category-list',
    sourceGroupCount: 8,
    heroImage: PLACEHOLDER_HERO,
    reviewRequired: true,
  },
];

/**
 * Human review status for the axis copy and item lists.
 *
 * Signed off on 2026-12-07: every entry's `h1`, SEO copy, intro and blade-type
 * list was approved, including the seven `category-page-only` entries.
 *
 * Shape attribution for the supplier records without shape evidence is still
 * open — the industry axis is the primary axis and is complete.
 */
const AXIS_REVIEW_REQUIRED = false;
const AXIS_REVIEWED_AT = '2026-12-07';

/** Every axis entry, shape axis first. */
export const AXIS_CATALOG: AxisEntry[] = [
  ...SHAPE_AXIS_ENTRIES,
  ...INDUSTRY_AXIS_ENTRIES,
  ...INDUSTRY_AXIS_ENTRIES_2,
].map((entry) => ({ ...entry, reviewRequired: AXIS_REVIEW_REQUIRED, reviewedAt: AXIS_REVIEWED_AT }));

const AXIS_BY_SLUG = new Map(AXIS_CATALOG.map((entry) => [entry.slug, entry]));

export function getAxisEntry(slug: string): AxisEntry | undefined {
  return AXIS_BY_SLUG.get(slug);
}

export function getAxisEntries(kind: AxisKind): AxisEntry[] {
  return AXIS_CATALOG.filter((entry) => entry.axis === kind);
}
