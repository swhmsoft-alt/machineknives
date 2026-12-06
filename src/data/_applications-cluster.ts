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

/**
 * The hero image of a line or a solution page.
 *
 * Every line and every three-dimensional page owns its own image so that a
 * printing-and-packaging slitter page never renders a plastics granulator
 * rotor. The paths point at already-published assets under
 * /public/images/industries/ — no new image files are introduced by the
 * cluster.
 */
export interface ApplicationImage {
  /** Public path to the .webp asset. */
  src: string;
  /** Alt text, written as the image content rather than the page title. */
  alt: string;
}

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
  /** Hero image of this three-dimensional page. */
  image: ApplicationImage;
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
  /** Hero image of this production line. */
  image: ApplicationImage;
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
    { label: 'Engineering Turnaround', value: 'Quote in 1 business day · dispatch date confirmed in the quotation' },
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
    image: {
      src: '/images/industries/plastics-recycling/shear-principle-diagram.webp',
      alt: 'Granulator rotor and stator knives working as a matched cutting pair',
    },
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
  {
    slug: 'printing-and-packaging-converting',
    title: 'Printing & Packaging Converting',
    metaTitle: 'Printing & Packaging Slitting & Sheeting Knives | Circular Slitters',
    metaDescription:
      'Circular slitter and sheeting knives for printing and packaging lines. D2 / SKD11 to ASTM A681 at HRC 58–62, edge radius specified as a number, run-out ≤ 0.01 mm on Ø 250 mm blanks.',
    eyebrow: 'Production line 02 — Printing & Packaging',
    lead: 'A printing slitter separates the web, it does not remove material. The cut edge has to stay clean enough that the printed surface downstream is not damaged — and that is an edge-radius decision before it is a steel decision.',
    specs: [
      { label: 'Substrate Range', value: 'Paper 40–300 gsm · film 12–100 µm · alu-foil 6–40 µm' },
      { label: 'Line Speed Envelope', value: '80 m/min heavy board → 800 m/min thin film and foil' },
      { label: 'Run-out Control', value: '≤ 0.01 mm on Ø 250 mm blanks' },
    ],
    image: {
      src: '/images/industries/printing-packaging/slitter-line-overview.webp',
      alt: 'Circular slitter blades mounted on a printing and packaging slitter-rewinder line',
    },
    sections: [
      {
        title: 'Separation, not removal',
        description:
          'A circular slitter cuts the printed web to width by separating the laminate at the edge. No chip is produced, so the failure chain does not run through edge hardness the way it does on a knife that has to remove material. It runs through the edge radius, the run-out of the blade body and the way the cut edge lands on the wound roll. A slitter that is perfectly sharp but runs out 0.05 mm will still crush the printed surface as the web turns around it.',
      },
      {
        title: 'The edge radius is a number, not an adjective',
        description:
          'Edge preparation on this line is specified as a numeric radius matched to the substrate stack: sharp below 5 µm for film and printed surfaces, a light hone of 5–15 µm for paper edges, and a micro-hone for abrasive or recycled-content stocks. The same word — "sharp" — covers a very fine radius on a BOPP film and a far coarser one on a recycled board, and the difference between them is whether the ink lifts at the cut edge. When the radius is specified as a number it can be inspected on the optical comparator before dispatch.',
      },
    ],
    solutionSlugs: ['film-and-foil-slitter-knives'],
    faqs: [
      {
        title: 'Do your slitter blades drop into our existing machine without modification?',
        description:
          'Yes. The blades are supplied to the OEM blank size and slot pattern of the target line — the standard stocked blank is Ø 250 mm OD with a 32 / 40 / 50 mm bore on an H6 fit, and the knife seat, slot and run-out are held to the OEM specification. The machine is not re-machined and the shaft is not re-ground.',
      },
      {
        title: 'Can you reverse-engineer our current slitter instead of quoting from a drawing?',
        description:
          'Yes. Send one worn slitter. The outside diameter, bore, thickness, run-out and edge radius are measured on a coordinate measuring machine and an optical projector, the composition is read by spectrometry and the as-received hardness by Rockwell testing, and the result is an interchangeable replacement with a documented drawing.',
      },
      {
        title: 'Should we go sharper, or is the honed edge the safer choice?',
        description:
          'It depends on what is downstream of the cut. Sharp below 5 µm is correct for film and printed surfaces where a lifted edge ruins the print. A light hone of 5–15 µm is the correct default for paper edges. If the substrate is abrasive or recycled-content, ask for the micro-hone option. We would rather state the radius than sell you a generic sharp edge.',
      },
    ],
    interest: 'Printing & Packaging Converting',
  },
  {
    slug: 'paper-and-tissue-converting',
    title: 'Paper & Tissue Converting',
    metaTitle: 'Paper & Tissue Bed Knives & Top Blades | Shear Angles, Flatness, Service Life',
    metaDescription:
      'Bed knives and top blades for paper and tissue converting at 600–2,400 m/min. D2 / SKD11 bed at HRC 58–62, M2 HSS top at HRC 60–64, 15 µm micro-hone, 18° clearance, matched sets to ≤ 0.005 mm.',
    eyebrow: 'Production line 03 — Paper & Tissue',
    lead: 'A controlled shear, not a slice. The bed knife and the top blade meet at an angle with a clearance, and the ply stack passes between them. When the geometry drifts, it shows up as dust within minutes — not within shifts.',
    specs: [
      { label: 'Line Speed Envelope', value: '600–2,400 m/min, production-validated' },
      { label: 'Shear Angle / Clearance', value: '20°–24° shear · 0.5°–1.5° clearance' },
      { label: 'Documented Service Life', value: '11 → 34 days at 1,200 m/min on 4-ply' },
    ],
    image: {
      src: '/images/industries/paper-tissue/tissue-line-overview.webp',
      alt: 'Bed knife and top blade pair working on a tissue converting line',
    },
    sections: [
      {
        title: 'Shear, with an angle and a clearance',
        description:
          'Tissue cutting is a controlled shear between a stationary bed knife and a rotating top blade. The two blades meet at a defined angle with a defined clearance, and the ply stack passes between them. The two most common failure modes on this line — dust generation and ply separation — share one root cause: the bed-knife shear angle has drifted outside the 20°–24° window, or the top-blade clearance has drifted outside 0.5°–1.5°. At 1,800 m/min the cut happens thirty times per second across the bed-knife length, so drift does not announce itself gradually.',
      },
      {
        title: 'The geometry, not the grade',
        description:
          'On a high-speed tissue line the edge geometry is the dominant variable, and the steel grade is not the problem. A documented case on a 1,200 m/min 4-ply tissue line extended bed-knife service life from 11 days to 34 days with a 15 µm micro-hone combined with an 18° clearance angle — with the D2 grade at HRC 60 unchanged and no price change. A sharp edge under 5 µm on that duty is susceptible to thermal-fatigue micro-cracking at an edge temperature of approximately 180 °C, and the failure mode is sub-millimetre edge chipping followed by accelerated burr formation.',
      },
    ],
    solutionSlugs: ['tissue-bed-knife-micro-hone'],
    faqs: [
      {
        title: 'What clearance angle should a tissue bed knife have?',
        description:
          'For high web speed on tissue, 18° is the documented working clearance angle in our case data, paired with a 15 µm micro-hone. The conventional 22° clearance on a sharp edge chatters and chips; 18° on a 15 µm hone runs clean.',
      },
      {
        title: 'Do you supply the bed knife and the top knife as a matched set?',
        description:
          'Yes. The controlling figure on a long bed knife is the parallelism between the top knife and the bed knife, not the flatness of either blade on its own. We supply measured matched sets with flatness and parallelism reported on the CMM sheet alongside the blades.',
      },
      {
        title: 'Can you reverse-engineer our current bed knife?',
        description:
          'Yes. Send one worn bed knife. The edge profile, bevel angle, clearance setting and length are recovered on a coordinate measuring machine and an optical projector, the composition is read by spectrometry and the as-received hardness by Rockwell testing, and the result is a matched replacement with a documented drawing.',
      },
    ],
    interest: 'Paper & Tissue Converting',
  },
  {
    slug: 'food-processing-and-hygienic',
    title: 'Food Processing & Hygienic',
    metaTitle: 'Food Processing Machine Knives | Stainless 1.4116 / 1.4034, Washdown-Rated',
    metaDescription:
      'Food-grade slicing, dicing and portioning blades. Martensitic stainless 1.4116 / 1.4034 at HRC 54–58, D2 at HRC 58–62 for indirect duty, washdown-rated finish ≤ Ra 0.4 µm, ISO 9001:2015 §8.5 traceability.',
    eyebrow: 'Production line 04 — Food Processing',
    lead: 'Corrosion sets the service life, not wear. A blade that runs for months in a dry converting line can pit and dull in a fortnight next to a citrus line that is hosed down every shift.',
    specs: [
      { label: 'Food-Contact Grades', value: '1.4116 / 1.4034 stainless HRC 54–58 · D2 HRC 58–62' },
      { label: 'Washdown Regime', value: '2–3 CIP cycles per shift, chlorinated sanitiser at 60–80 °C' },
      { label: 'Surface Finish', value: '≤ Ra 0.4 µm ground · ≤ Ra 0.2 µm optional polish' },
    ],
    image: {
      src: '/images/industries/food-processing/hygienic-line-overview.webp',
      alt: 'Stainless steel food slicing blades installed on a hygienic portioning line',
    },
    sections: [
      {
        title: 'The environment is the specification',
        description:
          'Food lines are washed down two to three times per shift with chlorinated sanitiser at 60–80 °C. A blade that survives this has to shed water, drain cleanly and tolerate thermal cycling. Blades that trap product residue in horizontal pockets fail CIP and fail audit. The two most common failure modes — edge passivation from residue build-up and corrosion pitting at the grind transition — share one root cause: the surface finish was specified for cutting performance rather than for washdown compatibility.',
      },
      {
        title: 'Corrosion resistance costs hardness',
        description:
          'The trade-off is not free. A martensitic stainless such as 420 or 440C holds an edge and resists corrosion, at a lower hardness than D2 — HRC 52±2 against HRC 58–62. A 420 blade that would run for months on a dry converting line can pit and dull in a fortnight next to a citrus line. Where the environment is harsher still, 17-4 PH is the option: lower corrosion resistance than the 400 series but far stronger, and it can be hardened to a higher level. Electropolishing after grinding removes the ferrous contamination that would otherwise start a rust spot at the tooth root.',
      },
    ],
    solutionSlugs: ['stainless-serrated-blades-wet-duty'],
    faqs: [
      {
        title: 'Do we need stainless steel for every food blade?',
        description:
          'No. Martensitic stainless 1.4116 (AISI 440B) and 1.4034 (AISI 420) are for direct food-contact applications. D2 at HRC 58–62 is used where the cut is indirect or upstream of the contact zone, and it will outlast a stainless blade on a dry duty by a wide margin.',
      },
      {
        title: 'How do you document food-grade compliance?',
        description:
          'The mill certificate, the heat-treatment chart and the dimensional report ship with every knife, material traceability is documented per ISO 9001:2015 §8.5, and each blade carries a laser-marked lot number for recall traceability. On the hygiene side the geometry is designed with no crevices at the grind transition and no threaded fasteners in the food zone.',
      },
      {
        title: 'Can we trial a blade before committing to a production order?',
        description:
          'Yes — a trial loan blade is available before a production order, which is the practical way to test a new edge geometry on a real product. Send the product, the line configuration and the current failure mode, and we will return a written quote with material grade, surface finish and edge geometry within one business day.',
      },
    ],
    interest: 'Food Processing & Hygienic',
  },
  {
    slug: 'metalworking-plate-shearing',
    title: 'Metalworking Plate Shearing',
    metaTitle: 'Plate Shearing Blades | Guillotine, Swing-Beam & Four-Edge Reversible',
    metaDescription:
      'Shear blades for guillotine, swing-beam and reversible four-edge plate shears. H13 / 6CrW2Si at HRC 55–57 for impact duty, D2 at HRC 58–62 for fine cut, clearance 5–10 % of plate thickness, plate to 12 mm mild.',
    eyebrow: 'Production line 05 — Metalworking',
    lead: 'Plate shearing is not a slicing action. The blade pair drives a fracture through the thickness, and the fracture path is governed by clearance and rake angle — so a chipped edge is often a clearance problem, not a steel problem.',
    specs: [
      { label: 'Plate Envelope', value: 'Mild to 12 mm · stainless to 8 mm · aluminium to 12 mm' },
      { label: 'Clearance', value: '5–10 % of plate thickness, per OEM' },
      { label: 'Bevel Angles', value: '1°–3° lower blade · 1°–2° upper blade' },
    ],
    image: {
      src: '/images/industries/metalworking/shear-blade-action.webp',
      alt: 'Shear blade pair taking a cut edge in steel plate on a guillotine',
    },
    sections: [
      {
        title: 'A fracture, not a cut',
        description:
          'The upper blade pushes the plate into the lower blade at an angle set by rake, and the gap between the two blades controls how the fracture travels through the remaining thickness. Too tight and the plate binds; too loose and the fracture deflects, leaving burr. The two most common failure modes on this line — chipping on the cutting edge and progressive burr growth — both trace back to the same root cause: clearance was specified for the wrong plate thickness, or the rake angle was outside the OEM window.',
      },
      {
        title: 'Impact, not abrasion',
        description:
          'A plate edge is not a clean load. It is full of mill scale, minor burrs and the shock of the material suddenly parting. A hard edge chips under that shock; a shock-resistant grade at a slightly lower hardness survives it. H13 at HRC 55–57 is deliberately a hardness band below what a lab-optimised hard blade would carry. Where the duty is light and the cut must be very fine, D2 comes back into the answer — and where the cut edge is inspected, a narrow 1.5° honed bevel at HRC 56–58 is what produces a face that passes visual inspection.',
      },
    ],
    solutionSlugs: ['plate-shear-blades-guillotine-swing-beam'],
    faqs: [
      {
        title: 'How much clearance should a shear blade have?',
        description:
          'Clearance per the OEM recommendation, typically 5–10 % of plate thickness. Tight clearance (5–10 %) for stainless to minimise burr; wider clearance (8–10 %) for mild steel to prevent binding. On a 6 mm plate that band is 0.30–0.60 mm, and it is set on the machine, not on the drawing.',
      },
      {
        title: 'How many times can a shear blade be reground?',
        description:
          'Four-edge indexable blades are supplied with up to 4 regrinds before the geometry falls below OEM clearance. Single-use lower blades are typically reground 2–3 times. Regrind service is available in-house with optical comparator verification, and the bevel angle is the figure that has to survive each cycle.',
      },
      {
        title: 'Is a chipped shear blade a material problem?',
        description:
          'Often not. A chipped edge on this duty is frequently a hold-down alignment or gap problem rather than a material problem — check the gap before changing grade. The bevel angle is the second most important figure after the gap: 2° for general plate, 3° where the shock is heavy.',
      },
    ],
    interest: 'Metalworking Plate Shearing',
  },
  {
    slug: 'converting-trim-and-score',
    title: 'Converting Trim & Score',
    metaTitle: 'Converting Trim & Score Blades | Pouch, Label Stock & Tape Lines',
    metaDescription:
      'Trim, score and perforating blades for pouch, label-stock and adhesive-tape converting. Score depth 0.05–0.50 mm controlled to ± 0.01 mm, score angle 30°–60°, run-out ≤ 0.01 mm on Ø 250 mm blanks, M2 / D2 / carbide.',
    eyebrow: 'Production line 06 — Converting',
    lead: 'Converting tooling is judged by the second hour of the shift, not the first minute. Geometry choice, score depth and registration are dictated by the substrate stack, the web tension and the line speed.',
    specs: [
      { label: 'Score Depth', value: '0.05–0.50 mm, controlled to ± 0.01 mm' },
      { label: 'Score Geometry', value: 'Angle 30°–60° · width 0.2–1.5 mm · 4–12 TPI perforation' },
      { label: 'Run-out (TIR)', value: '≤ 0.01 mm on Ø 250 mm blanks' },
    ],
    image: {
      src: '/images/industries/converting/trim-score-line-overview.webp',
      alt: 'Trim and score blades running on a pouch converting line',
    },
    sections: [
      {
        title: 'One pass, several layers',
        description:
          'Converting lines cut multi-layer substrates in a single pass. The blade pair has to separate paper from film from adhesive without lifting, tearing or leaving adhesive residue on the cut edge, and the score has to fold cleanly at a depth set by the substrate stack. Edge preparation controls this more than the steel grade does. The two most common failure modes — adhesive build-up on the edge and score-depth drift across the shift — both trace back to the same root cause: the score geometry was specified for the wrong substrate stack.',
      },
      {
        title: 'Repeatability across the indexes',
        description:
          'A multi-index knife has to carry identical geometry across all four indexes, repeatable to within ± 0.005 mm, so a blade swap does not require re-tensioning the web or re-calibrating the score depth. On a Ø 250 mm blank that means run-out held to ≤ 0.01 mm, thickness to ± 0.005 mm, an H6 or H7 bore fit and dynamic balance to G2.5 at the operating RPM. These are the tolerances that let a line run the second hour without an operator reaching into the machine.',
      },
    ],
    solutionSlugs: ['trim-and-score-blades-pouch-lines'],
    faqs: [
      {
        title: 'Do you supply trim and score blades as matched sets?',
        description:
          'Yes. Trim, score and perforating geometries are supplied as matched sets, edge profile verified on the optical comparator before dispatch. Where a top blade works against a bottom anvil, the anvil is ground to match the machine seat and supplied as a matched set with calibrated interference.',
      },
      {
        title: 'What score depth should we specify for a laminate?',
        description:
          'Score depth 0.05–0.50 mm controlled to ± 0.01 mm, with score angle 30°–60° and score width 0.2–1.5 mm. The depth is a function of the substrate stack, so send the laminate build-up and the fold direction rather than a number you copied from another line.',
      },
      {
        title: 'Which grade suits an adhesive or coated substrate?',
        description:
          'M2 HSS (1.3343) for high-volume trim and score, D2 (1.2379) for general-purpose cut-to-length, and tungsten carbide grades where steel wears too quickly on abrasive adhesive or coated substrates. Where adhesive builds up in the gullets of a serrated blade, a DLC coating is the answer rather than a harder steel.',
      },
    ],
    interest: 'Converting Trim & Score',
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
    image: {
      src: '/images/industries/plastics-recycling/granulator-rotor-knife.webp',
      alt: 'Rotor knife and matched bed knife for a plastics granulator',
    },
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
          'Standard sizes are produced on the same route as custom parts; anything else is machined to your drawing.',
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
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'The full head-to-head on the three grades, with the failure-mode selection matrix.',
      },
      {
        text: 'Drop-In Replacement Blades for Discontinued Parts',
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
  {
    slug: 'film-and-foil-slitter-knives',
    line: 'printing-and-packaging-converting',
    title: 'Custom D2 Circular Slitter Knives for BOPP, PET Film and Aluminium Foil',
    metaTitle: 'Circular Slitter Knives for Film & Foil | D2 HRC 58±2, Run-Out ≤ 0.01 mm',
    metaDescription:
      'Circular slitter knives for BOPP / PET film, aluminium foil and coated paper on slitter-rewinder, sheeter and cut-to-length lines. D2 to ASTM A681 at HRC 58±2, edge angle 15° / 20° / 25°, run-out ≤ 0.01 mm on Ø 250 mm blanks.',
    eyebrow: 'Film & Foil · Circular Slitters',
    lead: 'On a printed web the cut edge is the product. A slitter that is hard enough but not sharp enough leaves a lifted edge on the ink; one that is sharp enough but not true enough crushes the print as the web turns around it. Both failures are geometry, not grade.',
    specs: [
      { label: 'Material', value: 'D2 (1.2379) to ASTM A681 · SKD11 / DC53 · M2 HSS for hot runs' },
      { label: 'Hardness', value: 'HRC 58±2 on the standard slitter blank' },
      { label: 'Edge Angle', value: '15° / 20° / 25°, ± 0.5°' },
      { label: 'Run-out', value: '≤ 0.01 mm on Ø 250 mm blanks' },
    ],
    image: {
      src: '/images/industries/printing-packaging/slitter-line-overview.webp',
      alt: 'Circular slitter blades running on a printed film slitter-rewinder line',
    },
    answer: {
      headline:
        'D2 at HRC 58±2 with a 15°–25° edge angle is the default. The edge radius, not the steel, decides whether the ink lifts.',
      body: 'A printing slitter separates the web at the edge, so the edge has to carry a specified radius rather than an absolute sharpness. Sharp below 5 µm is correct for BOPP and PET film and for any printed surface that a lifted edge would ruin; a light hone of 5–15 µm is the correct default for paper edges, where an ultra-fine radius picks up fibre and fuzzes the edge instead. The steel is D2 (DIN 1.2379) to ASTM A681 and JIS SKD11, vacuum heat-treated to HRC 58±2, which is the band this geometry runs in. Where the line runs at the top of its validated speed envelope and the edge runs hot, M2 HSS holds its hardness at cutting temperature better than D2 and is the alternative. Where the substrate is abrasive or heavily recycled-content, sub-micron tungsten carbide tipping gives several times the edge life of the HSS. The dimension that actually controls the printed surface is run-out: held to ≤ 0.01 mm on a Ø 250 mm blank so the cut edge does not crush the substrate as the web turns around the blade.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for circular slitter knives on film and foil lines',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        ['Standard blank size', 'Ø 250 mm OD', 'The stocked blank size; any other OD is machined to your drawing.'],
        [
          'Bore / fit',
          '32 / 40 / 50 mm, H6 fit',
          'H6 on the bore keeps the blade concentric on the shaft without a re-machine of the holder.',
        ],
        [
          'Thickness',
          '1.5 / 2 / 3 mm, ± 0.005 mm',
          'Thickness tolerance is a run-out tolerance in disguise — a thick blade with a thick tolerance will not stay true.',
        ],
        [
          'Edge angle',
          '15° / 20° / 25°, ± 0.5°',
          'The angle sets the shear character of the separation; the tolerance keeps it repeatable across a set.',
        ],
        [
          'Flatness',
          '± 0.01 mm, full Ø',
          'A blade that is not flat produces a varying edge radius around the circumference and a variable cut quality.',
        ],
        [
          'Parallelism',
          '± 0.01 mm, full Ø',
          'Run-out of the two faces relative to each other — this is what actually prints on the substrate.',
        ],
        [
          'Concentricity',
          '± 0.02 mm vs ID',
          'The blade must run true to the bore; concentricity to the ID is what removes web wander at the slitter station.',
        ],
        [
          'Run-out (TIR)',
          '≤ 0.01 mm on Ø 250 mm blanks',
          'The tolerance that drives clean trim edges on multi-lane label lines and prevents web wander.',
        ],
        [
          'Surface finish',
          'Ra ≥ 0.4 µm ground on the body',
          'The cutting edge is specified separately; the body finish is a concentricity and handling surface, not a cutting surface.',
        ],
        [
          'Hardness',
          'HRC 58±2, per batch',
          'Three-point Rockwell C mapping per blade, logged against the same traveller as the dimensional report.',
        ],
        [
          'Coating (optional)',
          'TiN 2 µm per ISO 14574',
          'TiN, TiCN and CrN per ISO 14574, adhesion tested per VDI 3198 — for adhesive and coated substrates.',
        ],
        [
          'Edge preparation',
          'Sharp < 5 µm (film / printed) · light hone 5–15 µm (paper) · micro-hone (abrasive, recycled content)',
          'Specified as a numeric radius and verified on the optical comparator, not as "slightly honed".',
        ],
        [
          'Edge profile repeatability',
          'Micro-hone 5–15 µm per application, verified before dispatch',
          'The same radius has to be reproduced on every blade in the set, otherwise the set itself becomes the tolerance problem.',
        ],
        [
          'Machine families',
          'Kampf · Atlas · Tidland · Dienes slitter-rewinder lines',
          'Paper, film and foil lines across the standard OEM families — the seat and slot are held to OEM specification.',
        ],
        [
          'Line speed envelope',
          '80 m/min on heavy board → 800 m/min on thin film and foil',
          'Validated range; web tension and wrap angle are supplied with the inquiry so clearance corrections are flagged before steel is ordered.',
        ],
        [
          'Burr control target',
          '≤ 25 µm on the cut edge',
          'Optical comparator verification before dispatch; burr above 50 µm damages downstream rollers and unwinds unevenly.',
        ],
        [
          'Reverse engineering',
          'Drawing (DXF / STEP / PDF) or worn sample',
          'CMM measurement and an optical projector recover the as-received geometry; 5–10 working days added for the measurement and drawing-approval stage.',
        ],
      ],
    },
    materialMatch: {
      caption: 'Material and coating match for printed film, foil and coated paper',
      headers: ['Grade', 'Hardness', 'Coating', 'Where it wins', 'Where it does not'],
      rows: [
        [
          'D2 (1.2379)',
          'HRC 58±2',
          'TiN optional',
          'The standard grade for paper, film and foil slitting at ambient temperature; the default for printed webs.',
          'A very long high-speed film run where edge heat accumulation starts to blunt the edge before the regrind window closes.',
        ],
        [
          'SKD11 / DC53',
          'HRC 58–62',
          'TiN / TiCN / CrN',
          'First choice for thin gauges under 1 mm, where the refined carbide distribution reduces chipping risk at the edge.',
          'Any duty where edge sharpness matters more than chipping resistance — the finer carbide costs a little wear resistance.',
        ],
        [
          'M2 HSS (1.3343)',
          'HRC 60–64',
          'TiCN',
          'Where the edge runs hot on high-speed lines, or the feedstock is abrasive; holds hardness at cutting temperature.',
          'Clean ambient duty on printed film, where the material cost buys nothing that D2 does not already deliver.',
        ],
        [
          'Tungsten-carbide tipped',
          'HRA 90',
          'None',
          'The most abrasive feedstocks — typically 8–10× the edge life of D2 HSS on the same duty.',
          'Impact duty on contaminated feedstock, where the carbide tip can be knocked out of the body.',
        ],
        [
          'Edge preparation (all grades)',
          'Radius specified per application',
          '—',
          'Micro-hone 5–15 µm specified per application; the radius is written on the drawing and inspected, so it does not depend on the grinding operator.',
          '—',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Vacuum austenitisation at 1000–1050 °C with nitrogen / oil quench, double temper at 480 °C and 520 °C, hardness verified at Rockwell C before grinding.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Ink lifts at the cut edge of the printed web',
        rootCause:
          'The edge radius was specified as a generic "sharp" rather than as a number tuned to the substrate stack, so the radius is too coarse for the film and the printed surface is disturbed as the web turns around the blade.',
        solution:
          'Specify the edge preparation as a numeric radius matched to the substrate — sharp below 5 µm for film and printed surfaces, a light hone of 5–15 µm for paper edges — and verify the profile on the optical comparator before dispatch.',
        specs: 'Edge radius specified in µm · burr target ≤ 25 µm · verified on the optical comparator',
      },
      {
        failure: 'Burr above 50 µm and uneven unwind on the finished roll',
        rootCause:
          'Run-out and concentricity on the blade body drifted outside the OEM window, so the effective cut angle varies around the circumference and tears the edge instead of separating it. A burr above 50 µm then damages downstream rollers and unwinds unevenly.',
        solution:
          'Hold run-out to ≤ 0.01 mm on the Ø 250 mm blank, concentricity to ± 0.02 mm against the bore, and the bore to an H6 fit so the blade runs true on the shaft without re-machining the holder.',
        specs: 'Run-out ≤ 0.01 mm · concentricity ± 0.02 mm vs ID · bore H6 fit',
      },
    ],
    evidenceCase: {
      code: 'Case 02',
      pain: 'A printing and packaging line ran generic slitters with an unspecified edge radius: ink was lifting at the cut edge on printed film and the burr on the finished roll reached the point where downstream rollers were being marked.',
      solution:
        'Re-specified the blades against the substrate stack — D2 to ASTM A681 at HRC 58±2, edge preparation written as a numeric radius per application, and run-out held to ≤ 0.01 mm on the Ø 250 mm blank.',
      result:
        'Dust generation reduced by 30–50 % and the regrind interval extended by 30–50 % versus the generic tooling, with the cut-edge burr held below 25 µm.',
    },
    sections: [
      {
        title: 'Why the grade is rarely the problem',
        description:
          'On a printed web the edge has to separate the laminate without disturbing the printed surface, and that is a geometry requirement before it is a metallurgical one. The published record for this line is consistent on the point: correct edge preparation reduced dust generation by 30–50 % and extended the regrind interval by 30–50 % against generic tooling, with the steel grade held constant. D2 at HRC 58±2 is the working grade because it sits in the middle of the band this geometry runs in — hard enough to hold an edge through a shift, tough enough that a thin blank does not chip at the bore. Upgrading the steel without fixing the radius buys nothing, and fixing the radius without specifying the tolerance on the body only moves the failure to the roll.',
      },
      {
        title: 'What run-out actually does to a printed surface',
        description:
          'Run-out is the total indicator reading of the blade as it turns on the shaft. At ≤ 0.01 mm on a Ø 250 mm blank the effective cut angle varies by a negligible amount around the circumference and the cut edge lands the same way every revolution. Let it drift and the edge is heavier at one point of the revolution than at another, so it crushes the substrate rather than separating it at that point, and the result is a torn edge and a burr that grows as the roll is wound. This is the tolerance that prevents web wander at the slitter station and it is the one that has to be reported on the CMM sheet, not assumed from the grinding operation.',
      },
      {
        title: 'Why the edge radius is written on the drawing',
        description:
          'A radius specified as a number can be inspected, and a radius specified as an adjective cannot. Sharp below 5 µm for film and printed surfaces, a light hone of 5–15 µm for paper edges, a micro-hone for abrasive and recycled-content stocks — each of these is a verifiable geometric condition on the finished blade, checked on the optical comparator against the drawing. When the same specification is carried on every blade in the set, the set itself stops being a tolerance problem and becomes a repeatability guarantee.',
      },
    ],
    faqs: [
      {
        title: 'Our printed film keeps lifting ink at the cut edge. Is the steel wrong?',
        description:
          'Almost certainly not. The published record for this line is that correct edge preparation reduced dust generation by 30–50 % and extended the regrind interval by 30–50 % with the steel grade held constant. On a printed web the failure is the edge radius: sharp below 5 µm for film and printed surfaces, a light hone of 5–15 µm for paper. Send us the substrate stack and we will quote the radius against it.',
      },
      {
        title: 'Do you need a drawing, or can you work from our worn slitter?',
        description:
          'Either. A drawing in DXF, STEP or PDF goes straight to manufacture; a worn sample is measured on a coordinate measuring machine and an optical projector, read by spectrometry for composition and by Rockwell testing for as-received hardness, and returned as an interchangeable replacement with a documented drawing. Reverse-engineered parts add 5–10 working days for the measurement and drawing-approval stage.',
      },
      {
        title: 'Is tungsten carbide worth it on our film line?',
        description:
          'On clean printed film, usually not — carbide tipping typically delivers 8–10× the edge life of D2 HSS on abrasive feedstock, but the same material costs more and buys nothing on a clean substrate. It earns its place on abrasive or heavily recycled-content stock. If the burr target is 25 µm and the substrate is clean, D2 with the right radius is the correct answer, and we will say so in the quotation.',
      },
      {
        title: 'What lead time should we plan for?',
        description:
          'Lead time is confirmed in the engineering quotation and depends on geometry, material, heat treatment and coating. Reverse-engineered parts add a measurement and drawing-approval stage. Final dimensions, tolerances and hardness are confirmed in the same quotation.',
      },
    ],
    related: [
      {
        text: 'Circular Slitting Blade Ø250 mm OD',
        href: '/products/circular/slitter-blade/',
        description: 'The stocked Ø 250 mm slitter blank — bore, thickness, edge angle and the full tolerance table.',
      },
      {
        text: 'Printing & Packaging — Machine Knives for the Sector',
        href: '/industries/printing-packaging/',
        description: 'The wider sector scope: sheeting, rewinding, score blades and cut-to-length geometries.',
      },
      {
        text: 'Drop-In Replacement Blades for Discontinued Parts',
        href: '/custom/reverse-engineering/oem-replacement-knives/',
        description: 'How a discontinued or overpriced OEM slitter is measured, reconstructed and replaced.',
      },
    ],
    interest: 'Circular Slitter Knives for Film, Foil & Printed Web',
  },
  {
    slug: 'tissue-bed-knife-micro-hone',
    line: 'paper-and-tissue-converting',
    title: 'Custom D2 Bed Knives for High-Speed Tissue Converting at 1,200 m/min',
    metaTitle: 'Tissue Bed Knives | D2 HRC 60, 15 µm Micro-Hone, 18° Clearance Angle',
    metaDescription:
      'Bed knives and top blades for tissue converting lines at 600–2,400 m/min. D2 / SKD11 bed at HRC 58–62 with a 15 µm micro-hone and 18° clearance angle, matched sets to ≤ 0.005 mm parallelism.',
    eyebrow: 'Paper & Tissue · Bed & Top Blades',
    lead: 'On a 1,200 m/min tissue line the edge temperature reaches approximately 180 °C. A sharp edge chips there; a 15 µm micro-hone at 18° clearance runs clean — with no steel change and no price change.',
    specs: [
      { label: 'Material', value: 'D2 (1.2379) or SKD11 bed · M2 HSS (1.3343) top blade' },
      { label: 'Hardness', value: 'HRC 58–62 bed · HRC 60–64 top' },
      { label: 'Edge Geometry', value: '15 µm micro-hone · 18° clearance angle' },
      { label: 'Documented Service Life', value: '11 → 34 days at 1,200 m/min on 4-ply tissue' },
    ],
    image: {
      src: '/images/industries/paper-tissue/bed-knife-detail.webp',
      alt: 'Tissue bed knife and top blade pair showing the shear angle at the cutting face',
    },
    answer: {
      headline:
        'Keep the D2 grade at HRC 60 and change the edge geometry: a 15 µm micro-hone with an 18° clearance angle extended service life from 11 to 34 days on a 1,200 m/min 4-ply line.',
      body: 'The steel was never the variable on this duty. At 1,200 m/min on 4-ply tissue the edge temperature reaches approximately 180 °C, and a sharp edge with a micro-hone under 5 µm is susceptible to thermal-fatigue micro-cracking there. The failure mode is sub-millimetre edge chipping, after which burr accelerates. The published engineering record for a line running at this speed is a 15 µm micro-hone combined with an 18° clearance angle, with the D2 grade at HRC 60 unchanged, extending service life from 11 days to 34 days. The conventional 22° clearance on a sharp edge chatters and chips; 18° on a 15 µm hone runs clean. Below the hone threshold the risk is chipping; above it, the blade wears before the regrind window closes.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for tissue bed knives and top blades',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        [
          'Machine families',
          'Bedford · Tidland · Maxwell tissue lines',
          'The knife seat and slot dimensions are held to OEM specification — no re-machining of the carrier.',
        ],
        [
          'Bed-knife length',
          '1000 mm (range 100–1000 mm), ± 0.5 mm',
          'The long-blade format is where flatness becomes a measuring problem rather than a steel problem.',
        ],
        [
          'Bed-knife width / thickness',
          '60 / 80 / 100 mm × 8 / 10 / 12 mm, ± 0.05 mm',
          'Thickness tolerance is a deflection tolerance in disguise on a thin blade carrying a 4-ply stack.',
        ],
        [
          'Flatness',
          '≤ 0.005 mm over 1000 mm',
          'A blade flat at the ends and bowed in the middle cuts the web unevenly across its width.',
        ],
        [
          'Parallelism, top to bed',
          '≤ 0.005 mm, matched set',
          'This is the controlling figure on this duty — not the individual blade flatness.',
        ],
        [
          'Straightness',
          '≤ 0.10 mm per 1000 mm, full length',
          'Guarantees the cut registers across the width rather than drifting along the blade.',
        ],
        ['Edge angle', '18° / 25°, ± 0.5°', '18° clearance is the documented working angle at 1,200 m/min on tissue.'],
        [
          'Edge micro-hone',
          '15 µm for tissue duty',
          'Beneath 5 µm the edge is thermally fatigued at approximately 180 °C; a larger hone wastes edge life.',
        ],
        [
          'Line speed envelope',
          '600–2,400 m/min, production-validated',
          'Higher speeds require tighter angular control on the seat and stricter flatness on the top blade.',
        ],
        [
          'Substrate',
          '1-ply, 2-ply and 3-ply tissue at 13–30 gsm per ply, incl. TAD and pressed sheets',
          'Geometry is tuned to ply count and bonding pattern — this is not a one-geometry line.',
        ],
        [
          'Burr control target',
          '≤ 50 µm on the cut edge',
          'Above this threshold the fault is edge wear (replace) or geometry drift (regrind or scrap).',
        ],
        [
          'Service interval, uncoated D2',
          '8–14 weeks on 2-ply tissue',
          'Quoted against a reference substrate and shift count — your reference will differ.',
        ],
        [
          'Service interval, PVD-coated',
          '14–22 weeks on the same lines',
          'TiN or CrN on abrasive furnish; the coating is what extends the interval, not the grade.',
        ],
      ],
    },
    materialMatch: {
      caption: 'Material and coating match for tissue bed knives and top blades',
      headers: ['Grade', 'Hardness', 'Coating', 'Where it wins', 'Where it does not'],
      rows: [
        [
          'D2 (1.2379)',
          'HRC 60 (within the HRC 58–62 band)',
          'Uncoated standard',
          'The standard bed-knife grade for tissue duty; HRC 60 sits inside the as-tempered band.',
          'Above HRC 62 the edge chips on a thin blade; below HRC 60 the wear rate is unacceptable.',
        ],
        [
          'SKD11',
          'HRC 58–62',
          'TiN / CrN optional',
          'Tough or reinforced stock where chipping is the recurring complaint.',
          'Clean 2-ply tissue where the extra toughness buys nothing over D2.',
        ],
        [
          'DC53',
          'HRC 58–62',
          'None required',
          'Non-wound and abrasive web, where chipping at the edge is the complaint.',
          'A duty where peak edge sharpness in the finished pack matters more than chipping resistance.',
        ],
        [
          'M2 HSS (1.3343)',
          'HRC 60–64',
          'TiN / CrN',
          'Top blades where impact loading is high; holds hardness at cutting temperature.',
          'The bed knife itself — the impact duty on this line sits in the top blade.',
        ],
        [
          'Edge preparation (all grades)',
          '15 µm micro-hone specified',
          '—',
          'The documented working geometry at 1,200 m/min; written on the drawing and inspected, not left to the operator.',
          '—',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Austenitisation at 1000–1050 °C with air or oil quench, double temper, hardness verified at Rockwell C before grinding, and a vacuum or controlled-atmosphere furnace to prevent surface decarburisation.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Edge chipping on a sub-millimetre scale, followed by accelerating burr',
        rootCause:
          'A sharp edge with a micro-hone under 5 µm on a line running at 1,200 m/min. The edge temperature reaches approximately 180 °C there, and a sharp edge is susceptible to thermal-fatigue micro-cracking at that temperature.',
        solution:
          'Specify a 15 µm micro-hone combined with an 18° clearance angle, with both figures written on the drawing and verified before dispatch. The D2 grade at HRC 60 does not change.',
        specs: 'Micro-hone 15 µm · clearance 18° · burr target ≤ 50 µm',
      },
      {
        failure: 'Dust generation and ply separation on the line',
        rootCause:
          'The bed-knife shear angle drifted outside the 20°–24° window, or the top-blade clearance drifted outside 0.5°–1.5°. At 1,800 m/min the cut happens thirty times per second across the bed-knife length, so drift shows up as dust within minutes.',
        solution:
          'Re-grind the set to the OEM angle window and verify parallelism between the top knife and the bed knife on the CMM. Correct angles reduce dust generation by 30–50 % and extend the regrind interval by 30–50 % against generic tooling.',
        specs: 'Shear 20°–24° · clearance 0.5°–1.5° · parallelism ≤ 0.005 mm',
      },
      {
        failure: 'A new blade that starts cutting unevenly across the width',
        rootCause:
          'A new top blade fitted against a worn bed knife. On a long blade the wear transfers to the new edge, so an accurate blade ends up running eccentric and produces the burr it was bought to eliminate.',
        solution:
          'Replace the pair as a measured matched set — flatness and parallelism taken over the free length and reported on the CMM sheet with the blades.',
        specs: 'Flatness ≤ 0.005 mm over 1000 mm · parallelism ≤ 0.005 mm · matched set',
      },
    ],
    evidenceCase: {
      code: 'Case 03',
      pain: 'A 1,200 m/min 4-ply tissue line: the bed knife chipped and burr-accelerated in 11 days, and the failure was repeatedly attributed to the steel grade.',
      solution:
        'Edge geometry re-specified against the documented record — a 15 µm micro-hone with an 18° clearance angle, with the D2 grade at HRC 60 unchanged and no price change.',
      result: 'Service life extended from 11 days to 34 days, with burr held at or below the 50 µm target.',
    },
    sections: [
      {
        title: 'Why the geometry dominates on this line',
        description:
          'The edge geometry is the dominant variable on high-speed tissue converting lines, and the steel grade is not the problem. The published record is unambiguous: a 15 µm micro-hone combined with an 18° clearance angle extended service life from 11 days to 34 days at 1,200 m/min on 4-ply tissue, with no steel change and no price change. The mechanism is thermal. D2 has a low thermal conductivity of approximately 20–25 W/(m·K), which is a contributing factor in edge-heat accumulation at high web speeds and turns edge preparation into a design constraint rather than a finishing preference.',
      },
      {
        title: 'What the micro-hone actually does',
        description:
          'A 15 µm micro-hone breaks the continuous sharp line of a plain ground edge into a controlled radius. At approximately 180 °C the radius spreads the thermal load over a short length of edge instead of concentrating it on a single point, which is the difference between a sub-millimetre chip and a surviving edge. Below 5 µm the edge is susceptible to thermal-fatigue micro-cracking and the failure mode is chipping; above 15 µm the blade wears before the regrind window closes. The figure is written on the drawing and inspected, so it does not depend on the grinding operator remembering it.',
      },
      {
        title: 'Why the set is measured, not assumed',
        description:
          'On a long bed knife the controlling figure is the parallelism between the top knife and the bed knife, not the flatness of either blade on its own. A blade that is flat at the ends and bowed in the middle cuts a web unevenly across its width, and on a high-speed tissue line that shows up as a reject rate nobody can trace to the knife. Long blades are ground at constant temperature and verified after a rest period, and the CMM sheet travels with the blades. Replacing only one half of the pair is how an accurate blade ends up running eccentric.',
      },
    ],
    faqs: [
      {
        title: 'Does changing the steel grade fix edge-chipping on tissue lines?',
        description:
          'No. The 1,200 m/min case on 4-ply tissue showed that a 15 µm micro-hone plus an 18° clearance angle, with D2 at HRC 60 unchanged, extended service life from 11 to 34 days. The steel grade was not the variable, and a harder blade on a sharp edge makes the chipping worse rather than better.',
      },
      {
        title: 'What clearance angle should a tissue bed knife have?',
        description:
          'For high web speed on tissue, 18° is the documented working clearance angle in our case data, paired with a 15 µm micro-hone. The conventional 22° clearance on a sharp edge chatters and chips; 18° on a 15 µm hone runs clean. On lower-speed lines the OEM window of 20°–24° shear and 0.5°–1.5° clearance still applies.',
      },
      {
        title: 'What hardness should the bed knife and the top blade have?',
        description:
          'HRC 60 for the bed knife, which sits within the D2 typical as-tempered band of HRC 58–62 — above this range the edge chips on a thin blade, below it the wear accelerates. The top blade runs HRC 60–64, and M2 HSS is the choice where impact loading is high.',
      },
      {
        title: 'Do you supply the bed knife and the top knife as a matched set?',
        description:
          'Yes. The controlling figure on a long bed knife is the parallelism between the top knife and the bed knife, not the flatness of either blade on its own. We supply measured matched sets with flatness and parallelism reported on the CMM sheet alongside the blades, not just checked internally.',
      },
      {
        title: 'Can you reverse-engineer our current bed knife?',
        description:
          'Yes. Send one worn bed knife. The edge profile, bevel angle, clearance setting and length are recovered on a coordinate measuring machine and an optical projector, the composition is read by spectrometry and the as-received hardness by Rockwell testing, and the result is a matched replacement with a documented drawing.',
      },
    ],
    related: [
      {
        text: 'D2 Bed Knife for Tissue Converting — HRC 60, 18° Clearance',
        href: '/products/straight/bed-knife-tissue/',
        description: 'The stocked tissue bed knife: 15 µm micro-hone, 18° clearance, ISO 9001:2015 traceability.',
      },
      {
        text: 'Paper & Tissue — Machine Knives for the Sector',
        href: '/industries/paper-tissue/',
        description: 'The wider sector scope: grammage range, line speeds, service intervals and coating options.',
      },
      {
        text: 'How to Measure a Worn Blade and Recover Its Drawing',
        href: '/custom/reverse-engineering/worn-sample-measurement/',
        description: 'The instrument-level detail behind reconstructing a worn bed knife from a sample.',
      },
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'When the grade does need to change — the selection matrix behind the material decision.',
      },
    ],
    interest: 'Tissue Bed Knives & Top Blades for High-Speed Converting',
  },
  {
    slug: 'stainless-serrated-blades-wet-duty',
    line: 'food-processing-and-hygienic',
    title: 'Custom Martensitic Stainless Serrated Blades for Wet Food & Washdown Duty',
    metaTitle: 'Food-Grade Serrated Blades | 420 / 440C Stainless, Electropolished',
    metaDescription:
      'Corrosion-resistant serrated blades for food, pharmaceutical and washdown lines. 420 / 440C martensitic stainless at HRC 52±2, 6–24 TPI tooth pitch ± 0.05 mm, electropolished and passivated as standard.',
    eyebrow: 'Food & Pharma · Serrated Blades',
    lead: 'In a wet production area, corrosion sets the service life — not wear. A blade that runs for months in a dry converting line can pit and dull in a fortnight next to a citrus line that is hosed down every shift.',
    specs: [
      { label: 'Material', value: '420 / 440C martensitic stainless · 17-4 PH for abrasive wet duty' },
      { label: 'Hardness', value: 'HRC 52±2 (stainless) · 17-4 PH to a higher level' },
      { label: 'Tooth Pitch', value: '6 / 10 / 16 / 24 TPI, ± 0.05 mm' },
      { label: 'Surface Finish', value: 'Ra ≤ 0.4 µm flank, electropolished and passivated' },
    ],
    image: {
      src: '/images/industries/food-processing/cip-system-diagram.webp',
      alt: 'Electropolished stainless serrated blade and hygienic blade geometry diagram',
    },
    answer: {
      headline:
        'Specify a martensitic stainless — 420 or 440C at HRC 52±2 — electropolished after grinding, and accept the lower hardness as the price of surviving the washdown.',
      body: 'Corrosion resistance comes at the cost of hardness, and that trade-off is the whole decision on this duty. A 420 or 440C blade holds an edge and resists corrosion at a lower hardness than D2 — HRC 52±2 against HRC 58–62 — and it is not a drop-in substitute for D2 in a dry, abrasive duty. Where the environment is harsher still, 17-4 PH is the option: lower corrosion resistance than the 400 series but far stronger, and it can be hardened to a higher level. The second half of the answer is the finish. Electropolishing after grinding removes the ferrous contamination that would otherwise start a rust spot at the tooth root, and passivation is standard on every stainless blade we ship. Tooth pitch is held to ± 0.05 mm across 6 / 10 / 16 / 24 TPI, the root hone radius to 0.05–0.10 mm, and flatness to ≤ 0.005 mm over the full length, so a washdown blade is still a blade that cuts.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for food-grade serrated blades',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        [
          'Machine families',
          'Ulma · Ishida · Herma food and pharma lines',
          'The blade is matched to the machine seat so the station is not re-machined to fit the tool.',
        ],
        [
          'Blade length',
          '300 / 500 mm, ± 0.5 mm',
          'Serrated station blades are short; length is set by the station, not by the cut.',
        ],
        [
          'Blade thickness',
          '1.0 / 1.5 / 2.0 mm, ± 0.05 mm',
          'A thin blade in a wet environment needs the tolerance to keep the geometry after thermal cycling.',
        ],
        [
          'Tooth pitch',
          '6 / 10 / 16 / 24 TPI, ± 0.05 mm',
          'Pitch tolerance is what keeps the cut consistent between blades and between shifts.',
        ],
        [
          'Tooth form',
          'V / Hook / Scallop, per drawing',
          'Scallop has a rounded gullet of 0.8–1.5 mm, which is gentler on the material than a V of the same pitch.',
        ],
        [
          'Root hone radius',
          '0.05–0.10 mm, standard',
          'The gullet root is where a rust spot starts — this radius is what the passivation has to protect.',
        ],
        [
          'Flatness',
          '≤ 0.005 mm, full length',
          'A serrated blade that is not flat cuts at a varying tooth height and smears instead of tearing.',
        ],
        [
          'Flank finish',
          'Ra ≤ 0.4 µm, electropolished',
          'The product-contact face is the face that is inspected during an audit.',
        ],
        [
          'Hardness',
          'HRC 52±2, per batch',
          'Three-point Rockwell C mapping, logged against the same traveller as the dimensional report.',
        ],
        [
          'Edge geometry',
          'Honed 10–25 µm (clean slicing) · serrated (crusty) · micro-honed 30–50 µm (frozen)',
          'Bevel angle 15°–20° on slicing blades, 30°–35° on portioning tools.',
        ],
        [
          'Hygienic fasteners',
          'None in the food zone',
          'Where fixing is required, hex-drive or captive fasteners with FDA-grade lubricant.',
        ],
        [
          'Handles and backers',
          'Food-grade polymer or 304 / 316 stainless',
          'Matched to the line so the whole assembly survives the same CIP regime.',
        ],
      ],
    },
    materialMatch: {
      caption: 'Material and coating match for wet food and pharmaceutical duty',
      headers: ['Grade', 'Hardness', 'Finish', 'Where it wins', 'Where it does not'],
      rows: [
        [
          '420 martensitic stainless',
          'HRC 52±2',
          'Electropolished and passivated',
          'General food-grade wet environments; citrus, mild acid and dairy lines.',
          'A dry, abrasive duty — it is not a drop-in substitute for D2 there.',
        ],
        [
          '440C martensitic stainless',
          'HRC 52±2',
          'Electropolished and passivated',
          'Higher carbon, more edge retention in a wet environment, at the cost of slightly lower corrosion resistance.',
          'A citrus or chloride-heavy washdown, where the 420 is the safer choice.',
        ],
        [
          '17-4 PH',
          'Hardenable to a higher level',
          'Passivated',
          'Abrasive wet duty where strength matters more than maximum corrosion resistance.',
          'A mild-acid product-contact line where the 400 series is the better corrosion answer.',
        ],
        [
          'D2 (1.2379)',
          'HRC 58–62',
          'Not recommended for product contact',
          'Indirect or upstream-of-contact cutting, where the cut is not in the food zone at all.',
          'Any direct food contact in a wet environment — it will pit and dull in a fortnight.',
        ],
        [
          '304 / 316 stainless (handles, backers)',
          'Not hardened',
          'Passivated',
          'The surrounding assembly, so the whole tool matches the line washdown regime.',
          'Any cutting duty — these grades have no edge retention.',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Stainless grades receive a dedicated stainless grind and passivation cycle; the mill certificate, heat-treatment chart and dimensional report ship with every knife.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Rust spot at the tooth root after a fortnight on a citrus line',
        rootCause:
          'Ferrous contamination left by the grinding operation. It sits in the gullet root and starts a rust spot that then runs along the flank.',
        solution:
          'Electropolish the blade after grinding to remove the contamination, then passivate it. This is standard on every stainless blade we ship, not an upgrade.',
        specs: 'Electropolished and passivated standard · Ra ≤ 0.4 µm flank · root hone 0.05–0.10 mm',
      },
      {
        failure: 'Edge passivation from residue build-up in the washdown',
        rootCause:
          'The surface finish was specified for cutting performance rather than for washdown compatibility, and product residue is retained in the tooth gullets through the CIP cycle.',
        solution:
          'Specify the finish for the environment: surface roughness ≤ Ra 0.4 µm ground, ≤ Ra 0.2 µm optional polish, no crevices at the grind transition, and geometry designed to shed water — no horizontal pockets that trap residue.',
        specs: '≤ Ra 0.4 µm ground · ≤ Ra 0.2 µm optional polish · no crevices at the grind transition',
      },
      {
        failure: 'A blade that dulls early in a dry converting duty',
        rootCause:
          'A stainless blade was specified where a tool-steel blade belonged. Corrosion resistance came at the cost of hardness, and the wear allowance is consumed faster than the corrosion benefit.',
        solution:
          'Move the indirect or upstream-of-contact stations to D2 at HRC 58–62 and keep stainless where the product actually touches the blade. The two grades have different jobs.',
        specs: '420 / 440C HRC 52±2 in the wet zone · D2 HRC 58–62 upstream of contact',
      },
    ],
    evidenceCase: {
      code: 'Case 04',
      pain: 'A citrus line was hosed down every shift: the blade pitted and dulled within a fortnight, while the same blade type ran for months on a dry converting line. The complaint was filed against the steel, not the environment.',
      solution:
        'Re-specified as a martensitic stainless — 420 / 440C at HRC 52±2 — with electropolishing after grinding and passivation as standard, and the tooth pitch, root hone radius and flatness held to tolerance.',
      result:
        'The failure moved from corrosion to wear: the blade now fails on edge life in the wet zone, which is the failure mode a food line can plan and schedule around.',
    },
    sections: [
      {
        title: 'Why the environment is the specification',
        description:
          'Food lines are washed down 2–3 times per shift with chlorinated sanitiser at 60–80 °C. A blade that survives this has to shed water, drain cleanly and tolerate thermal cycling, and knives that trap product residue in horizontal pockets fail CIP and fail audit. The two most common failure modes — edge passivation from residue build-up and corrosion pitting at the grind transition — share one root cause: the surface finish was specified for cutting performance rather than for washdown compatibility. That is why the finish figure on this page is a number, not a word.',
      },
      {
        title: 'What electropolishing actually removes',
        description:
          'Grinding leaves ferrous contamination embedded in the surface, and in a wet zone that contamination is the seed of a rust spot. Electropolishing removes the free iron without removing the chromium that gives stainless its passivity, and passivation follows it as the standard route. This is why the root hone radius matters: the gullet root is where the contamination sits and where the rust spot starts. On a serrated blade the root is part of the tooth form, so the radius is specified at 0.05–0.10 mm and verified with the pitch.',
      },
      {
        title: 'Why corrosion resistance costs hardness',
        description:
          'The 400 series martensitic stainless grades can be hardened, but not to the level of D2. A 420 blade holds an edge well and resists corrosion, and it is not a drop-in substitute for D2 in a dry, abrasive duty. The honest specification is to place the two grades where they belong: stainless at the product-contact and wet-zone stations, D2 at HRC 58–62 upstream of the contact zone where the environment is dry and the wear is abrasive. 17-4 PH closes the gap where the wet duty is also abrasive, because it is stronger and can be hardened higher — at the cost of some corrosion resistance.',
      },
    ],
    faqs: [
      {
        title: 'Do we need stainless steel for every food blade?',
        description:
          'No. Martensitic stainless 1.4116 (AISI 440B) and 1.4034 (AISI 420) are for direct food-contact applications. D2 at HRC 58–62 is used where the cut is indirect or upstream of the contact zone, and it will outlast a stainless blade on a dry duty by a wide margin. Send us which stations touch the product and we will grade them separately.',
      },
      {
        title: 'How do you document food-grade compliance?',
        description:
          'The mill certificate, the heat-treatment chart and the dimensional report ship with every knife, material traceability is documented per ISO 9001:2015 §8.5, and each blade carries a laser-marked lot number for recall traceability. On the hygiene side the geometry is designed with no crevices at the grind transition and no threaded fasteners in the food zone.',
      },
      {
        title: 'Is 420 or 440C the better choice?',
        description:
          '420 for general food-grade wet environments and for citrus, mild acid and dairy lines. 440C for more edge retention in a wet environment, at the cost of slightly lower corrosion resistance — the right answer when the line is wet but not chloride-heavy. 17-4 PH is the abrasive wet duty, where strength matters more than maximum corrosion resistance.',
      },
      {
        title: 'Can we trial a blade before committing to a production order?',
        description:
          'Yes — a trial loan blade is available before a production order, which is the practical way to test a new edge geometry on a real product. Send the product, the line configuration and the current failure mode, and we will return a written quote with material grade, surface finish and edge geometry within one business day.',
      },
    ],
    related: [
      {
        text: 'Corrosion-Resistant Serrated Blade — 420 / 440C Stainless',
        href: '/products/serrated/serrated-blade-teeth-per-inch/',
        description:
          'The stocked wet-duty serrated blade: tooth pitch table, passivation standard and root hone radius.',
      },
      {
        text: 'Food Processing — Machine Knives for the Sector',
        href: '/industries/food-processing/',
        description:
          'The wider sector scope: CIP regime, hygienic design rules, traceability and edge geometry options.',
      },
      {
        text: 'Serrated and Perforated Teeth: Pitch, Depth and Profile Control',
        href: '/custom/blade-geometries/serrated-toothed-knives/',
        description: 'The tooth-profile work behind pitch, gullet radius and row alignment.',
      },
      {
        text: 'From One Prototype to a Production Batch: What Changes and What Doesn’t',
        href: '/custom/print-to-part/prototype-to-production/',
        description: 'How a trial blade becomes a production batch without changing the route.',
      },
    ],
    interest: 'Food-Grade Stainless Serrated Blades for Washdown Duty',
  },
  {
    slug: 'plate-shear-blades-guillotine-swing-beam',
    line: 'metalworking-plate-shearing',
    title: 'Custom H13 Shock-Resistant Shear Blades for Guillotine & Swing-Beam Plate Shears',
    metaTitle: 'Plate Shear Blades | H13 HRC 55–57, 2° Bevel, Plate to 12 mm',
    metaDescription:
      'Shear blades for guillotine, swing-beam and reversible four-edge plate shears. H13 / 6CrW2Si at HRC 55–57 for impact duty, D2 at HRC 56–58 for inspected edges, bevel ± 0.5°, flatness ≤ 0.02 mm.',
    eyebrow: 'Metalworking · Plate Shear Blades',
    lead: 'A plate edge is not a clean load — it is full of mill scale, minor burrs and the shock of the material suddenly parting. A hard edge chips under that shock; a shock-resistant grade at a slightly lower hardness survives it.',
    specs: [
      { label: 'Material', value: 'H13 (1.2344) / 6CrW2Si for impact · D2 (1.2379) for fine cut' },
      { label: 'Hardness', value: 'HRC 55–57 shock-resistant · HRC 56–58 fine finish' },
      { label: 'Plate Capacity', value: 'Mild steel to 12 mm · stainless to 8 mm' },
      { label: 'Bevel Angle', value: '2° general plate · 3° heavy shock · ± 0.5°' },
    ],
    image: {
      src: '/images/industries/metalworking/clearance-fracture-diagram.webp',
      alt: 'Shear blade pair driving a fracture through steel plate, clearance and rake angle diagram',
    },
    answer: {
      headline:
        'Specify H13 at HRC 55–57 with a 2° bevel for plate duty, and treat the machine gap — 5–10 % of plate thickness — as part of the blade specification.',
      body: 'Plate shearing is not a slicing action. The blade pair drives a fracture through the plate thickness, and the fracture path is governed by clearance and rake angle rather than by the sharpness of the edge. Too tight and the plate binds; too loose and the fracture deflects, leaving burr. On that duty the material that matters is the one that survives shock, and a plate edge is a bad load: mill scale, minor burrs and the shock of the material suddenly parting. H13 at HRC 55–57 is deliberately a hardness band below what a lab-optimised hard blade would carry — hard enough to hold a cut through plate, tough enough to take the impact. Where the duty is light and the cut must be very fine, D2 comes back in at HRC 56–58 with a narrow 1.5° honed bevel, because on a visible edge the finish of the face is the deliverable. Where the shock is heavy, the bevel goes to 3°. Bevel angle is the second most important figure after the gap, and a chipped edge on this duty is often a hold-down alignment problem rather than a material problem.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for guillotine and swing-beam shear blades',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        [
          'Machine families',
          'Thalgo · Faccin · Durma · Erichsen · Messer · Ferrari',
          'Guillotine, swing-beam and heavy guillotine positions; the blade is matched to the machine holder.',
        ],
        [
          'Blade length',
          '300 / 420 / 600 / 1000 mm, ± 0.5 mm',
          'Length is set by the shear position; the tolerance matters more as the blade grows.',
        ],
        [
          'Blade width',
          '60 / 80 / 120 / 200 mm, ± 0.5 mm',
          'Width governs the length of the cut edge produced per stroke.',
        ],
        [
          'Blade thickness',
          '16 / 20 / 25 / 30 / 40 mm, ± 0.05 mm',
          'Thickness is what carries the shock; a thin blade on heavy plate deflects.',
        ],
        [
          'Bevel angle',
          '1.5° / 2° / 3°, ± 0.5°',
          'The second most important figure after the gap: 2° for general plate, 3° where the shock is heavy.',
        ],
        [
          'Flatness',
          '≤ 0.02 mm, full length',
          'Flatness is what produces a square cut edge rather than a tapered one.',
        ],
        ['Straightness', '≤ 0.10 mm per 1000 mm, full length', 'Guarantees the cut stays square along the blade.'],
        [
          'Usable edges',
          '4 (reversible, matched pairs)',
          'One blade gives four grinding cycles, so the cost per grind falls by a factor of four.',
        ],
        [
          'Edge alignment on reversible blades',
          'Edges ground as matched pairs',
          'Edge 1 and edge 3 are geometrically identical, so the blade is indexed, not re-angled.',
        ],
        [
          'Holder match',
          'Mounting holes, backing edge and clearance angle are machine-specific',
          'The blade has to be matched to the holder; it is not a stock part that drops into any position.',
        ],
        [
          'Clearance (machine setting)',
          '5–10 % of plate thickness, per OEM',
          'Tight for stainless to minimise burr, wider for mild to prevent binding.',
        ],
        [
          'Regrind allowance',
          'Up to 4 regrinds on indexable blades; 2–3 on single-use lower blades',
          'The geometry has to survive each cycle — bevel angle first, flatness second.',
        ],
      ],
    },
    materialMatch: {
      caption: 'Material and coating match for plate shearing duty',
      headers: ['Grade', 'Hardness', 'Coating', 'Where it wins', 'Where it does not'],
      rows: [
        [
          'H13 (1.2344)',
          'HRC 55–57',
          'Uncoated; TiN on request',
          'The standard shock-resistant choice for plate shearing, and for runs where the shear runs hot.',
          'Light duty where the cut must be very fine — the lower hardness shows on the edge quality.',
        ],
        [
          '6CrW2Si',
          'Shock-resistant, lower hardness ceiling',
          'Uncoated',
          'The heaviest impact duty, including swing-beam shears cutting thicker plate.',
          'Fine visible-edge work — it is a shock grade, not a finish grade.',
        ],
        [
          'D2 (1.2379)',
          'HRC 56–58 (fine finish) · HRC 55–60 (general)',
          'DLC on request for stainless',
          'Fine shearing where edge quality leads, and general stainless and high-silicon cutting.',
          'The heaviest impact duty — the brittle matrix spalls under shock.',
        ],
        [
          'Coating',
          '—',
          'TiN',
          'Continuous production runs where the blade stays in the machine.',
          'A duty where the blade is removed and reground regularly — the coating is not worth the regrind cost.',
        ],
        [
          'Edge preparation (all grades)',
          'Bevel 1.5° / 2° / 3°',
          '—',
          'A narrow 1.5° honed bevel on a visible edge; 2° for general plate; 3° where the shock is heavy.',
          '—',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Vacuum quench plus −196 °C cryogenic treatment; hardness verified at Rockwell C per batch against the same traveller as the CMM report.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Chipping along the cutting edge after a short run',
        rootCause:
          'The edge is taking the shock of the material parting rather than a clean load. A plate edge carries mill scale, minor burrs and an impact that a hard edge does not survive.',
        solution:
          'Move to a shock-resistant grade — H13 at HRC 55–57 — and check the bevel angle: 2° for general plate, 3° where the shock is heavy. Do not raise the hardness; that is what produced the chip.',
        specs: 'H13 HRC 55–57 · bevel 2° / 3° · flatness ≤ 0.02 mm',
      },
      {
        failure: 'Progressive burr growth and a cut edge that is not square',
        rootCause:
          'Clearance was specified for the wrong plate thickness, or the rake angle was outside the OEM window. Too tight and the plate binds; too loose and the fracture deflects, leaving burr.',
        solution:
          'Re-set the machine gap to 5–10 % of plate thickness per the OEM table — tight for stainless to minimise burr, wider for mild to prevent binding — and verify the bevel angle on the blade before the next run.',
        specs: 'Clearance 5–10 % of plate thickness · bevel ± 0.5° · flatness ≤ 0.02 mm',
      },
      {
        failure: 'A cut face that fails visual inspection',
        rootCause:
          'An un-honed narrow bevel leaves a burr band that reads as a defect. On visible-edge work the finish of the face is the deliverable, not the throughput.',
        solution:
          'Specify a narrow 1.5° honed bevel in D2 at HRC 56–58 with a honed face at Ra ≤ 0.2 µm, and set the machine gap accordingly — a narrow bevel raises the cutting force per unit area.',
        specs: 'Bevel 1.5° ± 0.5° · face Ra ≤ 0.2 µm · HRC 56–58',
      },
    ],
    evidenceCase: {
      code: 'Case 05',
      pain: 'A swing-beam shear cutting mild and stainless plate: the OEM blades chipped along the edge within weeks, and each replacement was ordered at a higher hardness than the last.',
      solution:
        'Re-specified to the shock-resistant grade — H13 at HRC 55–57 with a 2° bevel — and the machine gap re-set to 5–10 % of plate thickness per the OEM table.',
      result:
        'The chipped-edge failure closed and the regrind cycle became predictable: up to 4 regrinds on indexable blades, with the bevel angle verified at ± 0.5° on each cycle.',
    },
    sections: [
      {
        title: 'Why the grade is deliberately softer',
        description:
          'H13 at HRC 55–57 is a working band chosen for this duty, not a compromise. A plate edge is not a clean load — it carries mill scale, minor burrs and the shock of the material suddenly parting. A hard edge chips under that shock; a shock-resistant grade at a slightly lower hardness survives it. This is why the answer to a chipping complaint on a shear blade is not a harder steel but a tougher one at a slightly lower hardness, with the bevel angle checked at the same time.',
      },
      {
        title: 'Why clearance belongs in the blade specification',
        description:
          'The gap between the two blades controls how the fracture travels through the remaining thickness. Too tight and the plate binds; too loose and the fracture deflects, leaving burr. That gap is a machine setting rather than a blade dimension, but it is set from a number — 5–10 % of plate thickness per the OEM table, tight for stainless to minimise burr and wider for mild to prevent binding. Sending the plate grade, thickness and machine model with the inquiry is what lets us quote the clearance against the plate you actually cut.',
      },
      {
        title: 'Why four edges, ground as matched pairs',
        description:
          'A four-edge reversible blade gives four grinding cycles, so the cost per grind falls by a factor of four and a chipped corner does not end the blade. The condition is that the edges are ground as matched pairs on a dedicated machine, so edge 1 and edge 3 are geometrically identical and the blade can be rotated without a change in cut quality. Reversible geometry only works if the blade is indexed, not re-angled — and it has to be matched to the holder, because the mounting hole positions, the backing edge and the clearance angle are all machine-specific.',
      },
    ],
    faqs: [
      {
        title: 'How much clearance should a shear blade have?',
        description:
          'Clearance per the OEM recommendation, typically 5–10 % of plate thickness. Tight clearance (5–10 %) for stainless to minimise burr; wider clearance (8–10 %) for mild steel to prevent binding. On a 6 mm plate that band is 0.30–0.60 mm. The gap is a machine setting, so it has to be set against the plate you cut rather than against the last job.',
      },
      {
        title: 'How many times can a shear blade be reground?',
        description:
          'Four-edge indexable blades are supplied with up to 4 regrinds before the geometry falls below OEM clearance. Single-use lower blades are typically reground 2–3 times. Regrind service is available in-house with optical comparator verification. The bevel angle is the figure that has to survive each cycle: 2° for general plate, 3° where the shock is heavy.',
      },
      {
        title: 'Is a chipped shear blade a material problem?',
        description:
          'Often not. A chipped edge on this duty is frequently a hold-down alignment or gap problem rather than a material problem — check the gap before changing grade. If the gap is correct and the bevel is right, then the grade is the variable and the shock-resistant H13 at HRC 55–57 is the right answer.',
      },
      {
        title: 'Can you supply a blade matched to our holder?',
        description:
          'Yes. The blade must be matched to the holder: the mounting hole positions, the backing edge and the clearance angle are all machine-specific. Send the worn blade or a drawing and we will measure the as-received geometry on a coordinate measuring machine and an optical projector, read the composition by spectrometry and the as-received hardness by Rockwell testing, and return an interchangeable replacement with a documented drawing.',
      },
    ],
    related: [
      {
        text: 'Shear Blade — Guillotine 300 × 60 mm',
        href: '/products/shear/shear-blade-guillotine-300x60/',
        description:
          'The stocked guillotine blade: plate capacity to 12 mm mild, bevel options and the common material grades.',
      },
      {
        text: 'Metalworking — Machine Knives for the Sector',
        href: '/industries/metalworking/',
        description: 'The wider sector scope: machine types, plate envelope, edge geometry and regrind policy.',
      },
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description:
          'When the grade does need to change, and what the recovered composition and hardness mean for the next order.',
      },
      {
        text: 'Drop-In Replacement Blades for Discontinued Parts',
        href: '/custom/reverse-engineering/oem-replacement-knives/',
        description: 'How a discontinued or overpriced OEM shear blade is measured, reconstructed and replaced.',
      },
    ],
    interest: 'Plate Shear Blades for Guillotine & Swing-Beam Machines',
  },
  {
    slug: 'trim-and-score-blades-pouch-lines',
    line: 'converting-trim-and-score',
    title: 'Custom Trim, Score & Perforating Blades for Stand-Up Pouch Converting Lines',
    metaTitle: 'Converting Trim & Score Blades | Score Depth ± 0.01 mm, TIR ≤ 0.01 mm',
    metaDescription:
      'Trim, score and perforating blades for SUP, flat-bottom pouch, label-stock and tape converting. M2 HSS / D2 / carbide, score depth 0.05–0.50 mm to ± 0.01 mm, run-out ≤ 0.01 mm, matched sets.',
    eyebrow: 'Converting · Trim, Score & Perforation',
    lead: 'Converting tooling is judged by the second hour of the shift, not the first minute. A multi-index knife has to carry identical geometry across all four indexes so a blade swap does not require re-calibrating the score depth.',
    specs: [
      { label: 'Materials', value: 'M2 HSS (1.3343) · D2 (1.2379) · tungsten carbide' },
      { label: 'Score Depth', value: '0.05–0.50 mm controlled to ± 0.01 mm' },
      { label: 'Tolerances', value: 'OD ± 0.005 mm · ID H6/H7 · thickness ± 0.005 mm' },
      { label: 'Run-out (TIR)', value: '≤ 0.01 mm on Ø 250 mm blanks' },
    ],
    image: {
      src: '/images/industries/converting/score-geometry-diagram.webp',
      alt: 'Trim and score blade geometry showing score angle, depth and run-out on a converting line',
    },
    answer: {
      headline:
        'Fix the geometry, not the steel: score depth 0.05–0.50 mm to ± 0.01 mm, run-out ≤ 0.01 mm on Ø 250 mm blanks, and edge profile repeatable to ± 0.005 mm across all four indexes.',
      body: 'Converting lines cut multi-layer substrates in a single pass. The blade pair has to separate paper from film from adhesive without lifting, tearing or leaving adhesive residue on the cut edge, and the score has to fold cleanly at a depth set by the substrate stack. Edge preparation controls this more than steel grade does. The two most common failure modes — adhesive build-up on the edge and score-depth drift across the shift — both trace back to the same root cause: the score geometry was specified for the wrong substrate stack. M2 HSS is the grade for high-volume trim and score, D2 for general-purpose cut-to-length, and tungsten carbide where steel wears too quickly on abrasive adhesive or coated substrates. The tolerances are what make the second hour of the shift work: OD ± 0.005 mm, an H6 or H7 bore fit, thickness ± 0.005 mm, surface roughness ≤ Ra 0.2 µm on the cutting edge and ≤ Ra 0.4 µm on the body, dynamic balance to G2.5 at the operating RPM, and an edge profile repeatable to within ± 0.005 mm across all four indexes.',
    },
    machineFit: {
      caption: 'Machine fit and dimensional control for trim, score and perforating blades',
      headers: ['Parameter', 'Specification', 'Why it matters on this cut'],
      rows: [
        [
          'Machine families',
          'Windmöller · BCE · Dornier · Klockner-Bartelt pouch and label lines',
          'The blade is matched to the machine seat and slot pattern; the machine is not re-machined.',
        ],
        [
          'Standard blank size',
          'Ø 250 mm OD, ± 0.005 mm',
          'The stocked blank size; any other OD is machined to your drawing.',
        ],
        [
          'Bore / fit',
          'H6 or H7',
          'An H6 or H7 bore keeps the blade concentric on the shaft without a re-machine of the holder.',
        ],
        [
          'Thickness',
          '± 0.005 mm',
          'Thickness tolerance is a run-out tolerance in disguise — a thick blade with a thick tolerance will not stay true.',
        ],
        [
          'Run-out (TIR)',
          '≤ 0.01 mm on Ø 250 mm blanks',
          'This drives clean trim edges on multi-lane label lines and prevents web wander at the score station.',
        ],
        [
          'Edge profile repeatability',
          '± 0.005 mm across all indexes',
          'So a blade swap does not require re-tensioning the web or re-calibrating the score depth.',
        ],
        [
          'Usable edges',
          'Up to 4 per blade (multi-index)',
          'Up to 4 regrinds before the geometry falls below OEM clearance.',
        ],
        [
          'Score depth',
          '0.05–0.50 mm, controlled to ± 0.01 mm',
          'The score has to fold cleanly at the depth the substrate stack allows — a deeper score tears, a shallow one cracks.',
        ],
        [
          'Score angle / width',
          '30°–60° · 0.2–1.5 mm',
          'Angle and width together determine whether the fold is clean or whether the film cracks at the crease.',
        ],
        [
          'Perforation rule',
          '4–12 TPI, manufactured to the OEM pattern',
          'The rule teeth pattern is matched to the OEM perforation so the tear strip behaves as designed.',
        ],
        [
          'Surface finish',
          '≤ Ra 0.2 µm on the cutting edge · ≤ Ra 0.4 µm on the body',
          'The body finish is a concentricity and handling surface, not a cutting surface.',
        ],
        [
          'Dynamic balance',
          'G2.5 at operating RPM',
          'For high-speed rotors, an out-of-balance blade is a bearing killer.',
        ],
        [
          'Top blade / bottom anvil pairing',
          'Matched set with calibrated interference',
          'A new top blade on a worn anvil cuts unevenly at the start and drifts out of the same.',
        ],
      ],
    },
    materialMatch: {
      caption: 'Material and coating match for trim, score and perforating duty',
      headers: ['Grade', 'Hardness', 'Coating', 'Where it wins', 'Where it does not'],
      rows: [
        [
          'M2 HSS (1.3343)',
          'HRC 58–62',
          'TiN / TiCN',
          'High-volume trim and score on film and foil; holds hardness at cutting temperature.',
          'Clean ambient duty on paper label stock, where the material cost buys nothing D2 does not deliver.',
        ],
        [
          'D2 (1.2379)',
          'HRC 58±2',
          'PTFE / DLC on request',
          'General-purpose cut-to-length, pouch-making and label stock slitting.',
          'A very long high-speed run where edge heat accumulation starts to blunt the edge before the regrind window closes.',
        ],
        [
          'SKD11',
          'HRC 58–62',
          'PTFE / DLC',
          'Tough stock and paper duties; where a harder, more wear-resistant grade is needed than M2 at ambient.',
          'A duty where edge sharpness matters more than chipping resistance.',
        ],
        [
          'Tungsten carbide',
          'HRA 90',
          'None',
          'Abrasive adhesive or coated substrates where steel wears too quickly.',
          'Impact duty on contaminated feedstock, where the carbide tip can be knocked out.',
        ],
        [
          'Edge geometry',
          'Single-bevel (paper, label) · double-bevel (film, laminate) · concave/convex (tape, foil)',
          '—',
          'Edge angle 18° / 22° / 25° / 30°, specified per substrate so the cut is repeatable rather than incidental.',
          '—',
        ],
        [
          'Heat treatment (all grades)',
          'Mapped across the section',
          '—',
          'Vacuum austenitisation at 1000–1050 °C with nitrogen / oil quench, double temper at 480 °C and 520 °C, hardness verified at Rockwell C before grinding.',
          '—',
        ],
      ],
    },
    failures: [
      {
        failure: 'Adhesive build-up on the cutting edge',
        rootCause:
          'The edge profile was specified for the wrong substrate stack, so the adhesive has nowhere to go but into the gullets and the flank. The edge then stops separating the layers and starts dragging them.',
        solution:
          'Specify the edge geometry for the stack: single-bevel for paper and label stock, double-bevel for film and laminate, concave or convex for adhesive tape and foil. Where build-up is unavoidable, a PTFE or DLC coating is the countermeasure rather than a harder steel.',
        specs: 'Edge angle 18° / 22° / 25° / 30° · PTFE / DLC on request',
      },
      {
        failure: 'Score depth drifts across the shift',
        rootCause:
          'The score geometry was specified for the wrong substrate stack, or the knife swap invalidated the setting because the blade did not carry identical geometry across its indexes.',
        solution:
          'Fix the score depth at 0.05–0.50 mm controlled to ± 0.01 mm with a 30°–60° angle and 0.2–1.5 mm width, and specify an edge profile repeatable to within ± 0.005 mm across all four indexes so a blade swap does not require re-calibrating the score depth.',
        specs: 'Score depth ± 0.01 mm · angle 30°–60° · index repeatability ± 0.005 mm',
      },
      {
        failure: 'Web wander and an uneven trim edge at the score station',
        rootCause:
          'Run-out on the blade body drifted outside the OEM window, so the effective cut angle varies around the circumference and the effective separation point moves with it.',
        solution:
          'Hold run-out to ≤ 0.01 mm on the Ø 250 mm blank, thickness to ± 0.005 mm, the bore to an H6 or H7 fit and the surface finish to ≤ Ra 0.2 µm on the cutting edge, with dynamic balance to G2.5 at the operating RPM.',
        specs: 'TIR ≤ 0.01 mm · bore H6/H7 · thickness ± 0.005 mm · G2.5 balance',
      },
    ],
    evidenceCase: {
      code: 'Case 06',
      pain: 'A converting line ran with an unspecified score geometry: adhesive built up on the trim edge within the first hour of the shift, and the score depth had to be re-calibrated by hand after every blade change.',
      solution:
        'Score geometry re-specified against the substrate stack — depth 0.05–0.50 mm controlled to ± 0.01 mm, angle 30°–60°, width 0.2–1.5 mm — with the edge profile held repeatable to ± 0.005 mm across all four indexes.',
      result:
        'The blade swap no longer requires re-tensioning the web or re-calibrating the score depth, and the cut-edge burr was held below the 25 µm target.',
    },
    sections: [
      {
        title: 'Why the second hour of the shift is the test',
        description:
          'A converting line is not judged on the first minute of production. It is judged on the second hour, when the web tension has settled, the blade has taken a thermal load and the adhesive has had time to find the gullets. That is why the geometry figures — score depth, run-out, index repeatability — matter more than the grade on this line. Edge preparation controls the cut more than steel grade does, and a score depth that drifts by 0.01 mm is already outside the window the substrate stack allows.',
      },
      {
        title: 'Why the index repeatability is the commercial figure',
        description:
          'A multi-index knife is supposed to save a blade change from becoming an adjustment. That only works if the edge profile is repeatable to within ± 0.005 mm across all four indexes, so a blade swap does not require re-tensioning the web or re-calibrating the score depth. The underlying tolerances are run-out ≤ 0.01 mm on the Ø 250 mm blank, thickness ± 0.005 mm, an H6 or H7 bore fit and dynamic balance to G2.5 at the operating RPM. With four usable edges per blade, the economics follow from the repeatability rather than from the material.',
      },
      {
        title: 'Why the bottom anvil is not an accessory',
        description:
          'The bottom anvil is the half of the cut that most buyers forget to replace, and the reason many slitter problems look like a blade-quality problem when they are actually a seat-geometry problem. A new top blade on a worn anvil cuts unevenly at the start and then drifts out of the same. The anvil and the top knife should be replaced as a set, and the anvil is ground to match the machine seat — the seat angle, the relief and the thickness are recovered on the CMM before a drawing is issued, and the seat face is held to Ra ≤ 0.2 µm.',
      },
    ],
    faqs: [
      {
        title: 'Do you supply trim and score blades as matched sets?',
        description:
          'Yes. Trim, score and perforating geometries are supplied as matched sets, edge profile verified on the optical comparator before dispatch. Where a top blade works against a bottom anvil, the anvil is ground to match the machine seat and supplied as a matched set with calibrated interference.',
      },
      {
        title: 'What score depth should we specify for a laminate?',
        description:
          'Score depth 0.05–0.50 mm controlled to ± 0.01 mm, with score angle 30°–60° and score width 0.2–1.5 mm. The depth is a function of the substrate stack, so send the laminate build-up and the fold direction rather than a number you copied from another line. A deeper score tears the laminate; a shallow one cracks at the crease.',
      },
      {
        title: 'Which grade suits an adhesive or coated substrate?',
        description:
          'M2 HSS (1.3343) for high-volume trim and score, D2 (1.2379) for general-purpose cut-to-length, and tungsten carbide grades where steel wears too quickly on abrasive adhesive or coated substrates. Where adhesive builds up in the gullets of a serrated blade, a DLC coating is the answer rather than a harder steel.',
      },
      {
        title: 'Can we work from our worn blade instead of a drawing?',
        description:
          'Yes. A drawing in DXF, STEP or PDF goes straight to manufacture; a worn sample is measured on a coordinate measuring machine and an optical projector, read by spectrometry for composition and by Rockwell testing for as-received hardness, and returned as an interchangeable replacement with a documented drawing. Reverse-engineered parts add 5–10 working days for the measurement and drawing-approval stage.',
      },
    ],
    related: [
      {
        text: 'Straight Converting Blade — 300 × 80 mm',
        href: '/products/straight/straight-blade-converting-300x80/',
        description:
          'The stocked pouch and label converting blade: edge angle options, thickness range and the anvil pairing.',
      },
      {
        text: 'Converting — Machine Knives for the Sector',
        href: '/industries/converting/',
        description: 'The wider sector scope: line applications, score geometry, run-out control and regrind policy.',
      },
      {
        text: 'Zero-Burr Slitting: Flatness, Parallelism and Runout',
        href: '/custom/precision-coatings/mirror-finish-burr-free/',
        description: 'Why flatness and runout are functional dimensions and not cosmetic ones.',
      },
      {
        text: 'Serrated and Perforated Teeth: Pitch, Depth and Profile Control',
        href: '/custom/blade-geometries/serrated-toothed-knives/',
        description: 'The tooth-profile work behind perforation rule patterns and quad-cutter row alignment.',
      },
    ],
    interest: 'Trim, Score & Perforating Blades for Converting Lines',
  },
];

// __END__
