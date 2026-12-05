// src/data/_replacement-cluster.ts
// ─────────────────────────────────────────────────────────────────────────────
// Replacement cluster content — the landing page for the homepage Router's
// third card (docs/01-网站战略方向.md §7.1, docs/02-首页实施方案.md §11).
//
// Positioning: a fast-track engineering quote and reverse-engineering entry
// point, NOT an e-commerce stock catalogue. We do not publish a fixed lead
// time and we do not hold finished stock.
//
// Compliance notes (docs/03-合规词替换清单.md):
//   • No "OEM authorised", no "genuine OEM", no brand names in headings.
//   • "Machine model alone is not sufficient to guarantee universal fit."
//   • Every tolerance / life figure is stated as typical or as confirmed in
//     the quotation.
// ─────────────────────────────────────────────────────────────────────────────

/** The three ways compatibility can be established — the core rule. */
export interface CompatibilityEvidence {
  /** Ordering label. */
  index: string;
  /** The evidence type name. */
  title: string;
  /** What the buyer must supply. */
  requirement: string;
  /** What we can confirm from it. */
  confirms: string;
  /** What it does NOT confirm — the boundary that prevents disputes. */
  boundary: string;
}

export const COMPATIBILITY_EVIDENCE: ReadonlyArray<CompatibilityEvidence> = [
  {
    index: '01',
    title: 'Approved drawing',
    requirement: 'A 2D or 3D drawing, plus a tolerance table if dimensional control is critical.',
    confirms: 'Geometry, material, hardness and tolerance can be quoted directly against the drawing you sign off.',
    boundary:
      'We manufacture to the drawing as issued. Any feature not dimensioned on it is treated as a nominal and confirmed with you before production.',
  },
  {
    index: '02',
    title: 'OEM part number with revision',
    requirement: 'The part number plus the revision level shown on your part or packing list.',
    confirms:
      'We can identify the intended blade family, material class and coating for that part number and confirm it against your description.',
    boundary:
      'A part number alone does not confirm fit. Machine revisions, shim stacks and wear adjustments change what fits, so the physical sample or a drawing is still the reliable basis.',
  },
  {
    index: '03',
    title: 'Physical sample',
    requirement: 'The blade itself — ideally the failed part, with 50 mm of the worn edge.',
    confirms:
      'We can measure the geometry, read the wear pattern and identify the material and heat treatment, then reproduce or improve it.',
    boundary:
      'A sample shows us what your part was. It does not tell us what your machine currently requires, so we confirm the final specification with you before cutting.',
  },
];

/** What we can and cannot change relative to an existing part. */
export interface DeviationRow {
  dimension: string;
  standard: string;
  boundary: string;
}

export const ALLOWED_DEVIATIONS: ReadonlyArray<DeviationRow> = [
  {
    dimension: 'Material grade',
    standard: 'Same grade as the original part.',
    boundary:
      'Upgrades to DC53, M2 HSS or carbide are offered when the failure mode is wear or edge chipping. The upgrade is quoted separately and is always confirmed in writing before production.',
  },
  {
    dimension: 'Coating',
    standard: 'None, unless specified.',
    boundary:
      'TiN, TiCN, CrN and DLC change the wear behaviour and the cost. Coating is quoted as an option with its thickness tolerance and adhesion standard stated.',
  },
  {
    dimension: 'Heat treatment',
    standard: 'HRC as specified on the drawing or confirmed from the sample.',
    boundary:
      'Higher hardness increases wear resistance and reduces toughness. Where impact loading is present we recommend a lower hardness grade rather than a harder one.',
  },
  {
    dimension: 'Tooth form and pitch',
    standard: 'As specified on the drawing.',
    boundary:
      'Coarser pitch and a larger root radius reduce tooth breakage. Any change to tooth form is quoted with the number of teeth per inch stated.',
  },
  {
    dimension: 'Dimensional tolerance',
    standard: 'As specified on the approved drawing.',
    boundary:
      'Tolerance is confirmed against your acceptance criteria, not against a standard figure. We state the achievable tolerance per batch in the quotation.',
  },
];

/** First-article confirmation sequence. */
export interface FirstArticleStep {
  step: string;
  title: string;
  description: string;
}

export const FIRST_ARTICLE_STEPS: ReadonlyArray<FirstArticleStep> = [
  {
    step: '01',
    title: 'Specification confirmed',
    description:
      'Drawing, part number plus revision, or the measured sample is turned into one written specification you approve.',
  },
  {
    step: '02',
    title: 'First article produced',
    description:
      'One part is made to that specification through the production line matched to the geometry, material and coating.',
  },
  {
    step: '03',
    title: 'Written approval',
    description:
      'You sign off the first article in writing — dimensionally and, where required, under your own running conditions — before any batch is released.',
  },
  {
    step: '04',
    title: 'Failure mode recorded',
    description:
      'If the part is being replaced because of a failure, the wear pattern on the first article is recorded and compared with the failed sample so the cause is addressed, not repeated.',
  },
];

/** Liability boundary — what is and is not warranted. */
export const LIABILITY_BOUNDARY = {
  covered: [
    'Conformance to the specification you approved, verified against the drawing or the confirmed measurement.',
    'Material traceability per EN 10204 3.1 and a CMM dimensional report on request.',
    'First-article approval before serial production.',
  ],
  notCovered: [
    'An unconditional blade life figure or cycle count. Life depends on line speed, tension, contamination and the material being cut.',
    'Fit on a machine whose condition, shimming or adjustment differs from the sample or drawing you supplied.',
    'Failure caused by a specification that was confirmed in writing by both sides and then proved unsuitable for the application.',
  ],
  authorisation:
    'These are aftermarket replacement blades manufactured to your approved specification. They are not authorised by the machine manufacturers, and no affiliation with them is implied.',
};

/** Replacement FAQ — the five questions the strategy document requires. */
export interface ReplacementFaq {
  question: string;
  answer: string;
}

export const REPLACEMENT_FAQS: ReadonlyArray<ReplacementFaq> = [
  {
    question: 'How is compatibility verified?',
    answer:
      'By one of three pieces of evidence: an approved drawing, an OEM part number with its revision level, or a physical sample. A machine model on its own is not sufficient — the same machine model ships with different blade stacks, shim arrangements and revision levels, and we cannot promise universal fit from the model name.',
  },
  {
    question: 'How large a deviation from the original part is acceptable?',
    answer:
      'Material grade, coating, heat treatment and tooth form can be changed, and the size of the change is bounded by your written approval. Dimensional tolerance is confirmed against your acceptance criteria rather than against a standard figure. Every deviation is quoted and approved before production.',
  },
  {
    question: 'How is the first article confirmed?',
    answer:
      'In three steps: the specification is confirmed in writing, one first article is produced against it, and you approve that part in writing — dimensionally and, where required, under your own running conditions — before a batch is released. Where the order replaces a failed part, the failure mode is recorded on the first article and compared with the failed sample.',
  },
  {
    question: 'How is failure responsibility defined?',
    answer:
      'Against the agreed acceptance criteria and the stated operating conditions. We warrant conformance to the approved specification and supply the traceability and inspection records behind it. We do not warrant an unconditional life or cycle count, because life depends on line speed, tension, contamination and the material being cut.',
  },
  {
    question: 'Are these authorised by the original manufacturer?',
    answer:
      'No. These are aftermarket replacement blades manufactured to your approved drawing, part specification or sample. We are not authorised by, affiliated with or endorsed by the machine manufacturers, and no such relationship is implied by naming a machine or brand for compatibility context.',
  },
];

/** Answer-box sentence — the first thing the page states. */
export const REPLACEMENT_ANSWER =
  'Compatibility is established by one of three pieces of evidence: an approved drawing, an OEM part number with its revision level, or a physical sample. A machine model on its own is not sufficient to guarantee universal fit.';

/** The RFQ entry points on this page — the replacement route. */
export const REPLACEMENT_CTA = {
  title: 'Send the evidence you have',
  description:
    'A drawing, a part number with its revision, or the failed blade itself. Engineering replies with the specification, the material and coating options, and the confirmed lead time within one business day.',
  primary: { text: 'Start a replacement enquiry', href: '/contact?intent=replacement' },
  secondary: { text: 'Reverse engineer a worn sample', href: '/contact?intent=reverse-engineering' },
};
