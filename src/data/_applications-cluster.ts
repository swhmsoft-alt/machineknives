// src/data/_applications-cluster.ts
// ─────────────────────────────────────────────────────────────────────────────
// Buyer-dimension content silo for /applications/ — the "application ×
// material × machine" landing page cluster.
//
// Why this file exists
// --------------------
// The site already had two complete content axes:
//
//   /products/<category>/…      — by blade TYPE (factory view)
//   /custom/<subtopic>/<leaf>/ — by engineering CAPABILITY
//   /industries/<sector>/       — by INDUSTRY SECTOR
//
// What it did not have was the axis a procurement engineer actually searches
// on: "I cut 30 % glass-filled nylon on a granulator and the rotor blades keep
// chipping". That is a three-dimensional intent — application (which line) ×
// material (what is being cut) × machine (which machine family) — and none of
// the three existing axes could express it.
//
// This module provides the data model for that third axis:
//
//   Hub       /applications/                    (APPLICATIONS_HUB)
//   Line      /applications/<line>/             (APPLICATION_LINES)
//   Solution  /applications/<line>/<solution>/  (APPLICATION_SOLUTIONS)
//
// Design rules honoured here
// -------------------------
//   • Strict data–view separation: no markup, no prose outside the records.
//   • Every engineering figure is copied from an existing, already-published
//     source in this repository — product frontmatter, the /custom/ cluster
//     tables and the /industries/ pages. Nothing here is invented.
//   • Where a source value was lost to an encoding fault, the cell is marked
//     `[MISSING SPEC: …]` instead of being silently reconstructed.
//   • OEM machine names are machine FAMILY names only (Rapid / Cumberland /
//     Herbold). No OEM part numbers are ever asserted.
//   • Internal links point at pages that already exist.
//
// Update APPLICATIONS_LAST_REVIEWED whenever the on-page content materially
// changes so the freshness signal stays honest.
// ─────────────────────────────────────────────────────────────────────────────

/** Freshness signal for the /applications/ cluster. */
export const APPLICATIONS_LAST_REVIEWED = '2026-12-03';

/** A hard number shown in a hero strip or a stat card. */
export interface ApplicationSpec {
  label: string;
  value: string;
}

/** A high-frequency procurement / engineering question. */
export interface ApplicationFaq {
  title: string;
  description: string;
}

/** A dense engineering table (headers + rows). */
export interface ApplicationTable {
  /** Visible table title, also used as the screen-reader caption. */
  caption: string;
  headers: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<string>>;
}

/** A short prose block — used for mechanism explanations. */
export interface ApplicationSection {
  title: string;
  description: string;
}

/** A cross-link inside the silo. */
export interface ApplicationLink {
  text: string;
  href: string;
  description: string;
}

/** One failure mode specific to this production line. */
export interface ApplicationFailure {
  /** The symptom the buyer reports. */
  failure: string;
  /** Why it actually happens. */
  rootCause: string;
  /** The engineering countermeasure. */
  solution: string;
  /** Numeric target of the countermeasure. */
  specs: string;
}

/** One documented, quantified outcome from the shop floor. */
export interface ApplicationCase {
  /** Short case identifier shown in the evidence block. */
  code: string;
  /** The situation the buyer walked in with. */
  pain: string;
  /** What was changed. */
  solution: string;
  /** The measured result. */
  result: string;
}

/** The three-dimensional landing page: application × material × machine. */
export interface ApplicationSolution {
  /** URL segment under /applications/<line>/. */
  slug: string;
  /** Owning line slug. */
  line: string;
  /** H1 — locks the three-dimensional search intent. */
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** Eyebrow above the H1. */
  eyebrow: string;
  /** One-sentence answer shown in the first screen. */
  lead: string;
  /** Quantified data cards in the hero. */
  specs: ReadonlyArray<ApplicationSpec>;
  /** Direct Answer Box — the conclusion, stated before anything else. */
  answer: { headline: string; body: string };
  /** Machine & Spec Fit — which machines this fits and to what tolerance. */
  machineFit: ApplicationTable;
  /** Material & Coating Match — why this grade and coating for this cut. */
  materialMatch: ApplicationTable;
  /** Line-specific failure modes only (2–3), not the full atlas. */
  failures: ReadonlyArray<ApplicationFailure>;
  /** The quantified shop-floor outcome. */
  evidenceCase: ApplicationCase;
  /** Mechanism sections. */
  sections: ReadonlyArray<ApplicationSection>;
  faqs: ReadonlyArray<ApplicationFaq>;
  /** Sibling pages (knowledge-graph in-links). */
  related: ReadonlyArray<ApplicationLink>;
  /** Pre-filled context tag injected into the RFQ form on this page. */
  interest: string;
}

/** One production line — the application axis. */
export interface ApplicationLine {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  lead: string;
  specs: ReadonlyArray<ApplicationSpec>;
  sections: ReadonlyArray<ApplicationSection>;
  /** Slugs (from APPLICATION_SOLUTIONS) of the pages under this line. */
  solutionSlugs: ReadonlyArray<string>;
  faqs: ReadonlyArray<ApplicationFaq>;
  interest: string;
}

// ─── Hub ─────────────────────────────────────────────────────────────────────

export const APPLICATIONS_HUB = {
  title: 'Machine Knives by Production Line',
  metaTitle: 'Machine Knives by Production Line | Application · Material · Machine',
  metaDescription:
    'Select industrial machine knives by production line, then by the material you cut and the machine you run. D2, DC53, M2 HSS and carbide, with documented tolerances, coatings and service-interval data.',
  eyebrow: 'Application · Material · Machine',
  lead: 'Pick the line that runs your process. Each line page narrows the choice by the material being cut and the machine the blade has to fit — then hands you the spec, the failure diagnosis and the price-per-cut logic.',
  specs: [
    { label: 'Selection Path', value: 'Production line → material → machine → spec' },
    { label: 'Engineering Turnaround', value: 'Quote in 1 business day · dispatch in 2–3 weeks' },
    { label: 'Traceability', value: 'CMM report + EN 10204 3.1 MTC per batch' },
  ],
} as const;

// ─── Production lines ────────────────────────────────────────────────────────

export const APPLICATION_LINES: ReadonlyArray<ApplicationLine> = [
  {
    slug: 'plastics-granulating-and-shredding',
    title: 'Plastics Granulating & Shredding',
    metaTitle: 'Plastics Granulator & Shredder Knives | Rotor, Stator & Bed Blades',
    metaDescription:
      'Rotor, stator and bed knives for plastics granulators and shredders. D2, DC53 and M2 HSS with TiN / TiCN / CrN PVD coating, matched rotor-to-bed clearance and dynamic balancing.',
    eyebrow: 'Production line 01 — Plastics Granulating',
    lead: 'Impact shear, not slicing. The grade, the hook angle and the clearance decide whether the edge survives glass fibre, mineral filler and contamination.',
    specs: [
      { label: 'Rotor Configurations', value: 'Open-rotor 3/5 blade · closed-rotor 3/5 blade + bed' },
      { label: 'Rotor-to-Bed Clearance', value: '0.1–0.3 mm, matched set' },
      { label: 'Edge Life (glass-filled)', value: '42 h continuous run, +160 % vs OEM D2' },
    ],
    sections: [
      {
        title: 'Impact shear, not slicing',
        description:
          'A granulator rotor carries a ring of knives rotating past a stationary bed knife. Material enters the cutting gap and is sheared by impact, so the failure chain runs through the edge angle and the clearance rather than through the blade face finish. Open-rotor (cut-and-throw) geometries push the cut product out of the cutting chamber with the rotation; closed-rotor (scissor-cut) geometries rely on a downstream screen to size the output.',
      },
      {
        title: 'The clearance is a set, not a number',
        description:
          'Rotor-to-bed clearance is quoted as 0.1–0.3 mm depending on the material, and the rotor knife is supplied as a matched set with the bed knife. Running a new rotor against a worn bed transfers the bed wear onto the new edge, and the blade that was bought to stop chipping starts chipping instead.',
      },
    ],
    solutionSlugs: ['glass-filled-nylon-rotor-knives'],
    faqs: [
      {
        title: 'Do you supply the rotor knife and the bed knife as a matched set?',
        description:
          'Yes. The rotor knife works in shear against a stator (bed knife), and we supply matched sets with the rotor-to-bed clearance target stated on the quotation — 0.1–0.3 mm depending on the material being cut.',
      },
      {
        title: 'Which machine families do the rotor knives fit?',
        description:
          'The standard rotor knives are built for the Rapid, Cumberland and Herbold granulator families, and the knife seat and slot dimensions are held to OEM specification so they drop into the existing carrier without re-machining.',
      },
      {
        title: 'How many regrinds can a rotor knife take?',
        description:
          'Up to four regrinds are permitted on standard D2 knives before the cutting edge falls below OEM geometry. The four-edge reversible bevel on the standard rotor knives is sized for exactly that service life.',
      },
    ],
    interest: 'Plastics Granulating & Shredding',
  },
];

// ─── Three-dimensional solutions ─────────────────────────────────────────────

export const APPLICATION_SOLUTIONS: ReadonlyArray<ApplicationSolution> = [
  {
    slug: 'glass-filled-nylon-rotor-knives',
    line: 'plastics-granulating-and-shredding',
    title: 'Custom M2 HSS & TiCN Coated Rotor Knives for Glass-Filled Plastics Granulators',
    metaTitle: 'Glass-Filled Nylon Granulator Rotor Knives | M2 HSS & TiCN Coated Rotor & Bed Blades',
    metaDescription:
      'Granulator rotor and bed knives for glass-filled nylon, PA and PP. DC53 or M2 HSS at HRC 58–64, TiCN / CrN PVD coating, matched rotor-to-bed clearance of 0.1–0.3 mm and dynamic balancing.',
    eyebrow: 'Glass-Filled Plastics · Rotor & Bed Knives',
    lead: 'Glass fibre is the abrasive that decides this cut. The steel must be tough enough not to spall under impact and hard enough not to wear flat — that is why D2 alone fails and DC53 or M2 with a PVD coating does not.',
    specs: [
      { label: 'Material', value: 'DC53 or M2 HSS (1.3343) · carbide tipped for extreme filler' },
      { label: 'Hardness', value: 'DC53 HRC 58–61 · M2 HSS HRC 60±4' },
      { label: 'Coating', value: 'TiN / TiCN / CrN PVD, adhesion per VDI 3198' },
      { label: 'Service Interval', value: '42 h continuous run on 30 % GF nylon (+160 %)' },
    ],
    answer: {
      headline:
        'D2 is the wrong grade for glass-filled feedstock. Specify DC53 for impact duty or M2 HSS with a TiCN coating where the filler is abrasive.',
      body: 'D2 reaches HRC 58–62 and is the hardest-wearing grade in clean, low-shock cutting, but its high carbide volume sits in a comparatively brittle matrix. Under the shock load of a glass-filled or gusseted material the edge spalls within hours. DC53 keeps the same wear class with a finer carbide distribution and a tougher matrix. M2 is a high-speed steel: it holds hardness at cutting temperature and wears far slower on abrasive filler, at a higher material cost. Whichever grade is selected, the blade is vacuum heat-treated and given a reinforced micro-hone edge, and the rotor set is supplied matched to the bed knife at 0.1–0.3 mm clearance.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for glass-filled granulator rotor knives',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        [
          'Rotor configuration',
          'Open-rotor (cut-and-throw), 3 or 5 blades',
          'Lower friction, higher throughput; best for film, fibre and low-density feedstock.',
        ],
        [
          'Rotor configuration (alt.)',
          'Closed-rotor (scissor-cut), 3 or 5 blades + matched bed',
          'Cleaner cut, tighter granulate; best for rigid plastic and engineering polymer.',
        ],
        [
          'Machine families',
          'Rapid · Cumberland · Herbold granulators',
          'Knife seat and slot dimensions held to OEM specification — drops into the existing carrier.',
        ],
        [
          'Standard rotor size',
          '200 × 40 × 20 mm (from 50 mm length / 25 mm width / 12 mm thickness)',
          'Standard sizes held in stock; anything else is machined to your drawing.',
        ],
        [
          'Rotor-to-bed clearance',
          '0.1–0.3 mm, matched set',
          'A new rotor on a worn bed inherits the bed wear and chips anyway.',
        ],
        [
          'Bevel',
          '30° / 35° / 40°, four reversible edges',
          'Four-edge reversible bevel carries the regrind life of the rotor.',
        ],
        [
          'Hook angle',
          '8°–15° general purpose · 18°–22° high-throughput reclaim',
          'Aggressive angles on contaminated feedstock; conservative angles on glass fibre to limit chipping.',
        ],
        [
          'Dimensional tolerance',
          '± 0.01 mm thickness, ± 0.02 mm length, parallelism 0.02 mm',
          'A rotor that runs out of flat generates hunting at the cutting face — that is what starts chipping.',
        ],
        ['Flatness', '± 0.02 mm', 'Checked on the coordinate measuring machine and reported per batch.'],
        [
          'Surface finish',
          'Ra ≤ 0.4 µm',
          'Not a mirror finish — on abrasive duty a mirror face removes the wear allowance.',
        ],
        [
          'Assembly',
          'Matched bush, spacer and bolt set per build',
          'The bushes are quoted with the knife so the fit is matched to the new blade.',
        ],
        [
          'Balance',
          'Dynamically balanced before dispatch',
          'An out-of-balance rotor is a safety event and a bearing-killer on a high-speed machine.',
        ],
        [
          'Clearance angle',
          '[MISSING SPEC: rotor and bed knife clearance angles — the source record lost these digits to an encoding fault; confirm with engineering]',
          'Needed to close the angle window for your specific machine before release.',
        ],
      ],
    },

    materialMatch: {
      caption: 'Material and coating match for glass-filled and mineral-filled feedstock',
      headers: ['Grade', 'Hardness', 'Coating', 'Where it wins', 'Where it does not'],
      rows: [
        [
          'DC53',
          'HRC 58–61',
          'None required',
          'Glass-filled and gusseted material; impact-loaded rotors; contaminated reclaim.',
          'Abrasive filler above roughly 40 % — the edge wears before the toughness is used up.',
        ],
        [
          'M2 HSS (1.3343)',
          'HRC 60±4 (standard rotor spec)',
          'TiCN',
          'Abrasive filled film and filler-loaded polymers; holds hardness at cutting temperature.',
          'Clean, low-shock duty where the higher material cost buys nothing.',
        ],
        [
          'M4 HSS',
          'HRC 62–65',
          'TiAlN or DLC',
          'The most abrasive filled feedstock when edge life dominates cost per cut.',
          'Any duty where edge sharpness in the finished product matters more than edge life.',
        ],
        [
          'D2 / SKD11 (1.2379)',
          'HRC 58–62',
          'TiN',
          'General-purpose cutting, heavy contamination, clean low-shock cutting.',
          'Glass-filled or gusseted material — the brittle matrix spalls first. This is the grade most often fitted by the OEM and the reason blades fail early.',
        ],
        [
          'Tungsten carbide tipped',
          'HRA 90',
          'None',
          'The most abrasive feedstocks; several times the edge life of HSS.',
          'Impact duty on contaminated feedstock, where the carbide tip can be knocked out.',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Vacuum quench plus −196 °C cryogenic treatment on every blade; hardness readings logged against the same traveller as the dimensional report.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Edge chips within hours on glass-filled stock',
        rootCause:
          'D2 matrix too brittle for the shock load — high carbide volume in a comparatively brittle matrix, so the edge spalls before it wears.',
        solution:
          'Move to DC53 with a reinforced micro-hone edge, vacuum quench and −196 °C cryogenic treatment. Match the rotor to a new bed knife instead of a worn one.',
        specs: 'Hardness HRC 58–61 (± 1) · rotor-to-bed clearance 0.1–0.3 mm',
      },
      {
        failure: 'Edge wears flat on abrasive filler',
        rootCause:
          'Glass fibre or mineral filler abrades the cutting edge far faster than the substrate alone would, so the wear allowance is consumed in hours.',
        solution:
          'Upgrade to M2 / M4 high-speed steel or sub-micron tungsten carbide, with a TiAlN or DLC coating applied after the final grind.',
        specs: 'Hardness HRC 60±4 / HRA 90 · service interval 42 h on 30 % GF nylon',
      },
    ],
    evidenceCase: {
      code: 'Case 01',
      pain: '30 % glass-fibre reinforced nylon granulation: OEM D2 blades chipped out every 16 hours and stopped the line.',
      solution:
        'Reverse-engineered from the worn sample, re-specified to DC53 with cryogenic treatment and a reinforced micro-hone edge.',
      result: 'Continuous run time extended to 42 hours (+160 %).',
    },

    sections: [
      {
        title: 'Why D2 keeps failing on this line',
        description:
          'The 30 % glass-filled compound loads the edge in two directions at once. The fibre fraction acts as an abrasive and consumes the wear allowance quickly, while the gusseted sections of the part load the edge as an impact. A grade that is hard enough to survive the impact will not wear slowly enough, and a grade that wears slowly enough will spall. D2 sits in the wrong place on that trade-off for this duty, and no coating changes that — a coating solves a friction problem, not a toughness problem.',
      },
      {
        title: 'What the micro-hone actually does',
        description:
          'The reinforced micro-hone edge breaks the continuous sharp line of a plain ground edge into a controlled radius. Under impact that radius spreads the shock over a short length of edge instead of concentrating it on a single point of carbide, which is the difference between a spall and a surviving corner. It is specified on the drawing and inspected, so it does not depend on the grinding operator remembering it.',
      },
      {
        title: 'Why the set is matched',
        description:
          'A rotor knife and a bed knife work as one cutting system. The rotor-to-bed clearance target of 0.1–0.3 mm is set on the matched set, and the bushes and spacers are quoted with the knife so the fit is matched to the new blade rather than inheriting the wear of the old assembly. Running a new rotor against a worn bed is how an accurate blade ends up running eccentric — and producing exactly the burr it was bought to eliminate.',
      },
    ],
    faqs: [
      {
        title: 'We already replaced the OEM rotor knives with D2 and they still chip. What changes?',
        description:
          'The change is metallurgical, not dimensional. The same geometry in DC53 with a reinforced micro-hone edge, vacuum quench and −196 °C cryogenic treatment survived 42 hours continuous on 30 % glass-filled nylon where the OEM D2 blades lasted 16 hours. If the blades are also being run against a worn bed knife, the matched set has to replace both.',
      },
      {
        title: 'Do we need to change the machine to fit your rotor knives?',
        description:
          'No. The knife seat and slot dimensions are held to OEM specification for the Rapid, Cumberland and Herbold families, and the rotor is supplied dynamically balanced. The machine is not re-machined and the carrier is not modified.',
      },
      {
        title: 'Is M2 or DC53 the right choice for us?',
        description:
          'DC53 when the failure is chipping under impact or the feedstock is contaminated; M2 HSS with a TiCN coating when the failure is abrasive wear from filler. If the filler load is above roughly 40 %, the honest answer is that carbide tipping is the cost-per-cut optimum, and we will say so in the quotation rather than selling you a steel that will not survive.',
      },
      {
        title: 'Can you reverse-engineer our current rotor knives instead of quoting new drawings?',
        description:
          'Yes. Send one worn rotor knife and, where available, the bed knife. The edge profile, bevel angle and hole pattern are measured on a coordinate measuring machine and an optical projector, the composition is read by spectrometry and the as-received hardness by Rockwell testing, and the result is an interchangeable replacement with a documented drawing.',
      },
    ],
    related: [
      {
        text: 'D2 vs DC53 vs M2 — Chipping and Wear Countermeasures',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'The full head-to-head on the three grades, with the failure-mode selection matrix.',
      },
      {
        text: 'OEM Replacement Blades — 1:1 Drop-In Replacements',
        href: '/custom/reverse-engineering/oem-replacement-knives/',
        description: 'How a discontinued or overpriced OEM rotor knife is measured, reconstructed and replaced.',
      },
      {
        text: 'Plastics Recycling — Machine Knives for the Sector',
        href: '/industries/plastics-recycling/',
        description: 'The wider plastics recycling scope: rotor, stator, V-cut and claw geometries.',
      },
    ],
    interest: 'Glass-Filled Nylon Granulator Rotor & Bed Knives',
  },
];

// __END__
