// src/data/_custom-page.ts
// ─────────────────────────────────────────────────────────────────────────────
// Typed content model for /custom/ — the standalone custom blade engineering
// service page.
//
// This page is deliberately independent from the product catalogue: it sells
// engineering capability (print-to-part + reverse-engineering), not SKUs. It
// therefore carries no product cards, no prices and no category listings.
//
// Kept out of the Markdown content collection so the page shell stays a thin
// binding layer (data → view separation).
//
// Update CUSTOM_PAGE_LAST_REVIEWED whenever the on-page content materially
// changes so the freshness signal stays honest for readers and crawlers.
// ─────────────────────────────────────────────────────────────────────────────

import { topicHref } from '~/data/topics';

export const CUSTOM_PAGE_LAST_REVIEWED = '2026-12-06';

/** Canonical URL of this page. */
export const CUSTOM_PAGE_URL = '/custom/';

/** Legacy catalogue URL that permanently redirects here. */
export const LEGACY_CUSTOM_CATEGORY_URL = '/products/custom/';

/** Published date — the page went live with the custom-blade relaunch. */
export const CUSTOM_PAGE_PUBLISHED = '2026-12-02';

/**
 * Enquiry context pre-written into the Hub RFQ form's free-text `requirements`
 * field, so the sales engineer sees which guide the buyer came from. It is not
 * a new form field — the site-wide inquiry form is unchanged.
 */
export const CUSTOM_HUB_RFQ_INTEREST = 'Custom Blade Guide';

export interface HeroSpec {
  label: string;
  value: string;
}

/** Three hard engineering constraints stated directly under the H1. */
export const HERO_SPECS: ReadonlyArray<HeroSpec> = [
  {
    label: 'What to Send',
    value: 'Drawing, CAD file or a worn sample — plus the material you cut and the failure you see',
  },
  {
    label: 'What You Get Back',
    value: 'A written DFM note, a material recommendation and a documented quotation',
  },
  {
    label: 'How It Is Verified',
    value: 'CMM dimensional report and EN 10204 3.1 mill certificate per batch',
  },
];

export interface HeroAction {
  text: string;
  href: string;
  variant?: 'primary' | 'secondary';
  icon?: string;
}

export const HERO_ACTIONS: ReadonlyArray<HeroAction> = [
  {
    text: 'Start With Your Situation',
    href: '#starting-paths',
    variant: 'primary',
    icon: 'tabler:route',
  },
  {
    text: 'Explore Failure-to-Solution Matrix',
    href: '#failure-matrix',
    variant: 'secondary',
    icon: 'tabler:table',
  },
];

export const HERO_TAGLINE = 'Customization Guide';

export const HERO_TITLE = 'How to Specify a Custom Machine Knife: A Practical Guide for Buyers and Engineers';

export const HERO_SUBTITLE =
  'Five chapters on how custom blades are specified: reverse-engineering a worn sample, preparing a drawing, choosing steel and heat treatment, grinding and coatings, and non-standard geometry — plus what to check before you send anything.';

export const HERO_IMAGE = {
  src: '/images/products/custom-blades.webp',
  alt: 'Custom industrial machine knives manufactured to drawing',
};

export interface PathwayDeliverable {
  title: string;
  description: string;
}

export interface Pathway {
  code: string;
  title: string;
  icon: string;
  appliesTo: string;
  inputs: ReadonlyArray<string>;
  deliverables: ReadonlyArray<PathwayDeliverable>;
  /** Optional per-pathway link (e.g. "see the published reverse-engineered blade"). */
  cta?: { text: string; href: string };
}

/** Module 2 — the three situations a buyer can start from. */
export const PATHWAYS: ReadonlyArray<Pathway> = [
  {
    code: 'Situation A',
    title: 'You Have a Drawing or CAD File',
    icon: 'tabler:vector-triangle',
    appliesTo: 'The part is specified and you need it made, re-made more cheaply, or upgraded to a better steel.',
    inputs: [
      'STEP, IGES, DWG, DXF or PDF drawings',
      'Target substrate and cutting media',
      'Required hardness, tolerance and coating',
    ],
    deliverables: [
      {
        title: 'DFM Audit',
        description:
          'Flags over-tightened tolerances that inflate unit cost, and optimises internal radii where stress concentration would start edge chipping.',
      },
      {
        title: 'Grade Cross-Referencing',
        description:
          'Maps AISI, JIS and DIN / EN designations onto the equivalent tool steel so a specification can be quoted without ambiguity.',
      },
    ],
  },
  {
    code: 'Situation B',
    title: 'You Have a Worn or Failed Sample',
    icon: 'tabler:scan',
    appliesTo:
      'The drawing is lost, the part is discontinued, or the current blade keeps failing before you expected it to.',
    inputs: [
      '1–2 worn or fractured sample blades',
      'Machine model and cutting conditions',
      'Line speed, downtime cost and failure history',
    ],
    deliverables: [
      {
        title: 'CMM & Optical Metrology',
        description:
          'Coordinate metrology and an optical projector restore the micron-level profile and the bevel angle of the original edge.',
      },
      {
        title: 'Metallurgical Analysis',
        description:
          'Spectrometry identifies the original chemical composition and a Rockwell tester (HRC) reads the as-received heat treatment, before a formal 2D drawing is issued.',
      },
    ],
  },
  {
    code: 'Situation C',
    title: 'You Only Have the Machine and the Problem',
    icon: 'tabler:help-circle',
    appliesTo: 'You know the blade is failing but not why, and no drawing or sample exists yet.',
    inputs: [
      'Machine model and cutting media',
      'What the failure looks like: chipping, wear, burring, build-up',
      'Line speed, shift pattern and downtime cost',
    ],
    deliverables: [
      {
        title: 'Failure-Mode Diagnosis',
        description:
          'Maps the symptom to the mechanism — edge toughness, abrasive wear, friction build-up or flatness — so the right dimension is specified first.',
      },
      {
        title: 'Specification Skeleton',
        description:
          'A starting specification of geometry, material and tolerance, with the open questions listed, so the first enquiry is complete.',
      },
    ],
  },
];

export interface FailureLink {
  label: string;
  href: string;
}

export interface FailureRow {
  failure: string;
  rootCause: string;
  solution: string;
  specs: string;
  links: ReadonlyArray<FailureLink>;
}

/** Module 3 — failure mode → root cause → engineering countermeasure. */
export const FAILURE_MATRIX: ReadonlyArray<FailureRow> = [
  {
    failure: 'Edge chipping and micro-spalling',
    rootCause:
      'Base-material toughness is too low, or residual austenite left by heat treatment creates internal stress at the edge.',
    solution:
      'Move off brittle high-carbon steels onto a tough matrix (DC53 or ASP-23 PM HSS) with vacuum quench plus -196 °C cryogenic treatment.',
    specs: 'Hardness HRC 58–61 (± 1), as specified on the approved drawing',
    links: [
      { label: 'Material comparison', href: topicHref('material-comparison') },
      { label: 'Material grade converter', href: topicHref('material-grade-converter') },
    ],
  },
  {
    failure: 'Abrasive wear in glass-filled film and tape',
    rootCause:
      'Glass fibre, calcium carbonate filler or metal foil abrades the cutting edge far faster than the substrate alone would.',
    solution: 'Upgrade to M2 / M42 high-speed steel or sub-micron tungsten carbide, coated with TiAlN or DLC.',
    specs: 'Hardness HRC 62–65 / HRA 90, as specified on the approved drawing',
    links: [
      { label: 'Materials encyclopedia', href: topicHref('materials-encyclopedia') },
      { label: 'Coating comparison', href: topicHref('coatings-comparison') },
    ],
  },
  {
    failure: 'Galling, adhesive wear and film melting',
    rootCause:
      'Friction heat at high slitting speed lets packaging film or adhesive build up and weld itself onto the blade face.',
    solution:
      'Mirror-grind the face to Ra ≤ 0.1 µm and apply PTFE or low-friction DLC coatings, with single- or double-bevel geometry tuned to the material.',
    specs: 'Surface finish and coating specified on the approved drawing',
    links: [{ label: 'Coating comparison', href: topicHref('coatings-comparison') }],
  },
  {
    failure: 'Burring and axial runout drift',
    rootCause:
      'Flatness and parallelism of the blade body are insufficient, or the body grows thermally at running speed.',
    solution:
      'Constant-temperature double-sided grinding, flatness and parallelism locked to ≤ 0.005 mm as specified on the approved drawing, with thermal-expansion allowance built into it.',
    specs: '100% CMM flatness inspection',
    links: [{ label: 'Troubleshooting guides', href: topicHref('troubleshooting') }],
  },
];

export interface ApplicationCase {
  industry: string;
  href: string;
  pain: string;
  solution: string;
  result: string;
}

/**
 * Module 4 — application proof.
 *
 * WITHDRAWN 2026-12-06: the three case records below carried quantified outcome
 * claims (run-time extensions, change-frequency reductions) that are not yet
 * substantiated (`docs/03` C 章 §5.3 判定「待核证」). The module was removed from
 * the Hub page rather than reworded, per `docs/07` §4.1 item 6 and §5 item 11.
 *
 * The records are retained here on purpose so they can be verified and, if
 * substantiated, reinstated later — either on the Hub page or on the homepage
 * M9 module. Until then they must NOT be rendered: no paraphrase, no
 * "typically", no "up to".
 */
export const APPLICATION_CASES: ReadonlyArray<ApplicationCase> = [
  {
    industry: 'Plastics Recycling',
    href: '/industries/plastics-recycling/',
    pain: '30% glass-fibre reinforced nylon granulation: OEM D2 blades chipped out every 16 hours and stopped the line.',
    solution:
      'Reverse-engineered from the worn sample, re-specified to DC53 with cryogenic treatment and a reinforced micro-hone edge.',
    result: 'Continuous run time extended to 42 hours (+160%).',
  },
  {
    industry: 'Printing & Packaging',
    href: '/industries/printing-packaging/',
    pain: 'Composite film left thread-like drag and stuck to the blade during high-speed heat-seal cutting.',
    solution: 'Food-grade 440C stainless with a ground tooth profile and a food-contact PTFE anti-stick coating.',
    result: 'Clean cut with no drag; blade change and cleaning frequency down 70%.',
  },
  {
    industry: 'Converting & Metalworking',
    href: '/industries/converting/',
    pain: 'Micron-scale burrs on the slitting edge put battery electrodes at risk of short circuit.',
    solution:
      'Fine-grain tungsten carbide with axial runout held to ≤ 0.003 mm and a mirror finish on the cutting edge.',
    result: 'Burr-free slitting achieved in production.',
  },
];

export interface DeliveryStep {
  title: string;
  description: string;
}

/**
 * Module 5a — the four-step delivery and quality gate.
 *
 * WITHDRAWN 2026-12-06: the step titles carried a committed five-week dispatch
 * schedule, which is a hard lead-time claim the guide layer must not make
 * (`docs/07` §5 item 6). The module was removed from the Hub page rather than
 * reworded. The sequence itself is still accurate and is described in prose in
 * the FAQ and RFQ sections.
 */
export const DELIVERY_STEPS: ReadonlyArray<DeliveryStep> = [
  {
    title: 'Step 01 · Day 1',
    description:
      'Technical review and mutual NDA signed; a formal quotation with DFM recommendations is issued within one business day.',
  },
  {
    title: 'Step 02 · Days 2–3',
    description: 'A formal 2D approval drawing is issued. Production starts only after your engineer signs it off.',
  },
  {
    title: 'Step 03 · Weeks 2–4',
    description: 'CNC profiling, vacuum heat treatment, cryogenic treatment and high-precision CNC grinding.',
  },
  {
    title: 'Step 04 · Week 5',
    description:
      'Dispatch with the CMM inspection report and the EN 10204 3.1 mill certificate, vacuum-packed and shipped worldwide.',
  },
];

export interface BeforeYouSendItem {
  title: string;
  description: string;
}

/**
 * Module 4b (new, 2026-12-06) — the six things a buyer has to settle before a
 * drawing or a sample goes out. Replaces the withdrawn Stats / delivery-chain
 * modules on the Hub page and gives the reader a concrete first action.
 */
export const BEFORE_YOU_SEND: ReadonlyArray<BeforeYouSendItem> = [
  {
    title: 'The dimensions that matter',
    description:
      'Which measurements are functional — thickness, flatness, parallelism, runout — and which are only cosmetic. Over-specified tolerances raise the price without changing the cut.',
  },
  {
    title: 'The material being cut',
    description:
      'The substrate and any filler, fibre or metal content in it. A glass-filled plastic and a plain film do not ask the same edge of the same steel.',
  },
  {
    title: 'Line speed and shift pattern',
    description:
      'Cutting speed, feeds and whether the line runs one shift or three. Heat generated at speed changes the failure mode even when the material does not.',
  },
  {
    title: 'The failure you are actually seeing',
    description:
      'Chipping, wear, burring, galling or build-up. Each points at a different dimension or material, and this is the single most useful thing to put in an enquiry.',
  },
  {
    title: 'The batch size',
    description:
      'One piece, a handful of spares, or a quarterly quantity. Tooling, setup and inspection effort all scale with it, and so does the unit price.',
  },
  {
    title: 'The existing part number and drawing',
    description:
      'Even a superseded drawing or an old part number tells the supplier what the part was meant to be, and rules out a wrong reading of the geometry.',
  },
];

export interface QualityGateItem {
  title: string;
  description: string;
}

/** Module 5b — the documentation that ships with every custom batch. */
export const QUALITY_GATES: ReadonlyArray<QualityGateItem> = [
  {
    title: 'CMM dimensional report',
    description:
      'Every dimension called out on your drawing is measured on a coordinate measuring machine, not sampled from a batch.',
  },
  {
    title: 'EN 10204 3.1 mill certificate',
    description:
      'Type 3.1 certificate issued against the steel heat number, so the blade can be traced back to the melt.',
  },
  {
    title: 'Hardness mapping record',
    description:
      'Rockwell readings taken across the blade section, logged against the same traveller as the dimensional report.',
  },
  {
    title: 'PVD adhesion test',
    description:
      'Coating adhesion verified per VDI 3198 with thickness measured on a Calotest rig and recorded in the batch file.',
  },
  {
    title: 'Approved drawing on file',
    description:
      'The signed 2D drawing, heat-treatment parameters and grind programme are archived against the approved manufacturing definition, so a repeat batch can be compared against the first one.',
  },
];

export interface RfqProductType {
  value: string;
  label: string;
  hint: string;
}

/**
 * Module 6 — RFQ field options. The `value` strings are written straight into
 * the `productType` column of the D1 `inquiries` table, so they stay
 * human-readable for the sales engineer who reads the row.
 */
export const RFQ_PRODUCT_TYPES: ReadonlyArray<RfqProductType> = [
  {
    value: 'Print-to-Part',
    label: 'Print-to-Part — I have a drawing or CAD file',
    hint: 'STEP / IGES / DWG / DXF / PDF accepted. DFM audit and material cross-reference included.',
  },
  {
    value: 'Reverse-Engineering',
    label: 'Reverse-Engineering — I have a worn or failed sample',
    hint: 'Send 1–2 sample blades plus machine model and cutting conditions. CMM scan and metallurgical analysis included.',
  },
];

/** Quantity is free text on purpose — customers quote per piece, per set or per quarter. */
export const RFQ_QUANTITY_PLACEHOLDER = 'e.g. 50 pcs / quarter / 20 sets per line';

export const RFQ_MATERIAL_PLACEHOLDER = 'e.g. D2, HRC 60, 250 × 80 × 5 mm — or leave blank for our recommendation';

export const RFQ_REQUIREMENTS_PLACEHOLDER =
  'What are you cutting? What is failing on the current blade? Any geometry, hardness, tolerance or delivery deadline we should plan for.';

/** Attachment channel — for files that exceed the 10 MB upload limit. */
export const RFQ_ATTACHMENT_EMAIL = 'leo@custommachineknives.com';

export const RFQ_ATTACHMENT_NOTE =
  'Drawings, STEP files and sample photographs can be attached directly to the enquiry form. For files above the 10 MB limit, email them to us and quote your company name so we can attach them to the same enquiry.';

export interface RfqNextStep {
  title: string;
  description: string;
}

/** What the buyer gets back, and in which order. */
export const RFQ_NEXT_STEPS: ReadonlyArray<RfqNextStep> = [
  {
    title: 'Engineering review — 1 business day',
    description:
      'An engineer — not a sales desk — reads the drawing or failure history and replies with material grade, hardness, tolerance and lead time.',
  },
  {
    title: 'DFM recommendation',
    description:
      'We tell you which tolerances actually matter and where the original design will chip. You get the reasoning, not just a number.',
  },
  {
    title: 'Written quotation',
    description:
      'Material, hardness, tolerance, coating, lead time and tooling cost on one page. No hidden extras discovered after the PO.',
  },
  {
    title: 'Drawing sign-off',
    description:
      'A formal 2D drawing is issued for written approval before any steel is ordered or any furnace time is booked.',
  },
];

export interface FaqItem {
  title: string;
  description: string;
  icon: string;
}

/** Module 7 — procurement questions our engineering team answers every week. */
export const CUSTOM_FAQS: ReadonlyArray<FaqItem> = [
  {
    title: 'What do you need from me to quote a custom blade?',
    description:
      'Either a drawing (STEP, IGES, DWG, DXF or PDF) or a worn sample plus the machine model and cutting conditions. Anything you have on substrate, line speed, downtime cost and the failure mode shortens the engineering loop.',
    icon: 'tabler:file-description',
  },
  {
    title: 'Is there a minimum order quantity for custom parts?',
    description:
      'One piece is accepted. Prototype and one-off blades are quoted and produced on the same route as production batches — the only difference is the batch size on the mill certificate.',
    icon: 'tabler:package',
  },
  {
    title: 'How long does a custom blade take?',
    description:
      'Quotation and DFM recommendation within one business day of receiving the drawing or sample. Approval drawing follows, then manufacturing, inspection and dispatch — with the committed date stated in the quotation and confirmed before the order is released. The CMM report and the mill certificate ship with the batch.',
    icon: 'tabler:clock',
  },
  {
    title: 'Can you reproduce a discontinued OEM blade exactly?',
    description:
      'We reconstruct the geometry on a CMM and an optical projector, identify the original composition by spectrometry and read the as-received hardness. The result is an interchangeable replacement, and we flag it when a deliberate upgrade will outlast the original.',
    icon: 'tabler:copy',
  },
  {
    title: 'Which materials can you work in?',
    description:
      'D2, SKD11, DC53, M2 and M4 HSS, H13, H21, A2, tungsten carbide tipped and solid carbide, plus PVD coatings (TiN, TiCN, TiAlN, CrN, DLC). Grade cross-referencing between AISI, JIS and DIN / EN designations is standard.',
    icon: 'tabler:stack-2',
  },
  {
    title: 'Will the drawing I send be treated as confidential?',
    description:
      'Yes. A mutual NDA is signed at technical review, before the drawing is opened in the design office. Reverse-engineered samples are handled the same way.',
    icon: 'tabler:lock',
  },
];
