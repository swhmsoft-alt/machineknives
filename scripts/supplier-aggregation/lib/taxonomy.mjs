/**
 * Supplier aggregation — taxonomy rules (Shape / Industry).
 *
 * These rules only produce *candidates*. A keyword hit is evidence, not proof:
 * whenever nothing matches — or more than one shape matches — the result is
 * flagged `needs_review` so a human decides. Supplier categories are never
 * force-mapped just because their names look similar.
 */

export const SHAPES = [
  'Circular Blades and Knives',
  'Straight Blades and Flat Knives',
  'Pointed Tip Blades',
  'Razor Blades',
  'Saw Knives and Saw Blades',
  'Toothed Blades and Serrated Blades',
  'Carbide Knives',
];

export const INDUSTRIES = [
  'Packaging Blades',
  'Paper Cutting Blades',
  'Food Processing Blades',
  'Rubber and Tire Blades',
  'Textile Blades and Non-woven Cutting Knives',
  'Meat and Poultry Processing Blades',
  'Plastic Cutting Blades',
  'Metal Shear Knives, Metalworking Blades',
  'Leather Cutting Knives and Blades',
  'Slitter Machine Blades',
  'Carton Cutting Blades',
  'Cardboard Cutting Blades',
  'Lithium Electrode Slitting Blades',
];

const SHAPE_RULES = [
  { shape: 'Carbide Knives', patterns: [/carbide/i, /tungsten/i] },
  { shape: 'Toothed Blades and Serrated Blades', patterns: [/toothed/i, /serrated/i, /scallop/i, /perforat/i, /\btpi\b/i, /teeth/i] },
  { shape: 'Saw Knives and Saw Blades', patterns: [/\bsaw\b/i, /saw blade/i] },
  { shape: 'Razor Blades', patterns: [/razor/i] },
  { shape: 'Pointed Tip Blades', patterns: [/pointed\s*tip/i, /pointed blade/i] },
  { shape: 'Circular Blades and Knives', patterns: [/circular/i, /round (blade|knife)/i, /dished/i, /rotary/i, /disc blade/i] },
  { shape: 'Straight Blades and Flat Knives', patterns: [/straight/i, /flat knife/i, /guillotine/i, /shear blade/i, /bed ?knife/i, /chopper/i] },
];

const INDUSTRY_RULES = [
  { industry: 'Lithium Electrode Slitting Blades', patterns: [/lithium/i, /electrode/i] },
  { industry: 'Cardboard Cutting Blades', patterns: [/cardboard/i, /corrugated/i] },
  { industry: 'Carton Cutting Blades', patterns: [/carton/i] },
  { industry: 'Meat and Poultry Processing Blades', patterns: [/meat/i, /poultry/i] },
  { industry: 'Leather Cutting Knives and Blades', patterns: [/leather/i] },
  { industry: 'Textile Blades and Non-woven Cutting Knives', patterns: [/textile/i, /fabric/i, /non-?woven/i] },
  { industry: 'Rubber and Tire Blades', patterns: [/rubber/i, /\btire\b/i, /\btyre\b/i] },
  { industry: 'Food Processing Blades', patterns: [/food/i, /fruit/i, /vegetable/i, /seafood/i, /bakery/i] },
  { industry: 'Metal Shear Knives, Metalworking Blades', patterns: [/metal/i, /foil/i, /rolling mill/i, /metallurg/i] },
  { industry: 'Slitter Machine Blades', patterns: [/slitter/i, /slitting/i, /rewinder/i] },
  { industry: 'Paper Cutting Blades', patterns: [/paper/i, /pulp/i, /tissue/i] },
  { industry: 'Plastic Cutting Blades', patterns: [/plastic/i, /recycling/i, /granulator/i, /shredder/i, /crusher/i] },
  { industry: 'Packaging Blades', patterns: [/packaging/i, /package/i] },
];

const SHAPE_PREFIX = {
  'Circular Blades and Knives': 'CIRC',
  'Straight Blades and Flat Knives': 'STR',
  'Pointed Tip Blades': 'PT',
  'Razor Blades': 'RAZ',
  'Saw Knives and Saw Blades': 'SAW',
  'Toothed Blades and Serrated Blades': 'TOOTH',
  'Carbide Knives': 'CARB',
};

export function shapePrefix(shape) {
  return SHAPE_PREFIX[shape] || 'GEN';
}

function haystack(record) {
  return [
    record.source_product_name,
    record.source_category,
    record.source_description,
    (record.source_specifications || []).map((p) => `${p.label} ${p.value}`).join(' '),
  ]
    .filter(Boolean)
    .join(' \n ');
}

/**
 * @returns {{ primary_shape: string|null, secondary_shapes: string[], needs_review: boolean, evidence: string[] }}
 */
export function classifyShape(record) {
  const text = haystack(record);
  const matched = [];
  const evidence = [];
  for (const rule of SHAPE_RULES) {
    const hit = rule.patterns.find((p) => p.test(text));
    if (hit) {
      matched.push(rule.shape);
      evidence.push(`${rule.shape} <- ${hit.source}`);
    }
  }
  if (matched.length === 0) {
    return { primary_shape: null, secondary_shapes: [], needs_review: true, evidence: ['no_shape_keyword_match'] };
  }
  return {
    primary_shape: matched[0],
    secondary_shapes: matched.slice(1),
    needs_review: matched.length > 1,
    evidence,
  };
}

/**
 * @returns {{ industries: string[], needs_review: boolean, evidence: string[] }}
 */
export function classifyIndustry(record) {
  const text = haystack(record);
  const industries = [];
  const evidence = [];
  for (const rule of INDUSTRY_RULES) {
    const hit = rule.patterns.find((p) => p.test(text));
    if (hit) {
      industries.push(rule.industry);
      evidence.push(`${rule.industry} <- ${hit.source}`);
    }
  }
  return {
    industries,
    needs_review: industries.length === 0,
    evidence: evidence.length > 0 ? evidence : ['no_industry_keyword_match'],
  };
}
