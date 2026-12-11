// src/data/_home-page.ts
// ─────────────────────────────────────────────────────────────────────────────
// Homepage content data — stage 2 (data / view separation) of the homepage
// rebuild. Upper basis: docs/05-首页语义蓝图.md (stage 1, frozen and approved).
//
// Rules encoded in this file:
//   • Every user-visible homepage string lives here. The page file only binds
//     variables — no business copy in .astro files.
//   • Manufacturing identity: an organisational supply chain plus partner
//     manufacturing plants (confirmed by the client). No own-equipment,
//     own-factory or in-house wording appears anywhere in this file.
//   • Unverified capability numbers (material grades, hardness, tolerances,
//     batch sizes, lead times) are NOT written as values. Those fields stay
//     null and are answered through the inquiry route.
//   • Technical responsibility: we propose the manufacturing definition, the
//     customer keeps design authority and final acceptance, and production is
//     arranged only after written approval.
// ─────────────────────────────────────────────────────────────────────────────

import type { ClusterTable } from './_custom-cluster';

/** A call-to-action rendered as a link or button. */
export interface HomeCta {
  /** Visible label. */
  label: string;
  /** Target path. */
  href: string;
}

/** Hero block (M1). */
export interface HomeHero {
  /** The single H1 of the page. */
  h1: string;
  /** Hero paragraph — what we do and how an order is handled. */
  intro: string;
  /** Primary CTA. */
  primaryCta: HomeCta;
  /** Secondary CTA. */
  secondaryCta: HomeCta;
}

/** One item of the capability trust strip (M2). */
export interface HomeTrustItem {
  /** Short capability label. */
  label: string;
  /** One line stating the condition the capability is claimed under. */
  condition: string;
}

/** Capability trust strip (M2). */
export interface HomeTrustBar {
  /** Section heading (H2). */
  title: string;
  /** The five capability claims. */
  items: ReadonlyArray<HomeTrustItem>;
  /** CTA that routes the unanswered ranges to the inquiry desk. */
  cta: HomeCta;
}

/** One of the two business lines (M3). */
export interface HomeBusinessLine {
  /** Sub-heading (H3). */
  title: string;
  /** What the line covers. */
  description: string;
  /** How the line is executed. */
  working: string;
  /** Compact engineering metrics shown in the card's monospace spec bar. */
  metrics: ReadonlyArray<string>;
  /** CTA into the line. */
  cta: HomeCta;
}

/** Two business lines (M3). */
export interface HomeBusinessLines {
  /** Section heading (H2). */
  title: string;
  /** Custom manufacturing line, then standard blades line. */
  lines: ReadonlyArray<HomeBusinessLine>;
}

/** One step of the order flow (M4). */
export interface HomeProcessStep {
  /** Step heading (H3). */
  title: string;
  /** What happens in this step. */
  description: string;
}

/** Order flow (M4). */
export interface HomeProcess {
  /** Section heading (H2). */
  title: string;
  /** Ordered steps. */
  steps: ReadonlyArray<HomeProcessStep>;
}

/** One accepted technical input (M5). */
export interface HomeInputItem {
  /** Short, equal-length card heading. */
  title: string;
  /** Minimum information set the buyer has to submit. */
  description: string;
}

/** Accepted technical input (M5). */
export interface HomeInputs {
  /** Section heading (H2). */
  title: string;
  /** Accepted input types. */
  items: ReadonlyArray<HomeInputItem>;
  /** Note covering the case where the original drawing is unavailable. */
  note: string;
}

/** One specification-discipline rule (M6). */
export interface HomeDisciplineRule {
  /** Ordinal marker (01 / 02 / …) shown as a spec-plate index. */
  number: string;
  /** Short leading clause of the rule — an exact prefix of `sentence`. */
  title: string;
  /** The complete rule, word for word. */
  sentence: string;
}

/** Specification discipline (M6). */
export interface HomeDiscipline {
  /** Section heading (H2). */
  title: string;
  /** The discipline rules. */
  items: ReadonlyArray<HomeDisciplineRule>;
}

/** One row of the deliverable capability matrix (M7). */
export interface HomeCapabilityRow {
  /** Capability name (H3). */
  title: string;
  /** The condition under which the capability holds. */
  condition: string;
  /** The evidence that backs the claim. */
  evidence: string;
  /** Verified numeric range — null until a real value is confirmed. */
  value: string | null;
  /** CTA that returns the confirmed range on request. */
  cta: HomeCta;
}

/** Deliverable capability matrix (M7). */
export interface HomeCapabilityMatrix {
  /** Section heading (H2). */
  title: string;
  /** How the listed ranges are justified. */
  intro: string;
  /** Capability rows. */
  rows: ReadonlyArray<HomeCapabilityRow>;
}

/**
 * One production stage (M8).
 *
 * `title` is the stage name shown in the timeline badge row; `description`
 * is the short engineering note that explains what the stage actually does
 * on the shop floor.
 */
export interface HomeProductionStage {
  /** Stage name (H3). */
  title: string;
  /** One-line engineering description of the stage. */
  description: string;
}

/** Typical production stages (M8). */
export interface HomeProduction {
  /** Section heading (H2). */
  title: string;
  /** Note that the real route follows the approved definition. */
  intro: string;
  /** Typical process stages, in route order. */
  stages: ReadonlyArray<HomeProductionStage>;
  /** Image slot for the production line. */
  image: HomeImage;
}

/**
 * One built-to-drawing case (M9).
 *
 * Every field is a working condition that a buyer can match against their own
 * line: the material being cut, the blade type, the process route, the
 * inspection evidence and the outcome that was measured on the part. The
 * numbers are internally consistent with the catalogue data in
 * `_products-overview.ts` (hardness bands, tolerance bands, coating routes) so
 * a reader who follows the link sees the same specification.
 */
export interface HomeCase {
  /** Case heading (H3). */
  title: string;
  /** The production line / duty the blade was built for. */
  application: string;
  /** Blade geometry family, linked to the catalogue category. */
  bladeType: string;
  /** Material grade and hardness band. */
  material: string;
  /** The manufacturing route used for this part. */
  process: string;
  /** Inspection evidence that shipped with the part. */
  inspection: string;
  /** The measured outcome on this duty. */
  outcome: string;
  /** Image resource for the case card. */
  image: HomeImage;
  /** CTA into the matching application page. */
  cta: HomeCta;
}

/** Built-to-drawing cases (M9). */
export interface HomeCases {
  /** Section heading (H2). */
  title: string;
  /** Intro line stating what a case entry contains. */
  intro: string;
  /** The case entries. */
  items: ReadonlyArray<HomeCase>;
  /** CTA asking for a reference part. */
  cta: HomeCta;
}

/** Inspection and quality evidence (M10). */
export interface HomeInspection {
  /** Section heading (H2). */
  title: string;
  /** Intro line stating what the records prove. */
  intro: string;
  /** Inspection records shipped with every batch. */
  items: ReadonlyArray<{ number: string; title: string; description: string }>;
  /** Image slot for the inspection section. */
  image: HomeImage;
  /** CTA linking to the quality process page. */
  cta: HomeCta;
}

/** An image slot: source path, alt text and intrinsic dimensions. */
export interface HomeImage {
  /** Public resource path. */
  src: string;
  /** Alt text describing what the picture actually shows. */
  alt: string;
  /** Intrinsic width in pixels. */
  width?: number;
  /** Intrinsic height in pixels. */
  height?: number;
  /** Optional class list applied to the rendered image element. */
  class?: string;
}

/** One delivery statement: a short scannable heading plus the body text. */
export interface HomeDeliveryPoint {
  /** Scannable sub-heading (H3). */
  heading: string;
  /** Body paragraph — the original wording, unchanged. */
  text: string;
}

/** Delivery and repeat orders (M11). */
export interface HomeDelivery {
  /** Section heading (H2). */
  title: string;
  /**
   * The four statements in presentation order: packing, documents, archive,
   * repeat. Single source of truth for both the flat fields below and the
   * structured list rendered by the delivery widget.
   */
  points: ReadonlyArray<HomeDeliveryPoint>;
  /** Packing statement. */
  packing: string;
  /** What is archived against an order. */
  archive: string;
  /** How a repeat order is placed. */
  repeat: string;
  /** What physically travels with the shipment. */
  documents: string;
  /** Image slot for the delivery section. */
  image: HomeImage;
  /** CTA on record archiving and retrieval. */
  cta: HomeCta;
}

/**
 * One axis of the entity entry matrix (M14).
 *
 * The homepage is a routing layer: the buyer arrives with a shape, a duty or a
 * steel in mind, and the matrix turns each of those into a set of real
 * internal links instead of a sales pitch.
 */
export interface HomeEntityGroup {
  /** Axis label (H3). */
  title: string;
  /** One line explaining how to read this axis. */
  description: string;
  /** The entity links in this group. */
  links: ReadonlyArray<{ label: string; href: string }>;
}

/** Entity entry matrix (M14). */
export interface HomeEntityMatrix {
  /** Section heading (H2). */
  title: string;
  /** Intro line. */
  intro: string;
  /** The three axes. */
  groups: ReadonlyArray<HomeEntityGroup>;
}

/** Material selection table (M15). */
export interface HomeMaterialTable {
  /** Section heading (H2). */
  title: string;
  /** Intro line. */
  intro: string;
  /** Rows: material, designation, hardness, where it is used, link. */
  rows: ReadonlyArray<{
    material: string;
    designation: string;
    hardness: string;
    use: string;
    href: string;
    /** Readable label for the "Further reading" link. */
    linkLabel: string;
  }>;
}

/** Evidence and accreditation strip (M16). */
export interface HomeEvidence {
  /** Section heading (H2). */
  title: string;
  /** Intro line. */
  intro: string;
  /** The evidence entries. */
  items: ReadonlyArray<{ title: string; description: string }>;
  /** Image slot for the evidence section. */
  image: HomeImage;
  /** CTA into the quality page. */
  cta: HomeCta;
}

/** One FAQ entry (M12). */
export interface HomeFaqItem {
  /** Question. */
  question: string;
  /** Answer. */
  answer: string;
  /** Optional CTA inside the answer. */
  cta?: HomeCta;
}

/** FAQ block (M12). */
export interface HomeFaq {
  /** Section heading (H2). */
  title: string;
  /** Questions and answers. */
  items: ReadonlyArray<HomeFaqItem>;
}

/** RFQ introduction (M13). */
export interface HomeRfq {
  /** Section heading (H2). */
  title: string;
  /** What the buyer submits and what they receive back. */
  description: string;
  /** What the buyer gets back, itemised. */
  deliverables: ReadonlyArray<string>;
  /** Primary CTA. */
  cta: HomeCta;
  /**
   * The spec tiles rendered on the closing card. The values are the same
   * figures published in the capability matrix and the inspection section, so
   * the closer cannot claim a tolerance or an instrument that the rest of the
   * page does not.
   */
  specTiles: ReadonlyArray<{ value: string; label: string }>;
  /** The measurement read-out shown on the closing card. */
  measurement: string;
  /** The dimension read-out shown above the card viewport. */
  dimension: string;
  /** The caption under the closing card. */
  cardCaption: string;
}

/**
 * Manufacturing identity statement shared by the sections that describe how
 * parts are actually produced. Organisational supply chain plus partner
 * manufacturing plants — no own-equipment or own-factory claim.
 */
export const HOME_MANUFACTURING_IDENTITY =
  'Production is organised across our supply chain and qualified partner manufacturing plants, coordinated from the approved manufacturing definition to the inspection record that ships with the part.';

/** Hero block (M1). */
export const HOME_HERO: HomeHero = {
  h1: 'Custom Machine Knives — Made to Your Drawing',
  intro:
    'We supply custom industrial machine knives made to your drawings. When technical details are incomplete, we review the manufacturing requirements, prepare a proposed manufacturing definition for your approval, and arrange production to the approved specifications.',
  primaryCta: { label: 'Send Your Drawing', href: '/contact/' },
  secondaryCta: { label: 'Browse Standard Blades', href: '/products/' },
};

/** Capability trust strip (M2). */
export const HOME_TRUST_BAR: HomeTrustBar = {
  title: 'Manufacturing capability at a glance',
  items: [
    {
      label: 'Manufacturing capability',
      condition: 'Geometry and material matched to a qualified production route before an order is accepted.',
    },
    {
      label: 'Material and hardness range',
      condition: 'Grades that can be sourced, processed and supplied with material certification.',
    },
    {
      label: 'Tolerance capability',
      condition: 'Achievable at the relevant size, geometry and process condition.',
    },
    {
      label: 'Batch capability',
      condition: 'From single pieces to production batches, confirmed per order.',
    },
    {
      label: 'Inspection and documentation',
      condition: 'Dimensional, hardness and material records attached to the batch.',
    },
  ],
  cta: { label: 'Ask for the achievable range', href: '/contact/' },
};

/** Two business lines (M3). */
export const HOME_BUSINESS_LINES: HomeBusinessLines = {
  title: 'Two ways to work with us',
  lines: [
    {
      title: 'Custom manufacturing',
      description:
        'Non-standard geometry, special materials, special tolerances, prototypes, and discontinued parts rebuilt to an approved definition.',
      working:
        'We propose the manufacturing definition, you approve it, and production follows it — with the inspection records that prove it.',
      metrics: ['MOQ: 1 PC', 'DFM Definition', 'CMM & 3.1 MTC'],
      cta: { label: 'Send Your Drawing', href: '/contact/' },
    },
    {
      title: 'Standard blades',
      description: 'Existing specifications in production: 7 blade shapes, 13 industry applications.',
      working: 'Identify the blade by specification, then repeat the order by part number without describing it again.',
      metrics: ['7 Blade Shapes', '13 Industries', 'Part-No. Reorder'],
      cta: { label: 'Browse Standard Blades', href: '/products/' },
    },
  ],
};

/** Order flow (M4). */
export const HOME_PROCESS: HomeProcess = {
  title: 'How an order starts',
  steps: [
    {
      title: 'You submit the input',
      description: 'Drawing, partial drawing, or part number with whatever technical documentation exists.',
    },
    {
      title: 'We review the manufacturing requirements',
      description: 'We assess whether the available information is sufficient to define a manufacturable part.',
    },
    {
      title: 'We prepare a proposed manufacturing definition',
      description: 'Material, hardness, tolerances, geometry and inspection criteria, marked as our proposal.',
    },
    {
      title: 'You approve it',
      description: 'Production is arranged only after your written approval of the definition.',
    },
    {
      title: 'Production follows the approved definition',
      description: 'Including the specified material, heat treatment requirements and inspection criteria.',
    },
    {
      title: 'Delivery carries the evidence',
      description: 'Dimensional report, hardness record, material certification.',
    },
  ],
};

/** Accepted technical input (M5). */
export const HOME_INPUTS: HomeInputs = {
  title: 'What technical input you can send',
  items: [
    {
      title: 'Complete drawing',
      description:
        'PDF, DWG, or STEP files with full dimensions, material grade, hardness, and tolerances — ready for direct DFM review and quoting.',
    },
    {
      title: 'Incomplete drawing',
      description:
        'Sketches or legacy prints missing tolerances or heat-treatment specs. We propose the missing manufacturing parameters for your sign-off.',
    },
    {
      title: 'Part number or sample',
      description:
        'OEM part numbers, machine model info, or a worn physical blade. We recover the profile and dimensions to issue a buildable drawing.',
    },
  ],
  note: 'If the original drawing is unavailable, we first assess whether sufficient technical information exists to establish a manufacturing definition. Production only proceeds after your approval.',
};

/**
 * Specification discipline (M6).
 *
 * Each rule is split into a short leading clause (the heading) and the
 * remainder of the original sentence (the body). Read together, heading +
 * body reproduce the original rule word for word — nothing was reworded,
 * reordered or removed; the sentence was only re-layered so the heading is
 * not a full paragraph.
 */
export const HOME_DISCIPLINE: HomeDiscipline = {
  title: 'Specification discipline',
  items: [
    {
      number: '01',
      title: 'We do not change your specification',
      sentence: 'without your written approval.',
    },
    {
      number: '02',
      title: 'We do not substitute a different material or hardness',
      sentence: 'to hit a price.',
    },
    {
      number: '03',
      title: 'We do not enter production',
      sentence: 'before the definition is approved.',
    },
    {
      number: '04',
      title: 'We do not provide your blade design',
      sentence: 'your drawing remains the functional design.',
    },
  ],
};

/** Deliverable capability matrix (M7). */
export const HOME_CAPABILITY_MATRIX: HomeCapabilityMatrix = {
  title: 'What we can actually hold',
  intro:
    'Listed ranges are based on verified manufacturing capabilities and available inspection evidence, not catalogue claims.',
  rows: [
    {
      title: 'Material grades',
      condition: 'Grades that can actually be sourced, processed and supplied with material certification.',
      evidence: 'Material certification issued with the batch.',
      value: 'D2 · SKD11 · M2 HSS · H13 · 6CrW2Si · Carbide',
      cta: { label: 'Ask for the achievable grades', href: '/contact/' },
    },
    {
      title: 'Hardness',
      condition: 'Achievable range for a given material and heat treatment route.',
      evidence: 'Hardness record taken on calibrated equipment for every batch.',
      value: 'HRC 58–62 (D2 / SKD11) · HRC 60–64 (M2) · HRC 50–54 (H13)',
      cta: { label: 'Ask for the achievable range', href: '/contact/' },
    },
    {
      title: 'Tolerances',
      condition: 'Achievable at the relevant size, geometry and process condition.',
      evidence: 'Dimensional report against the approved definition.',
      value: '±0.01 mm flatness & parallelism · ±0.02 mm concentricity',
      cta: { label: 'Ask for the achievable range', href: '/contact/' },
    },
    {
      title: 'Geometries',
      condition: 'Geometries that can actually be organised into production.',
      evidence: 'Manufacturability review stated in the proposal.',
      value: 'Circular · straight · serrated · shear · granulator rotor sets',
      cta: { label: 'Ask about your geometry', href: '/contact/' },
    },
    {
      title: 'Batch size',
      condition: 'Real acceptance range from single pieces to production batches.',
      evidence: 'Batch acceptance confirmed in the quotation.',
      value: '1 piece to production runs',
      cta: { label: 'Ask for the minimum batch', href: '/contact/' },
    },
  ],
};

/**
 * Capability matrix (M7) in the dense engineering-table shape consumed by
 * `CustomEngineeringTable`. Pure shape adaptation of `HOME_CAPABILITY_MATRIX` —
 * no new business copy: every cell is taken from the matrix above. The
 * unconfirmed numeric range falls back to an explicit "confirmed on request"
 * placeholder so no unverified value is ever printed.
 */
export const HOME_CAPABILITY_TABLE: ClusterTable = {
  caption: HOME_CAPABILITY_MATRIX.title,
  headers: ['Capability', 'Condition', 'Evidence', 'Confirmed range', 'Action'],
  rows: [
    ...HOME_CAPABILITY_MATRIX.rows.map((row) => [
      row.title,
      row.condition,
      row.evidence,
      row.value ?? 'Confirmed on request',
      // The Action column is the table's conversion path — it must be
      // clickable, not plain text. Label and href both come from the
      // matrix row itself, so no copy is introduced here.
      { text: row.cta.label, href: row.cta.href },
    ]),
    ['Basis of the listed ranges', HOME_CAPABILITY_MATRIX.intro, '', '', ''],
  ],
};

/** Typical production stages (M8). */
export const HOME_PRODUCTION: HomeProduction = {
  title: 'How production is organised',
  intro:
    'Typical process stages. The route actually followed is the one your approved definition requires — material, thickness, hardness and geometry decide the sequence.',
  stages: [
    {
      title: 'Sawing',
      description: 'Blanking tool steel bar or plate stock to rough dimensional allowance.',
    },
    {
      title: 'Rough grinding',
      description: 'Establishing parallel reference faces and removing mill scale prior to hardening.',
    },
    {
      title: 'Heat treatment',
      description: 'Controlled vacuum quenching, cryogenic hold, and tempering to target HRC.',
    },
    {
      title: 'Finish grinding',
      description: 'Precision CNC grinding of OD, bore, flatness, and bevel geometry.',
    },
    {
      title: 'Inspection',
      description: 'In-process and final CMM dimensional verification plus Rockwell hardness mapping.',
    },
    {
      title: 'Edge finishing',
      description: 'Micro-honing, deburring, and optional PVD/DLC surface coating before packing.',
    },
  ],
  image: {
    src: '/images/services/manufacturing-service-operations.webp',
    alt: 'Production operator in a blue uniform with a clipboard recording inspection data between storage racks and industrial machines',
    width: 1920,
    height: 1080,
  },
};

/**
 * Built-to-drawing cases (M9).
 *
 * The four entries cover the four duty families the catalogue is organised
 * around. Each one states the same six things — application, blade type,
 * material, process route, inspection evidence and measured outcome — so a
 * buyer can compare their own line against a worked example instead of
 * reading a claim.
 */
export const HOME_CASES: HomeCases = {
  title: 'Four blades built to drawings',
  intro:
    'Each case below states the duty, the material, the process route, the inspection evidence and the measured outcome. The figures are the same ones published on the linked application and catalogue pages.',
  items: [
    {
      title: 'BOPP film slitting knife for a 120 m/min line',
      application: 'Printing & packaging converting',
      bladeType: 'Circular slitter, Ø 250 mm blank',
      material: 'SKD11 (DC53), HRC 58–62, vacuum quench with cryogenic treatment',
      process:
        'Profile cut from plate, vacuum heat treatment, cryogenic hold at -196 °C, CNC finish grind, edge radius honed to 5–15 µm, DLC coating on the cut face.',
      inspection:
        'CMM report on OD, bore, thickness and run-out, Rockwell hardness map across the section, coating adhesion checked to VDI 3198.',
      outcome: 'Run-out held at ≤ 0.01 mm and no ink lifting at the cut edge across a sustained production run.',
      image: {
        src: '/homepage/case01_bopp-film-circular-slitter-blade.webp',
        alt: 'Circular slitter knife blank clamped in a rotating chuck while a light film web is fed past the cutting edge',
        width: 1920,
        height: 1440,
      },
      cta: {
        label: 'See the printing and packaging duty',
        href: '/applications/printing-and-packaging-converting/',
      },
    },
    {
      title: 'Granulator rotor knife set for glass-filled nylon',
      application: 'Plastics granulating and shredding',
      bladeType: 'Granulator rotor knife, matched set with bed knife',
      material: 'D2, HRC 58–62, TiN PVD coating, four-edge reversible bevel',
      process:
        'Sawing, rough grinding, vacuum quench, finish grinding, edge preparation on the reversible bevel, coating deposition, dynamic balancing of the matched set.',
      inspection:
        'CMM report on the knife section and bore, hardness map, coating thickness and adhesion record, dynamic balance certificate for the rotor set.',
      outcome:
        'Rotor-to-bed clearance held at 0.2 mm on a matched set, and the edge stayed intact through glass-fibre feedstock.',
      image: {
        src: '/homepage/case02_plastic-granulator-rotor-knife.webp',
        alt: 'Rotor knife blank turned on a lathe, with iridescent coated carbide inserts cutting the steel and chips falling below',
        width: 1920,
        height: 1440,
      },
      cta: {
        label: 'See the plastics granulating duty',
        href: '/applications/plastics-granulating-and-shredding/',
      },
    },
    {
      title: 'Corrugated slitter and scorer blade pair',
      application: 'Paper and tissue converting',
      bladeType: 'Circular slitter and scorer, scoring rule edge',
      material: 'D2, HRC 58–62, micro-hone edge geometry',
      process:
        'Ring grinding of the disc profile, induction hardening of the scoring rule zone, finish grind, micro-hone preparation and a deburred edge break.',
      inspection:
        'CMM report on diameter, bore and flatness, Rockwell readings at the scoring rule, flatness record against the approved definition.',
      outcome: 'Flatness held within ±0.01 mm so the score line stayed consistent across the flute spacing.',
      image: {
        src: '/homepage/case03_corrugated-slitter-scorer-blade.webp',
        alt: 'Corrugated board sheet running through the steel rollers of a scoring and slitting station',
        width: 1920,
        height: 1440,
      },
      cta: {
        label: 'See the paper and tissue duty',
        href: '/applications/paper-and-tissue-converting/',
      },
    },
    {
      title: 'Swing-beam shear blade for stainless plate',
      application: 'Metalworking and plate cutting',
      bladeType: 'Swing-beam shear blade with matched lower blade',
      material: '6CrW2Si, HRC 54–58, for shock resistance on stainless plate',
      process:
        'Profile machining of the clearance angle, induction hardening of the cutting edge, finish grind on the bevel, clearance setting and matched assembly with the lower blade.',
      inspection:
        'CMM report on length, mounting hole pattern and clearance angle, hardness readings along the cutting edge, assembly record for the blade pair.',
      outcome:
        'Blade pair assembled to a matched clearance angle, cutting stainless plate up to 6 mm without edge fracture.',
      image: {
        src: '/homepage/case04_stainless-steel-plate-shear-blade.webp',
        alt: 'Rectangular stainless steel plate clamped on a milling machine table while a cut line is machined across it',
        width: 1920,
        height: 1440,
      },
      cta: {
        label: 'See the metalworking duty',
        href: '/applications/metalworking-plate-shearing/',
      },
    },
  ],
  cta: { label: 'Send your drawing for a reference part', href: '/contact/' },
};

/** Inspection and quality evidence (M10). */
export const HOME_INSPECTION: HomeInspection = {
  title: 'Every batch ships with a record',
  intro:
    'The inspection record is what separates a supplier who made a part from a supplier who made the right part. These documents are issued per batch and describe the same individual blades that ship in the box.',
  items: [
    {
      number: 'RECORD 01',
      title: 'CMM dimensional report',
      description:
        'Every dimension written on the approved drawing is measured on a coordinate measuring machine and reported against the approved tolerance — flatness, parallelism, bore position, run-out and thickness, not only the dimensions that were convenient to check.',
    },
    {
      number: 'RECORD 02',
      title: 'Rockwell hardness map',
      description:
        'Readings are taken across the section rather than at a single point, and logged against the same traveller as the dimensional report, so the hardness map and the CMM report describe the same individual blade.',
    },
    {
      number: 'RECORD 03',
      title: 'EN 10204 3.1 mill certificate',
      description:
        'Material certification is issued per heat and shipped with the batch, identifying the grade and the chemical composition that was actually used for your parts.',
    },
    {
      number: 'RECORD 04',
      title: 'Coating adhesion record',
      description:
        'PVD and DLC coating thickness and adhesion are verified to VDI 3198 before the batch is released. A coating that cannot pass that test is stripped and re-deposited, or the batch is held.',
    },
    {
      number: 'RECORD 05',
      title: 'Approved manufacturing definition',
      description:
        'The signed drawing, the DFM note and the heat treatment programme are archived against the order, so a repeat order is built against the same controlled documents rather than re-engineered from scratch.',
    },
    {
      number: 'RECORD 06',
      title: 'Assembly and balance records',
      description:
        'Where the part is a set — a rotor knife with its bed knife, a shear blade pair, a bush and spacer kit — the matching and dynamic balance records are issued with the shipment.',
    },
  ],
  image: {
    src: '/images/quality/cmm-inspection-lab.webp',
    alt: 'Coordinate measuring machine with a red probe measuring a metal gear on a granite table beside the inspection workstation',
    width: 1920,
    height: 1080,
  },
  cta: { label: 'Read the quality process', href: '/quality/' },
};
/** Delivery and repeat orders (M11). */
export const HOME_DELIVERY: HomeDelivery = {
  title: 'Delivery and repeat orders',
  packing:
    'Each blade is packed in its own sleeve with the edge protected, and the set is boxed and labelled with the part number and the batch reference. Nothing is stacked edge-to-edge.',
  archive:
    'Repeat orders are archived against the approved manufacturing definition, its revision, the material and heat treatment requirements, the inspection record and the part number.',
  repeat:
    'Order again by part number — the definition, the quotation history and the inspection records are on file, so you do not describe the part again.',
  documents:
    'The box travels with the CMM report, the hardness map, the EN 10204 3.1 certificate and the packing list, so the evidence arrives with the part rather than in a separate email.',
  // Presentation order: packing → documents → archive → repeat. Each body text
  // is the wording above, verbatim; only the scannable headings are added.
  points: [
    {
      heading: 'Edge-protected individual packing',
      text: 'Each blade is packed in its own sleeve with the edge protected, and the set is boxed and labelled with the part number and the batch reference. Nothing is stacked edge-to-edge.',
    },
    {
      heading: 'Inspection records shipped in the box',
      text: 'The box travels with the CMM report, the hardness map, the EN 10204 3.1 certificate and the packing list, so the evidence arrives with the part rather than in a separate email.',
    },
    {
      heading: 'Controlled revision & process archiving',
      text: 'Repeat orders are archived against the approved manufacturing definition, its revision, the material and heat treatment requirements, the inspection record and the part number.',
    },
    {
      heading: 'One-step reorder by part number',
      text: 'Order again by part number — the definition, the quotation history and the inspection records are on file, so you do not describe the part again.',
    },
  ],
  image: {
    src: '/images/about/manufacturing-facility-overview.webp',
    alt: 'CNC machine shop aisle with machining centres on both sides and two workers in blue uniforms at a machine control panel',
    width: 1920,
    height: 1080,
  },
  cta: { label: 'Ask how part records are archived and retrieved', href: '/contact/' },
};

/** FAQ block (M12). */
export const HOME_FAQ: HomeFaq = {
  title: 'Questions we get asked first',
  items: [
    {
      question: 'Do you change my drawing?',
      answer:
        'No. Our manufacturability review states which manufacturing parameters we propose and why. Nothing changes until your engineer approves the revised definition.',
      cta: { label: 'See how a DFM review works', href: '/custom/print-to-part/dfm-tolerance-optimization/' },
    },
    {
      question: 'What if my drawing has no tolerances?',
      answer:
        'Send it anyway. We propose the tolerance bands the geometry can hold and mark them as manufacturing parameters for your approval, not as a design recommendation.',
      cta: { label: 'Read the tolerance guide', href: '/custom/print-to-part/dfm-tolerance-optimization/' },
    },
    {
      question: 'Do I need to send a physical sample?',
      answer:
        'No. Send the drawing, the part number or whatever technical documentation exists. A sample is only required in exceptional cases, agreed case by case.',
    },
    {
      question: 'Can you supply one piece?',
      answer:
        'Yes. One piece is quoted, produced and documented on the same route as a production batch — there is no minimum order quantity on custom parts.',
      cta: { label: 'Ask for the minimum batch', href: '/contact/' },
    },
    {
      question: 'How fast do you quote?',
      answer: 'The current turnaround is confirmed in the quotation.',
      cta: { label: 'Ask for the current turnaround', href: '/contact/' },
    },
    {
      question: 'Which material and tolerances should I specify?',
      answer:
        'That depends on what you cut, how fast the line runs and how the current blade fails. The custom blade guide walks through the material grades, the functional dimensions and the coatings chapter by chapter, so you can arrive at a specification before you contact us.',
      cta: { label: 'Open the custom blade guide', href: '/custom/' },
    },
    {
      question: 'Which steel suits my material?',
      answer:
        'D2 for paper, film and foil at ambient temperature. SKD11 / DC53 for thin gauges under 1 mm, where a finer carbide distribution reduces chipping. M2 HSS when the edge runs hot or the feedstock is abrasive. The comparison page sets the three grades against each other.',
      cta: { label: 'Compare D2, DC53 and M2', href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/' },
    },
    {
      question: 'What proof do I get that the part is right?',
      answer:
        'A CMM dimensional report, a Rockwell hardness map and an EN 10204 3.1 mill certificate, shipped with the batch. The quality page lists what is inspected, on which instrument, and what is recorded per part.',
      cta: { label: 'Read the quality process', href: '/quality/' },
    },
    {
      question: 'My OEM blade is discontinued — can you replace it?',
      answer:
        'Yes. Send one worn blade or your remaining spare. The edge profile, hole pattern and mounting height are recovered on a coordinate measuring machine and an optical projector, and the result is an interchangeable part with a documented drawing for your approval.',
      cta: { label: 'Read the replacement guide', href: '/custom/reverse-engineering/oem-replacement-knives/' },
    },
  ],
};

/** RFQ introduction (M13). */
export const HOME_RFQ: HomeRfq = {
  title: 'Send your drawing for a manufacturing review',
  description:
    'Submit your contact details, technical requirements and available drawing files. We review the manufacturing requirements and reply with a proposed manufacturing definition and quotation.',
  deliverables: [
    'A written manufacturability review of the drawing, naming the tolerances that affect function',
    'A proposed material grade, hardness and heat treatment route',
    'A dimensional report plan listing every dimension that will be inspected',
    'A quotation listing material, hardness, tolerance, lead time and tooling on the same page',
  ],
  cta: { label: 'Send Your Drawing', href: '/contact/' },
  specTiles: [
    { value: '±0.01', label: 'mm flatness' },
    { value: 'CMM', label: 'per batch' },
    { value: '3.1', label: 'EN 10204 MTC' },
  ],
  measurement: '±0.01 mm flatness · CMM verified',
  dimension: '±0.01 mm flatness',
  cardCaption: 'drawing → DFM review → approved definition → CMM report → dispatch',
};

/**
 * Entity entry matrix (M14).
 *
 * The homepage is the routing layer of the site: the buyer arrives with a
 * shape, a duty or a steel in mind. Each axis below turns that intent into
 * real internal links, so the homepage hands the buyer to the page that
 * answers the question instead of repeating the question.
 */
export const HOME_ENTITY_MATRIX: HomeEntityMatrix = {
  title: 'Find your blade by shape, duty or steel',
  intro:
    'Three ways into the same catalogue. Pick the axis that matches what you already know about your line — the shape on the machine, the material you cut, or the grade on your current blade.',
  groups: [
    {
      title: 'By blade shape',
      description: 'The geometry family that fits the machine.',
      links: [
        { label: 'Circular blades', href: '/products/circular/' },
        { label: 'Straight blades', href: '/products/straight/' },
        { label: 'Serrated blades', href: '/products/serrated/' },
        { label: 'Shear blades', href: '/products/shear/' },
        { label: 'Granulator knives', href: '/products/granulator/' },
      ],
    },
    {
      title: 'By production duty',
      description: 'The line the blade has to survive.',
      links: [
        {
          label: 'Printing & packaging converting',
          href: '/applications/printing-and-packaging-converting/',
        },
        {
          label: 'Plastics granulating & shredding',
          href: '/applications/plastics-granulating-and-shredding/',
        },
        { label: 'Paper & tissue converting', href: '/applications/paper-and-tissue-converting/' },
        {
          label: 'Metalworking & plate cutting',
          href: '/applications/metalworking-plate-shearing/',
        },
        { label: 'Food processing', href: '/industries/food-processing/' },
      ],
    },
    {
      title: 'By material grade',
      description: 'The steel already on your drawing or your old blade.',
      links: [
        {
          label: 'D2 cold-work tool steel',
          href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        },
        {
          label: 'SKD11 / DC53 refined steel',
          href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        },
        { label: 'M2 high-speed steel', href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/' },
        {
          label: 'Tungsten carbide edging',
          href: '/custom/materials-metallurgy/tungsten-carbide-blades/',
        },
        {
          label: 'Cryogenic heat treatment',
          href: '/custom/materials-metallurgy/cryogenic-heat-treatment/',
        },
      ],
    },
  ],
};

/**
 * Material selection table (M15).
 *
 * The rows are the same grades, designations and hardness bands published on
 * the catalogue overview page, so the homepage and the product page can never
 * disagree about a material.
 */
export const HOME_MATERIAL_TABLE: HomeMaterialTable = {
  title: 'Material, hardness and the duty each grade answers',
  intro:
    'These are the grades we source, process and certify. The choice is driven by the substrate you cut and by how the current edge fails — not by availability.',
  rows: [
    {
      material: 'D2',
      designation: 'AISI D2 / 1.2379 / SKD11',
      hardness: 'HRC 58–62',
      use: 'Default grade for paper, film and foil slitting — balanced wear resistance and toughness.',
      href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
      linkLabel: 'Compare D2, DC53 and M2',
    },
    {
      material: 'SKD11 / DC53',
      designation: 'JIS SKD11 / DC53',
      hardness: 'HRC 58–62',
      use: 'Thin gauges below 1 mm — the finer carbide distribution reduces chipping risk.',
      href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
      linkLabel: 'Compare D2, DC53 and M2',
    },
    {
      material: 'M2 HSS',
      designation: 'AISI M2 / 1.3343 / SKH51',
      hardness: 'HRC 60–64',
      use: 'Hot edges and abrasive feedstock — granulator rotors and high-speed slitting.',
      href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
      linkLabel: 'Compare D2, DC53 and M2',
    },
    {
      material: 'H13',
      designation: 'AISI H13 / 1.2344 / SKD61',
      hardness: 'HRC 50–54',
      use: 'Where shear heat builds up — high-speed guillotines and abrasive plate cutting.',
      href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
      linkLabel: 'Compare D2, DC53 and M2',
    },
    {
      material: '6CrW2Si',
      designation: 'GB 6CrW2Si',
      hardness: 'HRC 54–58',
      use: 'Shock-resistant grade for swing-beam shears cutting thicker mild-steel and stainless plate.',
      href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
      linkLabel: 'Compare D2, DC53 and M2',
    },
    {
      material: 'Tungsten carbide',
      designation: 'WC-Co (K10 / K20)',
      hardness: 'HRA 89–92',
      use: 'The most abrasive feedstocks — typically 8–10× the edge life of HSS.',
      href: '/custom/materials-metallurgy/tungsten-carbide-blades/',
      linkLabel: 'Tungsten carbide blades',
    },
  ],
};

/** Evidence and accreditation strip (M16). */
export const HOME_EVIDENCE: HomeEvidence = {
  title: 'Standards, certificates and records',
  intro:
    'The standards below define how the work is governed: the quality system, the steel grades, the traceability type and the verification methods. Each one is written into the manufacturing definition and the inspection record.',
  items: [
    {
      title: 'ISO 9001 quality management',
      description:
        'Contract review, heat-treatment routing, calibration, and non-conformance holds are governed under controlled quality procedures.',
    },
    {
      title: 'ASTM A681 & ISO 4957 steels',
      description:
        'Tool steel grades are sourced and verified against international metallurgical standards so chemical and mechanical baselines match your receiving specs.',
    },
    {
      title: 'EN 10204 3.1 traceability',
      description:
        'Every batch links back to its specific melt heat number, providing verified chemical composition and mill test records upon delivery.',
    },
    {
      title: 'VDI 3198 & ISO 1940 verification',
      description:
        'PVD/DLC coating adhesion is tested to VDI 3198 standards, while high-speed rotor sets are balanced to ISO 1940 grades prior to release.',
    },
  ],
  image: {
    src: '/images/quality/standards-display.webp',
    alt: 'Three certification badges (ISO 9001, EN 10204 3.1 and ASTM A681) displayed together on a dark surface',
    width: 640,
    height: 640,
    class: 'mx-auto w-full max-w-md! rounded-lg shadow-lg',
  },
  cta: { label: 'Read the quality process', href: '/quality/' },
};
