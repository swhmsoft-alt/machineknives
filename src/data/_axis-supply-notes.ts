// src/data/_axis-supply-notes.ts
// ─────────────────────────────────────────────────────────────────────────────
// Supply notes for the axis category pages.
//
// Every value below is taken from the scraped supplier records held in
// src/data/supplier-aggregation/raw/. Nothing is invented:
//
//   • `operations` / `typesOnRecord` / `materialsOnRecord` /
//     `industriesOnRecord` / `machinesOnRecord` are the technical terms that
//     appear in the source records for that axis, re-ordered and de-duplicated.
//   • `specsOnRecord` only ever contains a value that literally exists on the
//     record. An empty array means "no specification on record" and the page
//     falls back to the per-drawing statement.
//   • Supplier names, brands, source URLs, source images and marketing
//     sentences are deliberately excluded.
//   • Machine brand names that appear in the source records are NOT published.
//
// `basis`:
//   'category-record' — the axis has a source record with technical detail
//   'category-list'   — only the category's product listing was collected
//   'none'            — no technical detail was collected for this axis
// ─────────────────────────────────────────────────────────────────────────────

export interface AxisSupplyNote {
  slug: string;
  basis: 'category-record' | 'category-list' | 'none';
  /** Cutting operations named in the source records. */
  operations: string[];
  /** Blade types / shapes named in the source records. */
  typesOnRecord: string[];
  /** Material grades named in the source records. */
  materialsOnRecord: string[];
  /** Industries / materials being cut named in the source records. */
  industriesOnRecord: string[];
  /** Machines named in the source records. */
  machinesOnRecord: string[];
  /** Specification values that exist on the source records. */
  specsOnRecord: { label: string; value: string }[];
}

const EMPTY = {
  operations: [] as string[],
  typesOnRecord: [] as string[],
  materialsOnRecord: [] as string[],
  industriesOnRecord: [] as string[],
  machinesOnRecord: [] as string[],
  specsOnRecord: [] as { label: string; value: string }[],
};

export const AXIS_SUPPLY_NOTES: Record<string, AxisSupplyNote> = {
  circular: {
    slug: 'circular',
    basis: 'category-record',
    operations: ['slitting', 'slicing', 'trimming', 'grinding', 'hobbing'],
    typesOnRecord: [
      'Circular dished knives',
      'Circular slitting knives',
      'Bottom slitting knives',
      'Grinding blades',
      'Hobbing cutters',
    ],
    materialsOnRecord: [],
    industriesOnRecord: [
      'product processing',
      'woodworking',
      'plastic processing',
      'rubber production',
      'book printing',
      'newspaper printing',
    ],
    machinesOnRecord: [
      'plastic cutting machines',
      'rubber cutting machines',
      'rubber slicing machines',
      'pipe cutting machines',
    ],
    specsOnRecord: [{ label: 'Thickness on record', value: '1.6 – 6.5 mm' }],
  },

  straight: {
    slug: 'straight',
    basis: 'category-record',
    operations: ['cutting', 'slicing', 'scoring', 'creasing', 'trimming', 'slitting'],
    typesOnRecord: [],
    materialsOnRecord: ['carbon tool steel 9CrSi', 'SAE52100', 'D2', 'SKD-11', '1.2379'],
    industriesOnRecord: ['food processing', 'paper processing', 'rubber processing', 'packaging'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'pointed-tip': {
    slug: 'pointed-tip',
    basis: 'none',
    ...EMPTY,
  },

  razor: {
    slug: 'razor',
    basis: 'category-record',
    operations: ['piercing with reduced penetration force'],
    typesOnRecord: ['shapes ground to customer requirement'],
    materialsOnRecord: [],
    industriesOnRecord: ['rubber production', 'plastic production'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  saw: {
    slug: 'saw',
    basis: 'category-record',
    operations: ['sawing', 'slitting', 'perforating', 'cutting', 'rewinding', 'shearing'],
    typesOnRecord: [],
    materialsOnRecord: [
      'carbon tool steel 9CrSi / SAE52100 / D2 / SKD-11 / 1.2379',
      'stainless steel 420SS / 440B / 440C',
      'high-speed tool steel HSS / SKH-51 / SKH-9 / ASP-23',
      'tungsten carbide',
    ],
    industriesOnRecord: [
      'paper cutting',
      'food processing',
      'packaging',
      'rubber processing',
      'meat chopping',
      'film cutting',
    ],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  serrated: {
    slug: 'serrated',
    basis: 'category-record',
    operations: [],
    typesOnRecord: ['V-tooth blades', 'flat-ended tooth blades', 'rounded tooth blades'],
    materialsOnRecord: ['carbon tool steel 9CrSi / SAE52100 / D2 / SKD-11 / 1.2379'],
    industriesOnRecord: [],
    machinesOnRecord: [],
    specsOnRecord: [
      { label: 'Thickness on record', value: '0.3 – 38.1 mm' },
      { label: 'Outer diameter on record', value: '6.35 – 508 mm' },
    ],
  },

  carbide: {
    slug: 'carbide',
    basis: 'category-record',
    operations: ['slitting'],
    typesOnRecord: [
      'straight, circular and pointed tip shapes',
      'toothed, serrated and scalloped tooth configurations',
    ],
    materialsOnRecord: ['T8A', 'T10A', '9CrSi', 'Cr12MoV', 'W6Mo5Cr4V2', 'tungsten carbide'],
    industriesOnRecord: ['corrugated board', 'paper', 'plastic', 'lithium battery materials'],
    machinesOnRecord: ['slitting machines'],
    specsOnRecord: [
      { label: 'Thickness tolerance on record', value: '±0.001 mm' },
      { label: 'Surface roughness on record', value: 'Ra 0.1 μm' },
    ],
  },

  granulator: {
    slug: 'granulator',
    basis: 'none',
    ...EMPTY,
  },

  packaging: {
    slug: 'packaging',
    basis: 'category-list',
    operations: [],
    typesOnRecord: ['food slicing blades', 'food packaging blades', 'food cutting blades'],
    materialsOnRecord: [],
    industriesOnRecord: ['food packaging'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'food-processing': {
    slug: 'food-processing',
    basis: 'category-record',
    operations: [],
    typesOnRecord: [
      'straight, circular and pointed tip shapes',
      'toothed, serrated, scalloped and perforated shapes',
      'food slicing blades',
      'food packaging blades',
    ],
    materialsOnRecord: ['4Cr13', '440B', '7Cr17', 'W6Mo5Cr4V2', 'SKD11', 'W18Cr4V'],
    industriesOnRecord: ['food processing'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'divider-machine': {
    slug: 'divider-machine',
    basis: 'category-record',
    operations: ['slitting'],
    typesOnRecord: ['circular slitter knives', 'rotary slitting blades'],
    materialsOnRecord: ['9CrSi', 'Cr12MoV', 'W6Mo5Cr4V2', 'W18Cr4V'],
    industriesOnRecord: ['paper', 'film', 'gold leaf', 'aluminum foil', 'magnetic tape'],
    machinesOnRecord: ['slitting machines'],
    specsOnRecord: [
      { label: 'Thickness tolerance on record', value: '±0.001 mm' },
      { label: 'Surface roughness on record', value: 'Ra 0.1 μm' },
      { label: 'Production lead time on record', value: '25 business days from drawing' },
    ],
  },

  'carton-cutting': {
    slug: 'carton-cutting',
    basis: 'category-record',
    operations: ['slitting', 'perforating'],
    typesOnRecord: ['slitting blades', 'perforating blades'],
    materialsOnRecord: ['T8A', 'T10A', 'GCr15', '9CrSi', 'Cr12MoV', 'W6Mo5Cr4V2'],
    industriesOnRecord: ['carton converting'],
    machinesOnRecord: [],
    specsOnRecord: [
      { label: 'Thickness tolerance on record', value: '±0.001 mm' },
      { label: 'Surface roughness on record', value: 'Ra 0.1 μm' },
      { label: 'Bore tolerance on record', value: 'H3' },
    ],
  },

  cardboard: {
    slug: 'cardboard',
    basis: 'category-record',
    operations: ['slitting'],
    typesOnRecord: [
      'corrugated paper slitting knives',
      'straight, circular and pointed tip shapes',
      'toothed, serrated, scalloped, perforated and interlocked shapes',
    ],
    materialsOnRecord: [
      'carbon tool steel 9CrSi / SAE52100 / D2 / SKD-11 / 1.2379',
      'stainless steel 420SS / 440B / 440C',
      'high-speed tool steel HSS / SKH-51 / SKH-9 / ASP-23',
      'tungsten carbide',
    ],
    industriesOnRecord: ['corrugated cardboard'],
    machinesOnRecord: ['corrugated cardboard machines'],
    specsOnRecord: [],
  },

  'lithium-electrode': {
    slug: 'lithium-electrode',
    basis: 'category-record',
    operations: ['slitting', 'cutting'],
    typesOnRecord: ['electrode slitter blades'],
    materialsOnRecord: ['ultrafine tungsten carbide powder'],
    industriesOnRecord: [
      'lithium iron phosphate electrodes',
      'lithium manganese oxide electrodes',
      'cobalt oxide electrodes',
    ],
    machinesOnRecord: ['electrode slitting machines'],
    specsOnRecord: [
      { label: 'Outer diameter on record', value: '100 / 110 / 110.2 / 130 mm' },
      { label: 'Inner diameter on record', value: '65 / 75 / 88 / 90 / 95 / 96 / 97 mm' },
      { label: 'Thickness on record', value: '0.7 / 1 / 2 / 3 mm' },
      { label: 'Cutting angle on record', value: '26° / 28° / 30° / 45° / 90°' },
    ],
  },

  'paper-cutting': {
    slug: 'paper-cutting',
    basis: 'category-record',
    operations: ['cutting', 'trimming', 'shaping', 'scoring', 'slitting', 'rewinding'],
    typesOnRecord: [
      'slitter blades',
      'rewinder blades',
      'dished blades',
      'multi-edge blades',
      'crosscut blades',
      'scrapers',
      'coating blades',
      'slicing blades',
    ],
    materialsOnRecord: ['T8A', 'T10A', '9CrSi', 'Cr12MoV', 'W6Mo5Cr4V2'],
    industriesOnRecord: ['household paper products', 'paper packaging', 'paper converting'],
    machinesOnRecord: ['rewinders', 'slitters'],
    specsOnRecord: [{ label: 'Production lead time on record', value: '25 business days from drawing' }],
  },

  'rubber-tire': {
    slug: 'rubber-tire',
    basis: 'category-record',
    operations: ['slitting', 'trimming', 'grinding', 'pruning'],
    typesOnRecord: [
      'circular knives',
      'pointed tip (arrow shape) knives',
      'toothed, serrated, scalloped, perforated and interlocked shapes',
    ],
    materialsOnRecord: [
      'high-speed steel',
      'tungsten steel',
      'alloy steel',
      '9CrSi',
      'Cr12MoV (SKD-11)',
      'W6Mo5Cr4V2 (SKH51)',
      'W18Cr4V',
    ],
    industriesOnRecord: ['rubber', 'synthetic materials', 'chemical materials', 'V-belts', 'tires'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'textile-nonwoven': {
    slug: 'textile-nonwoven',
    basis: 'category-record',
    operations: [],
    typesOnRecord: [
      'straight, circular and pointed tip shapes',
      'toothed, serrated, scalloped and perforated shapes',
    ],
    materialsOnRecord: [
      'high-speed steel',
      'tungsten steel',
      'alloy steel 9CrSi / Cr12MoV (SKD-11) / W6Mo5Cr4V2 (SKH51) / W18Cr4V',
      'tungsten carbide',
    ],
    industriesOnRecord: ['textile', 'non-woven'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'meat-poultry': {
    slug: 'meat-poultry',
    basis: 'category-record',
    operations: [],
    typesOnRecord: ['standard and custom meat processing knives', 'poultry processing blades'],
    materialsOnRecord: [
      'carbon tool steel 9CrSi / SAE52100 / D2 / SKD-11 / 1.2379',
      'stainless steel 420SS / 440B / 440C',
      'high-speed tool steel HSS / SKH-51 / SKH-9 / ASP-23',
    ],
    industriesOnRecord: ['meat processing', 'poultry processing'],
    machinesOnRecord: [],
    specsOnRecord: [{ label: 'Production lead time on record', value: '25 business days from drawing' }],
  },

  'plastic-cutting': {
    slug: 'plastic-cutting',
    basis: 'category-record',
    operations: [],
    typesOnRecord: ['straight, circular and pointed tip shapes', 'toothed, serrated and scalloped shapes'],
    materialsOnRecord: [
      'hardened tool steel 9CrSi / SAE52100 / D2 / SKD-11 / 1.2379',
      'high-speed tool steel HSS / SKH-51 / SKH-9 / ASP-23',
      'stainless steel 420SS / 440B / 440C',
    ],
    industriesOnRecord: ['plastic processing'],
    machinesOnRecord: [],
    specsOnRecord: [
      { label: 'Thickness tolerance on record', value: '±0.001 mm' },
      { label: 'Surface roughness on record', value: 'Ra 0.1 μm' },
    ],
  },

  metalworking: {
    slug: 'metalworking',
    basis: 'category-record',
    operations: ['shearing', 'slitting'],
    typesOnRecord: [
      'circular, straight, curved and convex shapes',
      'toothed, serrated and scalloped shapes',
    ],
    materialsOnRecord: [
      'medium and high alloy tool steel',
      'powder metal steel',
      '9CrSi',
      'Cr12MoV',
      'W6Mo5Cr4V2',
      'W18Cr4V',
      'nickel-base alloys for high-temperature resistance',
    ],
    industriesOnRecord: ['metalworking'],
    machinesOnRecord: [],
    specsOnRecord: [
      { label: 'Thickness tolerance on record', value: '±0.001 mm' },
      { label: 'Surface roughness on record', value: 'Ra 0.1 μm' },
    ],
  },

  'leather-cutting': {
    slug: 'leather-cutting',
    basis: 'category-record',
    operations: ['cutting'],
    typesOnRecord: ['straight, circular, perforated and toothed shapes'],
    materialsOnRecord: ['tool steel, heat treated and precision ground'],
    industriesOnRecord: ['leather'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },

  'wood-garden': {
    slug: 'wood-garden',
    basis: 'category-list',
    operations: [],
    typesOnRecord: ['woodworking blades', 'garden and landscaping blades', 'wood slicing blades'],
    materialsOnRecord: [],
    industriesOnRecord: ['woodworking', 'garden and landscaping'],
    machinesOnRecord: [],
    specsOnRecord: [],
  },
};

export function getAxisSupplyNote(slug: string): AxisSupplyNote | undefined {
  return AXIS_SUPPLY_NOTES[slug];
}
