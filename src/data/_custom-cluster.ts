// src/data/_custom-cluster.ts
// ─────────────────────────────────────────────────────────────────────────────
// Commercial content silo for /custom/ — the "custom industrial blade"
// cluster. One source of truth for three page levels:
//
//   Hub        /custom/                            (CUSTOM_HUB)
//   Sub-topic  /custom/<subtopic>/                 (CUSTOM_SUBTOPICS)
//   Spec page  /custom/<subtopic>/<leaf>/          (CUSTOM_LEAVES)
//
// Why a data file instead of 17 hand-written .astro pages:
//   • every page inherits the same three layouts, so only content differs —
//     keeping it here leaves the view layer a transparent binding shell
//     (data → view separation);
//   • the sibling-link graph (which spec page points at which) is expressed
//     once, so the internal knowledge graph cannot drift out of sync;
//   • adding a spec page is one data entry, not one new file.
//
// Every engineering figure below is the same one already used on /custom/ and
// in the catalogue: HRC ranges, tolerance classes, coating names, process
// steps, certificate types. Nothing here is invented.
// ─────────────────────────────────────────────────────────────────────────────

/** A hard number shown in a hero strip or a stat card. */
export interface ClusterSpec {
  label: string;
  value: string;
}

/** A high-frequency procurement / engineering question. */
export interface ClusterFaq {
  title: string;
  description: string;
}

/**
 * A table cell that carries a link. The renderer draws it as a clickable
 * label instead of plain text, so a table column can act as the call to
 * action without repeating the URL as visible copy.
 */
export interface ClusterTableLink {
  /** Visible label. */
  text: string;
  /** Target path. */
  href: string;
}

/** A dense engineering table (headers + rows). */
export interface ClusterTable {
  /** Visible table title, also used as the screen-reader caption. */
  caption: string;
  headers: ReadonlyArray<string>;
  rows: ReadonlyArray<ReadonlyArray<string | ClusterTableLink>>;
  /**
   * Optional note rendered under the table. Used to qualify the figures in it —
   * the tolerance and surface-finish values are typical engineering references,
   * not a commitment; the binding figures are those on the approved drawing.
   */
  note?: string;
}

/** A short prose block — used for mechanism explanations. */
export interface ClusterSection {
  title: string;
  description: string;
}

/** A cross-link inside the silo (sibling spec page or sub-topic). */
export interface ClusterLink {
  text: string;
  href: string;
  description: string;
}

/** Second-level long-tail engineering page. */
export interface CustomLeaf {
  /** URL segment under /custom/<subtopic>/. */
  slug: string;
  /** Owning sub-topic slug. */
  subtopic: string;
  /** H1. */
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** Eyebrow above the H1. */
  eyebrow: string;
  /** One-sentence answer shown in the first screen. */
  lead: string;
  /** Quantified data cards in the hero. */
  specs: ReadonlyArray<ClusterSpec>;
  /** Direct Answer Box — the conclusion, stated before anything else. */
  answer: { headline: string; body: string };
  /** Comparison / selection tables. */
  tables: ReadonlyArray<ClusterTable>;
  /** Mechanism sections. */
  sections: ReadonlyArray<ClusterSection>;
  faqs: ReadonlyArray<ClusterFaq>;
  /** Sibling pages (knowledge-graph in-links). */
  related: ReadonlyArray<ClusterLink>;
  /**
   * Context tag for the enquiry. Since 2026-12-06 the leaf pages no longer
   * render their own RFQ form — they carry a single CTA to /contact/?intent=custom
   * — so this field is no longer injected into a form on this page. It is
   * retained because it still describes the subject of the page.
   */
  interest: string;
}

/** First-level sub-topic ("battle room" for one custom dimension). */
export interface CustomSubtopic {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  lead: string;
  specs: ReadonlyArray<ClusterSpec>;
  sections: ReadonlyArray<ClusterSection>;
  /** Slugs (from CUSTOM_LEAVES) of the second-level pages under this topic. */
  leafSlugs: ReadonlyArray<string>;
  faqs: ReadonlyArray<ClusterFaq>;
  /** Context tag — see the note on CustomLeaf.interest. */
  interest: string;
}

// ─── Hub ─────────────────────────────────────────────────────────────────────

export const CUSTOM_HUB = {
  title: 'How to Specify a Custom Machine Knife: A Practical Guide for Buyers and Engineers',
  metaTitle: 'Custom Blade Guide | How to Specify, Source and Verify Custom Blades',
  metaDescription:
    'How to specify a custom machine knife: what information to send, which dimensions are functional, how materials and heat treatment are chosen, and what a supplier should return with the quotation.',
  eyebrow: 'Customization Guide',
  specs: [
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
  ],
} as const;

// ─── Sub-topics ──────────────────────────────────────────────────────────────

export const CUSTOM_SUBTOPICS: ReadonlyArray<CustomSubtopic> = [
  {
    slug: 'reverse-engineering',
    title: 'Reverse Engineering a Worn Blade: How to Rebuild It from a Sample',
    metaTitle: 'Reverse Engineering Blades Guide | Reconstruct from a Worn Sample',
    metaDescription:
      'What a worn sample can and cannot tell you about an industrial blade: CMM and optical measurement of the edge profile, spectrometry of the original composition, hardness reading, and how a signed 2D drawing is reconstructed from it.',
    eyebrow: 'Guide Chapter 01 — Reverse Engineering',
    lead: 'What a worn sample can and cannot tell you about a blade, how the profile is measured from it, and what has to be assumed when the original tolerance is gone.',
    specs: [
      { label: 'Scan Accuracy', value: '± 0.005 mm typical (CMM + optical projector)' },
      { label: 'Drawing Output', value: '48 hours from sample receipt' },
      { label: 'Material ID', value: 'XRF spectrometry + Rockwell HRC mapping' },
    ],
    sections: [
      {
        title: 'What the sample tells us',
        description:
          'A worn blade still carries the original manufacturing intent: the tooth pitch, the bevel angle, the honing geometry, the hole pattern and the mounting height. Measured on a coordinate measuring machine and an optical projector, those features are recovered to a few microns — enough to issue a production drawing.',
      },
      {
        title: 'What the sample cannot tell us',
        description:
          'It cannot tell us which steel was ordered, what the OEM heat treatment was, or what tolerance the original drawing carried. Those are recovered from composition analysis and hardness mapping, then set by us — and where a deliberate upgrade will outlast the original, we say so explicitly in the quotation.',
      },
    ],
    leafSlugs: ['worn-sample-measurement', 'oem-replacement-knives'],
    faqs: [
      {
        title: 'Can you reverse-engineer a blade that is already broken in two?',
        description:
          'Yes, in most cases. The fracture face still shows the thickness section and the edge geometry, and the surviving half carries the hole pattern. Send both pieces — we photograph and measure them as a set so the reconstructed profile is continuous across the break.',
      },
      {
        title: 'How many samples do you need?',
        description:
          'One worn sample is normally enough to reconstruct the geometry. A second sample in better condition (or the OEM spare still in your stores) speeds up the profile recovery, because the worn one is the harder reference.',
      },
      {
        title: 'Do you sign an NDA before opening the sample?',
        description:
          'Yes. A mutual NDA is signed at technical review, before the sample is logged into the metrology room. The same rule applies to reverse-engineered samples and to customer drawings.',
      },
    ],
    interest: 'Reverse-Engineering',
  },
  {
    slug: 'print-to-part',
    title: 'Print-to-Part: How to Prepare a Drawing for Manufacture',
    metaTitle: 'Print-to-Part Guide | Drawings, DFM and Prototyping',
    metaDescription:
      'How to prepare a drawing for manufacture: accepted STEP, IGES, DWG, DXF and PDF files, a DFM audit of tolerances and edge geometry, single-piece prototypes, and batch ramp-up with a CMM report and an EN 10204 3.1 mill certificate.',
    eyebrow: 'Guide Chapter 02 — Print to Part',
    lead: 'How to prepare a drawing so it can be quoted and manufactured: which tolerances are functional, what a supplier needs on the file, and how one piece becomes a production batch.',
    specs: [
      { label: 'Accepted Inputs', value: 'STEP / IGES / DWG / DXF / PDF' },
      { label: 'DFM Feedback', value: 'Within 1 business day, in writing' },
      { label: 'Batch Range', value: '1 piece to full production runs' },
    ],
    sections: [
      {
        title: 'What the DFM audit actually changes',
        description:
          'Over-tightened tolerances are the single most common reason a custom blade costs more than it needs to. We separate the dimensions that affect function — edge geometry, hole position, flatness, mounting height — from the ones that are cosmetic, and we flag internal radii where a stress concentration would start edge chipping before the blade ever touches the material.',
      },
      {
        title: 'From prototype to production',
        description:
          'The prototype and the production batch run on the same route: same drawing, same heat treatment programme, same inspection plan. The only difference is the batch size written on the EN 10204 3.1 certificate, so a prototype result is a valid production result.',
      },
    ],
    leafSlugs: ['dfm-tolerance-optimization', 'prototype-to-production'],
    faqs: [
      {
        title: 'Do you manufacture to my drawing exactly, or do you change it?',
        description:
          'Your drawing is the basis for the manufacturing definition. If a tolerance or an edge detail would fail in service, the DFM note states what would change and why — the revised dimension is only implemented after your engineer signs the approval drawing.',
      },
      {
        title: 'What do you need in the file for a DFM review?',
        description:
          'A 2D drawing with tolerances is ideal, but STEP or IGES geometry is enough to review edge angles and radii. We also need the substrate you cut, the line speed, and how often the current blade fails — that is what tells us whether the edge is the real problem.',
      },
      {
        title: 'Is a one-off prototype really quoted the same way as a batch?',
        description:
          'Yes. There is no minimum order quantity on custom parts. A single blade is quoted, produced and documented on the same route as a production batch.',
      },
    ],
    interest: 'Print-to-Part',
  },
  {
    slug: 'materials-metallurgy',
    title: 'Choosing Blade Steel and Heat Treatment: D2, DC53, M2 and Cryogenic',
    metaTitle: 'Blade Material Selection Guide | D2, DC53, M2, Cryogenic',
    metaDescription:
      'How to choose the steel and heat treatment for an industrial blade: D2, DC53, M2 and M4 high-speed steel, tungsten carbide, vacuum quench and -196 °C cryogenic treatment, and the hardness mapping records that back the choice.',
    eyebrow: 'Guide Chapter 03 — Materials & Metallurgy',
    lead: 'How to choose the steel grade and heat treatment for your material: what each grade resists, what each one sacrifices, and when changing the heat treatment beats changing the grade.',
    specs: [
      { label: 'Hardness Range', value: 'HRC 58–65, mapped across the section' },
      { label: 'Heat Treatment', value: 'Vacuum quench + -196 °C cryogenic treatment' },
      { label: 'Material Range', value: 'D2 / SKD11 / DC53 / M2 / M4 / H13 / carbide' },
    ],
    sections: [
      {
        title: 'Why hardness alone is a bad specification',
        description:
          'A high-chromium steel such as D2 reaches HRC 60 and holds it, but its carbide volume is high and its matrix is comparatively brittle. Under the shock load of a glass-filled or gusseted material, the edge spalls. The same part in DC53, with a finer carbide distribution and a tougher matrix, survives the same duty — the failure is a specification error, not a quality defect.',
      },
      {
        title: 'What cryogenic treatment actually does',
        description:
          'Quenching leaves retained austenite in the martensite matrix. Holding the part at -196 °C converts that retained austenite into martensite, raising wear resistance and dimensional stability and reducing the stress that starts edge chipping. It is performed after the quench and before the final grinding pass, so the size change is machined out rather than left in the finished blade.',
      },
    ],
    leafSlugs: ['d2-vs-dc53-vs-m2', 'tungsten-carbide-blades', 'cryogenic-heat-treatment'],
    faqs: [
      {
        title: 'Does cryogenic treatment change the blade dimensions?',
        description:
          'Yes, by a small but measurable amount, because the retained austenite converts. That is exactly why it is done before the final grinding pass — the dimensional change is removed by machining instead of being accepted in the finished part.',
      },
      {
        title: 'Can you upgrade a D2 blade to DC53 without changing the drawing?',
        description:
          'Usually yes. The change is made in the material specification and the heat treatment programme, with the geometry held to the same drawing. We still check edge thickness and mounting height for the tougher matrix, because a DC53 blade at the same hardness behaves differently at the corner.',
      },
      {
        title: 'How do you verify the hardness you quoted?',
        description:
          'Rockwell readings are taken across the blade section and logged against the same traveller as the dimensional report, so the hardness map and the CMM report describe the same individual blade.',
      },
    ],
    interest: 'Material Upgrade',
  },
  {
    slug: 'precision-coatings',
    title: 'Grinding, Tolerance and Coatings: Getting a Blade That Cuts Clean',
    metaTitle: 'Grinding & Coating Guide | Flatness, Runout, PTFE, DLC',
    metaDescription:
      'How grind control and functional coatings decide whether a blade cuts clean: Ra ≤ 0.1 µm mirror finish, flatness and runout as controlled dimensions, PTFE non-stick and DLC low-friction coatings with VDI 3198 adhesion verification.',
    eyebrow: 'Guide Chapter 04 — Grinding & Coatings',
    lead: 'How grind control and coatings decide whether a blade cuts clean: what flatness, parallelism and runout mean in service, and which coating answers which failure mode.',
    specs: [
      { label: 'Surface Finish', value: 'Ra ≤ 0.1 µm mirror finish on the blade face' },
      {
        label: 'Runout Control',
        value: '≤ 0.003 mm axial runout for slitting duty, as specified on the approved drawing',
      },
      { label: 'Coating Process', value: 'PVD (TiN / TiCN / TiAlN / CrN) and DLC, adhesion per VDI 3198' },
    ],
    sections: [
      {
        title: 'Flatness is a functional dimension',
        description:
          'A blade that is not flat generates a hunting movement at the cutting face, and hunting is what produces thread-like drag, chatter and a burr that grows with every pass. Flatness and parallelism are therefore locked as controlled dimensions, not as cosmetic ones, and every blade is checked on the CMM.',
      },
      {
        title: 'The coating is the last decision, not the first',
        description:
          'A coating solves a friction problem; it does not solve a toughness problem. Coating a brittle edge delays chipping instead of preventing it. We select the coating after the base material and the heat treatment, because that is the order in which the failure chain actually runs.',
      },
    ],
    leafSlugs: ['ptfe-non-stick-blades', 'mirror-finish-burr-free'],
    faqs: [
      {
        title: 'Is a mirror finish always the right answer?',
        description:
          'No. A mirror face reduces adhesion and drag, but on an abrasive duty it removes the surface that carries the wear allowance. Mirror finishing is specified for film, adhesive and battery-electrode slitting — not for glass-filled or mineral-filled recycling duty.',
      },
      {
        title: 'How thin is the coating, and does it change the dimension?',
        description:
          'PVD coatings are deposited at a few micrometres and DLC layers at 1–5 µm. We mask the mounting faces and holes so the coating never enters the fit, and the thickness is measured on a Calotest rig and recorded in the batch file.',
      },
      {
        title: 'What happens if the coating peels?',
        description:
          'Adhesion is verified per VDI 3198 before the batch is released. A coating that cannot pass that test is stripped and re-deposited, or the batch is held — it never ships with an adhesion result we cannot stand behind.',
      },
    ],
    interest: 'Coating & Precision Grind',
  },
  {
    slug: 'blade-geometries',
    title: 'Non-Standard Blade Geometry: Teeth, Perforation and Rotor Assemblies',
    metaTitle: 'Custom Geometry Guide | Teeth, Perforation, Assemblies',
    metaDescription:
      'How non-standard blade geometry is specified and made: custom serrated and perforated teeth, heat-seal knives, multi-position granulator rotors, and knife assemblies with matched bore, bush and spacer sets.',
    eyebrow: 'Guide Chapter 05 — Geometry & Structure',
    lead: 'How non-standard tooth geometry and rotor assemblies are specified: which dimensions have to hold across the whole blade, and how a set is matched before it is balanced.',
    specs: [
      { label: 'Tooth Control', value: 'Pitch, rake and tooth profile held to the drawing' },
      { label: 'Assembly', value: 'Matched bush, spacer and bolt sets per build' },
      { label: 'Balance', value: 'Rotor and knife sets dynamically balanced before dispatch' },
    ],
    sections: [
      {
        title: 'Geometry is where tolerance compounds',
        description:
          'On a straight blade, one tolerance is one tolerance. On a toothed profile, every tooth inherits the position error of the profile it was cut from, and the bore has to stay coaxial with that profile or the blade runs eccentric under load. That is why toothed and perforated work is measured as a complete profile rather than as individual teeth.',
      },
      {
        title: 'Assemblies are engineered as assemblies',
        description:
          'A multi-position granulator rotor is not a set of loose knives. The rotor body, the knife seats, the bushes, the spacers and the bolts form one dimensional chain, and the tightening torque is what actually clamps it. We build and match the set as one item so the parts that move together move together.',
      },
    ],
    leafSlugs: ['serrated-toothed-knives', 'heavy-duty-granulator-rotors'],
    faqs: [
      {
        title: 'Can you produce a tooth profile we have no drawing for?',
        description:
          'Yes, if you can describe the cut result. We can generate the profile from a sample, a scanned section, or a described pitch, depth and rake, and we will issue a 2D profile drawing for your approval before production.',
      },
      {
        title: 'Do you supply the bushes and spacers?',
        description:
          'Yes. The bush, spacer and bolt set is quoted with the knife so the fit is matched to the new blade instead of inheriting the wear of the old assembly.',
      },
      {
        title: 'How are rotors balanced?',
        description:
          'Every rotor and knife set is dynamically balanced before dispatch. On a high-speed rotor, an out-of-balance assembly is a safety event and a bearing-killer, and it is not something to be sorted out on the customer floor.',
      },
    ],
    interest: 'Custom Geometry',
  },
];

// ─── Second-level spec pages ─────────────────────────────────────────────────

export const CUSTOM_LEAVES: ReadonlyArray<CustomLeaf> = [
  {
    slug: 'worn-sample-measurement',
    subtopic: 'reverse-engineering',
    title: 'How to Measure a Worn Blade and Recover Its Drawing',
    metaTitle: 'Worn Blade Measurement Guide | Recovering the Original Profile',
    metaDescription:
      'How a worn or fractured industrial blade is measured: CMM and optical projector profiling of the edge, spectrometry of the composition, hardness mapping, and the basis on which the original tolerance is reconstructed to ± 0.005 mm.',
    eyebrow: 'Reverse Engineering — Guide Page',
    lead: 'How a worn blade is measured and turned back into a drawing: what each measurement proves, where wear has removed information, and how the reconstruction basis is recorded.',
    specs: [
      {
        label: 'Profile Accuracy',
        value: '± 0.005 mm typical on the recovered edge profile',
      },
      {
        label: 'Turnaround',
        value: 'Measurement and drawing within 48 hours of receiving the sample',
      },
      { label: 'Outputs', value: '2D approval drawing, 3D model, hardness map, MTC' },
    ],
    answer: {
      headline: 'Send one worn blade — we return a production drawing, not a guess.',
      body: 'The edge profile, bevel angle, tooth pitch and mounting pattern are recovered on a coordinate measuring machine and an optical projector. The composition is read by XRF spectrometry, the as-received heat treatment is read by Rockwell testing, and the result is a signed 2D approval drawing you can release to production. Where the original tolerance cannot be inferred from a worn part, we state the reconstruction basis in writing on the drawing.',
    },
    tables: [
      {
        caption: 'What is recovered from a worn sample, and with which instrument',
        note: 'The tolerances above are typical measurement capabilities. Where the original tolerance cannot be inferred from a worn part, the reconstruction basis is stated in writing on the drawing and confirmed by the customer before production.',
        headers: ['Recovered Feature', 'Instrument', 'Typical Tolerance'],
        rows: [
          ['Edge profile & bevel angle', 'Optical projector', '± 0.05°'],
          ['Thickness & section geometry', 'CMM', '± 0.005 mm'],
          ['Hole pattern & mounting height', 'CMM', '± 0.01 mm'],
          ['Chemical composition', 'XRF spectrometry', 'Alloy family ID'],
          ['As-received hardness', 'Rockwell tester (HRC)', '± 1 HRC'],
          ['Tooth pitch (toothed blades)', 'CMM profile scan', '± 0.02 mm'],
        ],
      },
    ],
    sections: [
      {
        title: 'How a worn edge is measured',
        description:
          'The blade is mounted on a fixture and scanned along the edge line; the scan resolves the remaining land, the bevel and the micro-hone. Where the edge has been destroyed by wear, the profile is reconstructed from the undamaged sections at both ends and the wear region is rebuilt geometrically — the reconstructed span is flagged on the drawing so it is never mistaken for measured data.',
      },
      {
        title: 'Why hardness mapping matters more than the composition',
        description:
          'Composition tells us which family of steel the original belonged to. Hardness tells us what heat treatment it actually received and, crucially, whether it was hardened at the edge or through the section. A blade that is hard at the edge and soft in the core behaves differently under shock, and that difference is what decides the correct re-specification.',
      },
    ],
    faqs: [
      {
        title: 'What if the blade is too worn to measure?',
        description:
          'If the edge is fully consumed, the geometry is recovered from the surviving body and the worn region is reconstructed from the mounting geometry and the machine model. We tell you in the quotation how much of the profile is measured and how much is reconstructed, so you can decide whether the reconstruction is good enough for your duty.',
      },
      {
        title: 'Will the reconstructed blade be identical to the original?',
        description:
          'It will be interchangeable — same mounting, same cutting position, same function. It may be better than the original, because we specify the material and heat treatment explicitly rather than inheriting whatever the OEM chose. The quotation flags every deliberate difference.',
      },
      {
        title: 'Can you measure a sample we cannot physically send?',
        description:
          'We can work from a set of high-resolution photographs and a dimensioned sketch, but the result carries more interpretation and less certainty. If the sample can travel, send it — physical measurement is what turns a guess into a drawing.',
      },
    ],
    related: [
      {
        text: 'Drop-In Replacement Blades for Discontinued Parts',
        href: '/custom/reverse-engineering/oem-replacement-knives/',
        description:
          'The same measurement chain applied to discontinued and overpriced OEM blades, including lead-time and pricing reality.',
      },
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'What the recovered composition and hardness mean for the material you should specify next time.',
      },
    ],
    interest: 'Reverse-Engineering — Worn Sample Measurement',
  },
  {
    slug: 'oem-replacement-knives',
    subtopic: 'reverse-engineering',
    title: 'Drop-In Replacement Blades for Discontinued Parts',
    metaTitle: 'Aftermarket & Drop-In Replacement Guide | Fit, Lead Time, Cost',
    metaDescription:
      'How a replacement is made for a discontinued, overpriced or long-lead machine blade: 1:1 drop-in geometry measured from the original part, delivered with a CMM report and an EN 10204 3.1 mill certificate.',
    eyebrow: 'Reverse Engineering — Guide Page',
    lead: 'When a replacement part has to fit a machine you cannot modify: what has to be measured from the original, and which dimensions decide whether it drops in without shimming.',
    specs: [
      { label: 'Fit', value: '1:1 interchangeability, mounting geometry matched' },
      { label: 'Lead Time', value: 'Quotation in 1 business day · dispatch date confirmed in the quotation' },
      { label: 'Documentation', value: 'CMM report + EN 10204 3.1 MTC per batch' },
    ],
    answer: {
      headline: 'A drop-in replacement is a geometry problem, not a copy problem.',
      body: 'The blade has to sit on the same hub, in the same bore, at the same cutting height, and cut at the same radius. We measure the original part — including the wear the machine has taken out of it — rebuild the nominal geometry, and machine to that. You get a part that installs without shimming, without touching the machine, and without a maintenance window you did not plan for.',
    },
    tables: [
      {
        caption: 'The three OEM situations and how each is handled',
        headers: ['Situation', 'What We Do', 'What You Get'],
        rows: [
          [
            'Discontinued part, no supplier',
            'Reverse-engineer from your remaining stock or a worn sample',
            'A drop-in part with a documented drawing',
          ],
          [
            'Available but long lead time',
            'Manufacture from your sample while the OEM lead time runs',
            'A parallel supply route with a committed dispatch date',
          ],
          [
            'Available but expensive',
            'Reverse-engineer and quote against the same geometry',
            'A second source you can switch to at will',
          ],
          [
            'Available and cheap, but failing early',
            'Reverse-engineer and re-specify material and treatment',
            'The same geometry with a corrected metallurgy',
          ],
        ],
      },
    ],
    sections: [
      {
        title: 'Measuring the wear, not the part',
        description:
          'A blade that has run for two years is no longer the nominal part. The bore is worn oval, the cutting radius has moved and the edge has lost its land. We measure the part as it is, subtract the wear to recover the original nominal geometry, and machine to that — otherwise the replacement inherits the same accumulated error and the fit is wrong from day one.',
      },
      {
        title: 'When a deliberate upgrade is worth flagging',
        description:
          'If the original OEM specification was the reason the blade failed early — too hard for the duty, wrong edge angle, no cryogenic treatment — we produce the interchangeable part and tell you in the quotation what we changed and why. You decide whether to take the improved specification or keep exact parity.',
      },
    ],
    faqs: [
      {
        title: 'Is a replacement blade legally and contractually acceptable?',
        description:
          'You are buying an interchangeable part manufactured to your own measurement, not a copy of a branded drawing. Where a machine warranty ties to OEM spares, check that with the machine builder before fitting — we supply the engineering documentation either way.',
      },
      {
        title: 'What if I only have one worn sample and it is scrap?',
        description:
          'A worn part is enough for geometry. If the part is scrap and no reference exists, we need either a second unit or the machine model so the mounting interface can be reconstructed from the hub. Send whatever you have and we will tell you what is still missing.',
      },
      {
        title: 'Can you supply just the knife, without the bushes and hardware?',
        description:
          'Yes, though we recommend quoting the bush and spacer set with the knife. Running a new blade on a worn bush is how an accurate blade ends up running eccentric and producing exactly the burr it was bought to eliminate.',
      },
    ],
    related: [
      {
        text: 'How to Measure a Worn Blade and Recover Its Drawing',
        href: '/custom/reverse-engineering/worn-sample-measurement/',
        description:
          'The instrument-level detail behind the reconstruction, including how wear is separated from nominal geometry.',
      },
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'What to change in the material when the OEM part failed early rather than wearing out.',
      },
    ],
    interest: 'Reverse-Engineering — OEM Replacement',
  },
  {
    slug: 'dfm-tolerance-optimization',
    subtopic: 'print-to-part',
    title: 'DFM for Blades: Which Tolerances Actually Matter',
    metaTitle: 'DFM & Tolerance Guide for Custom Blades',
    metaDescription:
      'How a design-for-manufacture audit reads a blade drawing: which tolerances are functional, which inflate cost, where internal radii cause edge chipping, and how to reduce part cost without losing performance.',
    eyebrow: 'Print to Part — Guide Page',
    lead: 'How to read a blade drawing for manufacturability: which tolerances are functional, which only inflate the price, and where an internal radius starts an edge chip.',
    specs: [
      { label: 'Audit Turnaround', value: 'Written DFM note within 1 business day' },
      { label: 'Tolerance Classes', value: 'Functional vs. cosmetic, marked on the drawing' },
      { label: 'Outcome', value: 'Same function, fewer parts rejected at inspection' },
    ],
    answer: {
      headline: 'Most custom blades cost more than they need to because of tolerances, not steel.',
      body: 'In a DFM audit we sort every dimension on your drawing into three groups: functional (it affects fit, edge geometry or flatness), process-critical (it has to be held for the manufacturing route to work) and cosmetic (it does not affect the part in service). Only the first two get a hard tolerance. The third gets a general tolerance band — which removes inspection rejections, shortens lead time and lowers the price, with no measurable change to the blade.',
    },
    tables: [
      {
        caption: 'Tolerance classes used in a custom blade drawing',
        note: 'The tolerance figures above are typical values for this class of dimension. The binding figures are the ones written on the approved drawing.',
        headers: ['Class', 'Typical Dimensions', 'Tolerance', 'Why It Exists'],
        rows: [
          ['Functional', 'OD, length, bore position, cutting radius', '± 0.01 mm', 'Fit and cut geometry'],
          ['Process-critical', 'Flatness, parallelism, mounting height', '≤ 0.005 mm', 'Prevents hunting and chatter'],
          [
            'Edge geometry',
            'Bevel angle, hone, micro-hone radius',
            '± 0.5° / ± 0.02 mm',
            'Defines the cut and the chip',
          ],
          [
            'Cosmetic',
            'Non-functional surface finish, cosmetic radii',
            'General band',
            'No measurable effect in service',
          ],
          ['Interface', 'Bore, bush, spacer fit', 'H7/f7 or as measured', 'Determines assembly runout'],
        ],
      },
      {
        caption: 'Where edge chipping actually starts',
        headers: ['Drawing Feature', 'Failure Mode', 'Correction'],
        rows: [
          [
            'Sharp internal corner at the edge root',
            'Stress concentration → micro-spalling',
            'Increase the internal radius',
          ],
          ['Edge thickness below 0.1 mm', 'Immediate chipping on contact', 'Thicken the section or add a micro-hone'],
          ['Zero rake on a tough material', 'High cutting force → edge fracture', 'Positive rake / relief angle'],
          ['Single-bevel on a sticky film', 'Adhesive build-up on the face', 'Double bevel, coated face'],
          ['No flatness callout on a slitting blade', 'Hunting → burr growth', 'Lock flatness and parallelism'],
        ],
      },
    ],
    sections: [
      {
        title: 'The audit is a written argument, not a list of complaints',
        description:
          'Each DFM note states the dimension, why it is on the drawing, what happens if it is relaxed, and what the part does instead. If the relaxation is genuinely unacceptable for your process, you say so and we keep the tight tolerance. The point is that every tolerance carries a cost, and the cost should be paid deliberately.',
      },
      {
        title: 'What we cannot optimize away',
        description:
          'Bore position, cutting radius and flatness are not negotiable on a blade that has to run true. If a drawing does not call them out, we add them — because a blade that is nominally correct and runs out of flat will still fail, and the failure will be attributed to the wrong thing.',
      },
    ],
    faqs: [
      {
        title: 'Will you still manufacture to my drawing if I reject the DFM note?',
        description:
          'Yes. The drawing you sign is the drawing we build to. The DFM note is an engineering recommendation with the reasoning attached; it does not override your decision, and it does not change the price of what you signed.',
      },
      {
        title: 'Can you tell from a 2D PDF whether the drawing is manufacturable?',
        description:
          'We can review the drawing and flag the obvious issues, but the real check needs the 3D geometry — the internal radii and the edge section are what decide whether the blade survives. A STEP or IGES file lets us do that properly.',
      },
      {
        title: 'Does the DFM audit cost anything?',
        description:
          'No. The DFM note is part of the quotation. If the enquiry does not proceed, you still keep the analysis — it is written for your engineers, not for ours.',
      },
    ],
    related: [
      {
        text: 'From One Prototype to a Production Batch: What Changes and What Doesn’t',
        href: '/custom/print-to-part/prototype-to-production/',
        description:
          'How a single prototype becomes a batch without changing the route, and what scales and what does not.',
      },
      {
        text: 'Zero-Burr Slitting: Flatness, Parallelism and Runout',
        href: '/custom/precision-coatings/mirror-finish-burr-free/',
        description: 'Why flatness and runout are functional dimensions and not cosmetic ones.',
      },
    ],
    interest: 'Print-to-Part — DFM & Tolerance',
  },
  {
    slug: 'prototype-to-production',
    subtopic: 'print-to-part',
    title: 'From One Prototype to a Production Batch: What Changes and What Doesn’t',
    metaTitle: 'Prototyping to Production Guide | One Piece to Batch',
    metaDescription:
      'How a prototype becomes a production part for a custom industrial blade: single-piece prototypes built on the production route, tooling strategy, quantity break-downs, and the lead time from first sample to serial production.',
    eyebrow: 'Print to Part — Guide Page',
    lead: 'What has to stay identical between the first piece and the production batch, and which tooling and process decisions only become relevant once the quantity changes.',
    specs: [
      { label: 'Minimum Order', value: '1 piece accepted' },
      { label: 'Sample Lead Time', value: 'Quoted per drawing and sample' },
      { label: 'Batch Lead Time', value: 'Manufacturing plus dispatch, confirmed in the quotation' },
    ],
    answer: {
      headline: 'The prototype and the production batch run on the same route.',
      body: 'Same drawing, same heat treatment programme, same grind plan, same inspection plan. The only thing that changes between one piece and one hundred is the batch size written on the EN 10204 3.1 certificate. That means the sample your engineers test is the same part you will receive in production — there is no separate "sample quality" to qualify.',
    },
    tables: [
      {
        caption: 'What changes and what does not between sample and serial batch',
        headers: ['Stage', 'Prototype (1–5 pcs)', 'Production Batch', 'Changes?'],
        rows: [
          ['Drawing', '2D approval drawing, signed', 'Identical drawing', 'No'],
          ['Material', 'Same grade, same heat', 'Same grade, same heat', 'No'],
          ['Heat treatment', 'Vacuum quench + cryogenic programme', 'Same programme, larger load', 'No'],
          ['Grinding', 'Same grind plan', 'Same grind plan', 'No'],
          ['Inspection', '100% CMM + hardness map', '100% CMM + hardness map', 'No'],
          ['Certificate', '3.1 MTC, batch size 1–5', '3.1 MTC, batch size per order', 'Only the batch size'],
          ['Tooling', 'Fixture set per part number', 'Fixture reused across the run', 'Only the amortization'],
        ],
      },
      {
        caption: 'Who owns each stage, and what it depends on',
        note: 'The elapsed time of each stage is confirmed in the quotation for the specific drawing. No schedule is committed before the approval drawing is signed.',
        headers: ['Stage', 'What It Depends On', 'Owner'],
        rows: [
          ['Technical review, NDA, quotation', 'Drawing completeness and the material grade', 'Applications engineer'],
          ['Approval drawing issued and signed', 'Your engineer’s review time', 'Customer engineer'],
          ['Material procurement and profiling', 'Material availability and batch size', 'Production'],
          ['Heat treatment and cryogenic treatment', 'The heat treatment programme in the definition', 'Production'],
          ['Precision grinding and finishing', 'Geometry, tolerance class and finish requirement', 'Production'],
          ['Inspection, documentation, dispatch', 'Inspection scope and destination', 'Quality + logistics'],
        ],
      },
    ],
    sections: [
      {
        title: 'Why the sample is not a discount part',
        description:
          'A sample built on a cheaper route — different steel, no cryogenic treatment, hand-finished edge — will tell you nothing about how the production part behaves. We do not build samples that way, which is why a prototype result can be used to approve the production drawing.',
      },
      {
        title: 'Where quantity actually changes the economics',
        description:
          'The per-part cost of a custom blade falls with quantity for two reasons: the fixture and setup cost is amortized across more parts, and the heat treatment load is more efficient. The engineering content — the drawing, the DFM note, the certificate — does not scale down, which is why one-off custom blades carry a higher unit price than catalogue parts.',
      },
    ],
    faqs: [
      {
        title: 'Can we test one prototype before committing to a batch?',
        description:
          'Yes, and it is the normal route. We build the sample on the production route, you run it on your line for a full shift or two, and we take the wear data into the production drawing. Most of our repeat business started as a single sample.',
      },
      {
        title: 'What is the smallest batch you will quote?',
        description:
          'One piece. There is no minimum order quantity on custom parts. The commercial difference between one piece and one hundred is the setup amortization, and it is shown in the quotation as a separate line so you can see it.',
      },
      {
        title: 'Do you hold the drawing and process for repeat orders?',
        description:
          'Yes. The signed drawing, heat treatment parameters and grind programme are archived against the approved manufacturing definition. A repeat order months later is built against the same controlled documents, not re-engineered from scratch.',
      },
    ],
    related: [
      {
        text: 'DFM for Blades: Which Tolerances Actually Matter',
        href: '/custom/print-to-part/dfm-tolerance-optimization/',
        description: 'The tolerance audit that happens before the first piece is cut, and what it saves.',
      },
      {
        text: 'Cryogenic Heat Treatment: What It Does and Where It Fits',
        href: '/custom/materials-metallurgy/cryogenic-heat-treatment/',
        description: 'The heat treatment route that the prototype and the production batch share.',
      },
    ],
    interest: 'Print-to-Part — Prototype to Production',
  },
  {
    slug: 'd2-vs-dc53-vs-m2',
    subtopic: 'materials-metallurgy',
    title: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
    metaTitle: 'D2 vs DC53 vs M2 | Blade Material Selection Guide',
    metaDescription:
      'How to choose between D2, DC53 and M2 for an industrial blade: hardness, wear resistance, toughness, relative cost and the duty each grade actually suits, plus a failure-mode selection matrix that maps a symptom to a grade.',
    eyebrow: 'Materials & Metallurgy — Guide Page',
    lead: 'Which steel to specify when the failure is chipping rather than wear: how D2, DC53 and M2 differ in toughness and hardness, and which grade your substrate actually calls for.',
    specs: [
      { label: 'Hardness Range', value: 'D2 HRC 58–62 · DC53 HRC 58–61 · M2 HRC 62–65' },
      { label: 'Key Property', value: 'D2 wear · DC53 toughness · M2 hot wear' },
      { label: 'Recommendation', value: 'Vacuum quench + -196 °C cryogenic treatment on all three' },
    ],
    answer: {
      headline:
        'For glass-filled and gusseted material: DC53. For abrasive film and tape: M2. For clean, low-shock cutting: D2.',
      body: 'D2 is the hardest-wearing of the three in clean, low-shock cutting, but its high carbide volume in a comparatively brittle matrix makes it the first to spall when the material carries glass fibre or a thick gusset. DC53 keeps the same wear class with a finer carbide distribution and a tougher matrix, which is why it survives the same duty. M2 is a high-speed steel: it holds hardness at cutting temperature and wears far slower on abrasive filled film, at a higher material cost and a lower achievable edge sharpness.',
    },
    tables: [
      {
        caption: 'D2, DC53 and M2 compared on the properties that decide a blade failure',
        headers: ['Property', 'D2', 'DC53', 'M2 (HSS)'],
        rows: [
          ['Hardness', 'HRC 58–62', 'HRC 58–61', 'HRC 62–65'],
          ['Wear resistance', 'Very high (highest)', 'High', 'Moderate'],
          ['Toughness / chip resistance', 'Low — spalls under shock', 'High', 'Very high'],
          ['Red hardness (hot wear)', 'Low', 'Low', 'High'],
          ['Edge sharpness achievable', 'Best', 'Very good', 'Limited'],
          ['Abrasive filled film', 'Fair', 'Good', 'Best'],
          ['Glass-filled / gusseted material', 'Poor — chipping', 'Best', 'Good'],
          ['Relative material cost', 'Low', 'Medium', 'High'],
        ],
      },
      {
        caption: 'Failure-mode selection matrix — match your symptom to the row',
        headers: ['Observed Failure', 'Likely Cause', 'Recommended Material', 'Additional Countermeasure'],
        rows: [
          [
            'Edge chips within hours on glass-filled stock',
            'D2 matrix too brittle for the shock load',
            'DC53',
            'Micro-hone + vacuum quench + cryogenic treatment',
          ],
          [
            'Edge wears flat on abrasive film',
            'Abrasive filler exceeding D2 wear resistance',
            'M2 / M4',
            'TiAlN or DLC coating',
          ],
          [
            'Random edge fracture on thick gussets',
            'Shock load with no toughness margin',
            'DC53 or ASP-23 PM HSS',
            'Thicker section + relieved bevel',
          ],
          [
            'Blade softens after a warm-up',
            'Heat input above the tempering temperature',
            'M2 (red hardness)',
            'Edge geometry with more rake',
          ],
          [
            'Wear concentrated at the bevel',
            'Incorrect bevel angle for the substrate',
            'Keep the grade, change the geometry',
            'Single- or double-bevel per material',
          ],
          [
            'Micro-spalling at the edge root',
            'Residual stress left by quenching',
            'Same grade, better route',
            'Vacuum quench + -196 °C cryogenic treatment',
          ],
        ],
      },
    ],
    sections: [
      {
        title: 'What D2 actually is',
        description:
          'D2 is a high-carbon, high-chromium tool steel with roughly 12 % chromium and 1.5 % carbon. The chromium carbides give it exceptional wear resistance in non-abrasive duty, and that is why it became the default blade steel. Its weakness is the same feature: a large volume of hard carbides in a matrix that is not equally tough. Under a shock load, the crack starts at the carbide and the edge spalls.',
      },
      {
        title: 'What DC53 changes',
        description:
          'DC53 is the same alloy family as D2 with a modified carbon level, an adjusted alloy balance and a finer carbide distribution. The practical result is a steel that holds the same wear class at the same hardness while tolerating the shock load that destroys D2. It is the default recommendation for recycled, filled and gusseted material — and it is the reason a 16-hour blade became a 42-hour blade on a glass-filled nylon line.',
      },
      {
        title: 'What M2 adds',
        description:
          'M2 is a high-speed steel with tungsten and molybdenum carbides that remain stable at cutting temperature. On a hot, abrasive duty — filled film, tape, metal foil — the edge of a D2 or DC53 blade softens at the flank and wears quickly, while M2 keeps its hardness and its structure. The trade-off is that M2 cannot be ground to as fine an edge and it costs more.',
      },
    ],
    faqs: [
      {
        title: 'Is DC53 just a better D2, or a different material?',
        description:
          'A different material in the same family. Same high-carbon high-chromium tool steel concept, but a modified chemistry and microstructure that gives a finer carbide distribution and a tougher matrix. Practically: if D2 chips on your material and DC53 does not, that difference is the toughness margin, not a hardness difference.',
      },
      {
        title: 'Can I just order DC53 instead of D2 with no other change?',
        description:
          'Usually yes, and it is the most common upgrade we make. Geometry stays on the same drawing. We do re-check the edge thickness and the mounting height for the tougher matrix, and we flag it if the section needs a small adjustment.',
      },
      {
        title: 'Does the coating change the material recommendation?',
        description:
          'It can narrow the gap but not close it. A TiAlN or DLC coating on a D2 edge delays chipping by hardening the surface; it does not add the shock tolerance that DC53 has. The coating is chosen after the base material, never instead of it.',
      },
    ],
    related: [
      {
        text: 'Cryogenic Heat Treatment: What It Does and Where It Fits',
        href: '/custom/materials-metallurgy/cryogenic-heat-treatment/',
        description: 'The treatment that reduces the residual stress and the micro-spalling risk on all three grades.',
      },
      {
        text: 'Tungsten Carbide Blades: When Carbide Is the Right Edge',
        href: '/custom/materials-metallurgy/tungsten-carbide-blades/',
        description: 'When even M2 is not wear-resistant enough, and what the limit of a carbide edge is.',
      },
      {
        text: 'PTFE and DLC Coatings: Choosing by Failure Mode',
        href: '/custom/precision-coatings/ptfe-non-stick-blades/',
        description: 'The coating decision that comes after the material decision.',
      },
    ],
    interest: 'Material Upgrade — D2 / DC53 / M2',
  },
  {
    slug: 'tungsten-carbide-blades',
    subtopic: 'materials-metallurgy',
    title: 'Tungsten Carbide Blades: When Carbide Is the Right Edge',
    metaTitle: 'Tungsten Carbide Blade Guide | Wear Duty and Impact Limits',
    metaDescription:
      'When a tungsten carbide edge is the right specification and when it is not: fine-grain WC-Co grades, carbide-tipped versus solid carbide construction, HRA 90 hardness, and the impact limits that decide whether your duty is abrasion- or shock-driven.',
    eyebrow: 'Materials & Metallurgy — Guide Page',
    lead: 'When a carbide edge is the right answer and when it is not: how abrasion-led duty differs from shock-led duty, and what the hardness figure does and does not promise you.',
    specs: [
      { label: 'Hardness', value: 'HRA 90 (fine-grain WC-Co)' },
      { label: 'Construction', value: 'Carbide-tipped or solid carbide' },
      { label: 'Best Suited To', value: 'Abrasive film, filled compound, metal foil, board' },
    ],
    answer: {
      headline: 'Carbide when the wear rate is the problem, steel when the impact is the problem.',
      body: 'A sub-micron tungsten carbide edge holds its geometry against abrasive filled material far longer than any hardened steel, which is why carbide is the standard answer for glass-filled compound, mineral-filled sheet and metal foil. But carbide has a very low fracture toughness compared to steel: an impact load that would blunt a DC53 edge will crack a carbide edge. So the question is never "which is better" — it is whether your duty is dominated by abrasion or by shock.',
    },
    tables: [
      {
        caption: 'Carbide versus the tool steels, on the properties that decide the application',
        headers: ['Property', 'Fine-grain WC-Co Carbide', 'DC53 (Tool Steel)', 'M2 (HSS)'],
        rows: [
          ['Hardness', 'HRA 90', 'HRC 58–61', 'HRC 62–65'],
          ['Abrasion resistance', 'Highest by a wide margin', 'High', 'Moderate'],
          ['Impact / shock tolerance', 'Low — fractures rather than blunts', 'High', 'Very high'],
          ['Edge sharpness achievable', 'Limited', 'Very good', 'Limited'],
          ['Coating compatibility', 'DLC and TiAlN on the flank', 'Full PVD range', 'Full PVD range'],
          [
            'Typical duty',
            'Abrasive film, filled compound, foil',
            'Filled plastic, gussets, general',
            'Hot abrasive duty',
          ],
        ],
      },
    ],
    sections: [
      {
        title: 'Tipped versus solid',
        description:
          'A carbide-tipped blade carries a brazed carbide strip on a tough steel body. It is the economical route, it absorbs impact better than solid carbide because the steel body takes the shock, and it can be re-tipped when the strip wears out. A solid carbide blade is machined from one billet: it holds the finest geometry and the best runout, but it is the more expensive and the less forgiving option.',
      },
      {
        title: 'What carbide does not fix',
        description:
          'Carbide does not fix a flatness problem, a runout problem or a bad edge angle. A carbide edge that is not flat will chip exactly the same way a steel edge would, and it will do it faster because the material has no toughness to absorb it. Flatness, runout and the grind geometry have to be right before the carbide grade is chosen.',
      },
    ],
    faqs: [
      {
        title: 'Can a carbide blade survive impacts that steel survives?',
        description:
          'No. Carbide fractures rather than blunting, so an impact that a steel edge absorbs as a deformation becomes a chip in carbide. On lines with an occasional thick, contaminated or badly fed piece, a tough DC53 edge is often the more economical choice even though it wears faster.',
      },
      {
        title: 'Can you re-tip a worn carbide blade?',
        description:
          'For a carbide-tipped construction, yes — the strip is replaced and the edge re-ground. We recommend planning for a re-tip service rather than scrapping the whole blade, and we quote it as a separate item so the cost of the strip is visible.',
      },
      {
        title: 'What about coating a carbide edge?',
        description:
          'DLC and TiAlN are both used on carbide flanks, mainly to reduce friction and galling against the material. On the cutting edge itself, a coating is less useful than on steel, because the carbide is already harder than any coating we would apply.',
      },
    ],
    related: [
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'The steel comparison that tells you whether carbide is even necessary for your duty.',
      },
      {
        text: 'Zero-Burr Slitting: Flatness, Parallelism and Runout',
        href: '/custom/precision-coatings/mirror-finish-burr-free/',
        description: 'The flatness and runout work that has to be right before a carbide edge is placed.',
      },
    ],
    interest: 'Material Upgrade — Tungsten Carbide',
  },
  {
    slug: 'cryogenic-heat-treatment',
    subtopic: 'materials-metallurgy',
    title: 'Cryogenic Heat Treatment: What It Does and Where It Fits',
    metaTitle: 'Cryogenic Treatment Guide | Vacuum Quench and -196 °C',
    metaDescription:
      'A guide to cryogenic treatment of industrial blades at -196 °C: why a quench leaves retained austenite, what the hold converts it into, how the process sequence affects final dimensions, and where the treatment belongs in the manufacturing route.',
    eyebrow: 'Materials & Metallurgy — Guide Page',
    lead: 'What cryogenic treatment actually changes in a hardened blade, which failure modes it answers, and where it belongs in the heat-treatment sequence.',
    specs: [
      { label: 'Process', value: 'Vacuum quench → temper → -196 °C cryogenic hold' },
      { label: 'Effect', value: 'Retained austenite converted to martensite' },
      { label: 'Result', value: 'Higher wear resistance, better dimensional stability' },
    ],
    answer: {
      headline: 'Cryogenic treatment converts the retained austenite that a quench leaves behind.',
      body: 'When tool steel is quenched, some of the austenite does not transform into martensite and remains in the finished part as soft, unstable austenite. It is the reason a freshly hardened blade can still wear and can still move dimensionally after it has been finished. Holding the part at -196 °C converts that retained austenite into martensite, which raises wear resistance and removes the stress that concentrates at the edge. The process is run after the quench and before the final grind, so the resulting size change is machined out instead of being shipped.',
    },
    tables: [
      {
        caption: 'The full heat treatment sequence for a custom blade',
        headers: ['Step', 'Process', 'Purpose', 'Verified By'],
        rows: [
          [
            '1',
            'Stress relief after machining',
            'Remove residual machining stress before hardening',
            'Dimensional check',
          ],
          [
            '2',
            'Vacuum quench',
            'Rapid, uniform cooling without decarburisation or distortion',
            'Hardness map (Rockwell)',
          ],
          ['3', 'Temper', 'Restore toughness and stabilise the martensite', 'Hardness map (Rockwell)'],
          ['4', 'Cryogenic hold at -196 °C', 'Convert retained austenite to martensite', 'Process record'],
          ['5', 'Final grind', 'Remove the dimensional change caused by step 4', 'CMM report'],
          [
            '6',
            'Hardness mapping on the finished part',
            'Confirm the delivered hardness across the section',
            'Hardness mapping record',
          ],
        ],
      },
    ],
    sections: [
      {
        title: 'Why the sequence matters more than the temperature',
        description:
          'Cryogenic treatment before the temper would be undone by the temper. Cryogenic treatment after the final grind would leave a dimensional change in the finished part that nobody has measured. The order — quench, temper, cryogenic, grind — is the only one that gets the metallurgical benefit and still delivers a part that meets the drawing.',
      },
      {
        title: 'Why vacuum instead of salt bath or air',
        description:
          'A vacuum quench cools the part uniformly and fast, which limits distortion and keeps the section hard from surface to core. It also avoids the surface contamination that a salt bath can leave on a blade face. On a part whose functional requirement is flatness, the uniformity of the quench is worth more than the cost difference.',
      },
    ],
    faqs: [
      {
        title: 'How much does cryogenic treatment actually improve wear resistance?',
        description:
          'It is not a percentage we will quote, because the gain depends entirely on how much retained austenite the grade and the quench left behind. A grade with high retained austenite benefits most; a fully martensitic grade barely changes. The honest answer is that the treatment removes a known failure mechanism, and the size of the benefit is visible in the wear data on your line.',
      },
      {
        title: 'Does it change the hardness reading?',
        description:
          'It can raise the as-measured hardness slightly, because the converted austenite is harder than what it replaced. That is why the hardness map is recorded after the cryogenic step and again on the finished part, and why both numbers appear in the batch file.',
      },
      {
        title: 'Is it suitable for every grade?',
        description:
          'It is standard practice for the high-carbon high-chromium and high-speed tool steels used on industrial blades. For stainless grades the parameters differ, and for carbide the treatment is not the mechanism — carbide does not have retained austenite to convert in the same way.',
      },
    ],
    related: [
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'Which grades benefit most from the treatment, and how it interacts with the material choice.',
      },
      {
        text: 'From One Prototype to a Production Batch: What Changes and What Doesn’t',
        href: '/custom/print-to-part/prototype-to-production/',
        description: 'How the heat treatment route is held constant from the sample through the serial batch.',
      },
    ],
    interest: 'Material Upgrade — Cryogenic Heat Treatment',
  },
  {
    slug: 'ptfe-non-stick-blades',
    subtopic: 'precision-coatings',
    title: 'PTFE and DLC Coatings: Choosing by Failure Mode',
    metaTitle: 'PTFE & DLC Coating Guide | Anti-Stick and Low-Friction Blades',
    metaDescription:
      'How anti-stick and low-friction coatings are chosen for industrial blades: PTFE for adhesive and hot-melt build-up, DLC for galling and drag, with adhesion testing per VDI 3198 and coating thickness measurement.',
    eyebrow: 'Precision & Coatings — Guide Page',
    lead: 'Which coating answers which failure mode: how build-up, galling and drag differ from each other, and what PTFE and DLC each fix and each leave alone.',
    specs: [
      { label: 'PTFE (Teflon)', value: 'Lowest friction, food-contact grades available' },
      { label: 'DLC', value: 'Hard, low-friction, high abrasion resistance' },
      { label: 'Verification', value: 'Adhesion per VDI 3198, thickness on Calotest' },
    ],
    answer: {
      headline: 'PTFE when material builds up on the blade. DLC when the blade drags or galling.',
      body: 'If the failure is adhesive — film, label stock, hot-melt adhesive welding onto the face — a PTFE coating gives the lowest surface energy of any practical blade coating and the build-up will not stick. If the failure is friction — the blade dragging on the material and generating heat, or galling on a metal foil — a DLC layer is the better answer, because PTFE is soft and wears away on a hard substrate, while DLC is hard enough to survive the abrasive load. A mirror-ground face under the coating does most of the work; the coating is the margin on top.',
    },
    tables: [
      {
        caption: 'Coating selection by failure mode',
        headers: ['Failure Observed', 'Coating', 'Base Material', 'Surface Prep'],
        rows: [
          [
            'Adhesive or hot-melt build-up on the face',
            'PTFE (Teflon)',
            '440C stainless / DC53',
            'Mirror finish Ra ≤ 0.1 µm',
          ],
          ['Film drag and thread-like marking', 'DLC', 'DC53 / M2', 'Mirror finish Ra ≤ 0.1 µm'],
          ['Galling on metal foil', 'DLC or TiAlN', 'M2 / carbide', 'Ground finish'],
          ['Abrasion wear on filled film', 'TiAlN or DLC', 'M2 / DC53', 'Ground finish'],
          ['Edge build-up in heat-seal cutting', 'PTFE (food-contact grade)', '440C stainless', 'Ground + honed bevel'],
          ['General corrosion and wear', 'TiN or CrN', 'DC53', 'Ground finish'],
        ],
      },
      {
        caption: 'Coating properties compared',
        headers: ['Property', 'PTFE', 'DLC', 'TiAlN', 'TiN'],
        rows: [
          ['Friction coefficient', 'Lowest', 'Very low', 'Low', 'Moderate'],
          ['Hardness of the layer', 'Very low (soft)', 'Very high', 'High', 'High'],
          ['Abrasion resistance', 'Low', 'High', 'High', 'Medium-high'],
          ['Anti-adhesion build-up', 'Best', 'Good', 'Moderate', 'Moderate'],
          ['Temperature capability', 'Limited', 'High', 'High', 'High'],
          ['Food-contact availability', 'Yes', 'On request', 'No', 'No'],
        ],
      },
    ],
    sections: [
      {
        title: 'Why the surface under the coating decides the result',
        description:
          'A coating is only as good as the surface it sits on. On a face that still carries grinding lines, the coating follows those lines and the material still catches in them. That is why the face is mirror-ground to Ra ≤ 0.1 µm before coating, and why a mirror face without a coating is sometimes the better engineering answer on its own.',
      },
      {
        title: 'Masking is not optional',
        description:
          'The mounting face, the bore and the seating surface are masked before the coating run. A coated mounting face changes the fit by a few micrometres, and on a blade held in a close-tolerance bore, a few micrometres is the difference between a concentric run and an eccentric one.',
      },
    ],
    faqs: [
      {
        title: 'How long does a PTFE coating last on a production line?',
        description:
          'It depends entirely on the material and the temperature, and we will not quote a universal figure. PTFE is a thin, soft coating on a hard substrate, so it wears where the material contacts the face. On a clean, low-temperature film duty it survives a long time; on an abrasive or hot duty it will not. That is why DLC exists as the alternative.',
      },
      {
        title: 'Is PTFE safe for food-contact applications?',
        description:
          'Food-contact grades of PTFE are available and are used on packaging and food-processing blades. The grade is declared on the batch documentation so the compliance question is answered by paperwork, not by assumption.',
      },
      {
        title: 'Can you re-grind a coated blade?',
        description:
          'Yes, but the coating on the regrind face has to come off, and the blade then needs re-coating. Where a blade is going to be re-ground repeatedly, we recommend specifying a coated flank and an uncoated, hone-ready edge face — that is a decision we can make on the drawing.',
      },
    ],
    related: [
      {
        text: 'Zero-Burr Slitting: Flatness, Parallelism and Runout',
        href: '/custom/precision-coatings/mirror-finish-burr-free/',
        description:
          'The grind that has to happen before any coating, and the runout control that makes a burr-free cut possible.',
      },
      {
        text: 'D2 vs DC53 vs M2: Which Steel Fits Your Material?',
        href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
        description: 'The base material decision that always comes before the coating decision.',
      },
    ],
    interest: 'Coating & Precision Grind — PTFE / DLC',
  },
  {
    slug: 'mirror-finish-burr-free',
    subtopic: 'precision-coatings',
    title: 'Zero-Burr Slitting: Flatness, Parallelism and Runout',
    metaTitle: 'Zero-Burr Slitting Guide | Flatness, Runout and Finish',
    metaDescription:
      'How a burr-free slitting blade is made: constant-temperature double-sided grinding, Ra ≤ 0.1 µm mirror finish, flatness and parallelism held to ≤ 0.005 mm, axial runout to ≤ 0.003 mm, and 100 % CMM inspection.',
    eyebrow: 'Precision & Coatings — Guide Page',
    lead: 'What flatness, parallelism and runout mean for a slitting blade, how a burr forms from them, and which measurement actually catches it before the line does.',
    specs: [
      { label: 'Surface Finish', value: 'Ra ≤ 0.1 µm on the blade face, as specified on the approved drawing' },
      {
        label: 'Flatness / Parallelism',
        value: '≤ 0.005 mm as specified on the approved drawing, 100 % CMM inspected',
      },
      {
        label: 'Axial Runout',
        value: '≤ 0.003 mm on slitting duty, as specified on the approved drawing',
      },
    ],
    answer: {
      headline: 'Burr-free means flat, parallel and true — not sharp.',
      body: 'When a slitting blade is not flat, it hunts at the cut: the material lifts, the edge crosses over, and the result is a burr on one side of the slit and a drag mark. No amount of honing removes that. The route is constant-temperature double-sided grinding, flatness and parallelism locked as controlled dimensions, and axial runout held to ≤ 0.003 mm so the blade cuts on the first pass through the material. Every blade is inspected on the CMM; it is not a sample check.',
    },
    tables: [
      {
        caption: 'Burr causes and the dimension that actually controls each one',
        note: 'The target values above are typical engineering references. The binding figures for a given blade are those written on the approved drawing.',
        headers: ['Burr Cause', 'Controlling Dimension', 'Target', 'How It Is Verified'],
        rows: [
          ['Blade hunting at the cut', 'Flatness', '≤ 0.005 mm', 'CMM report, 100 % of blades'],
          ['Edge crossing over the slitting line', 'Axial runout', '≤ 0.003 mm', 'CMM report, 100 % of blades'],
          [
            'One face cutting before the other',
            'Parallelism of the faces',
            '≤ 0.005 mm',
            'CMM report, 100 % of blades',
          ],
          [
            'Material lifting before separation',
            'Edge sharpness and rake',
            'Per material',
            'Drawing callout + grind record',
          ],
          [
            'Burr folding over from a blunt edge',
            'Edge sharpness and hone',
            'Per material',
            'Drawing callout + grind record',
          ],
          [
            'Micro-cracking of the edge',
            'Base material and heat treatment',
            'D2 / DC53 / M2',
            'Hardness mapping record',
          ],
        ],
      },
    ],
    sections: [
      {
        title: 'Why double-sided grinding matters',
        description:
          'Grinding both faces in one setup removes the possibility that the second face is off-angle to the first, and it removes the thermal growth that a single-sided operation leaves in the part. Constant coolant temperature keeps the dimensions stable through the pass. The result is a body whose two faces are parallel and flat by construction, not by inspection luck.',
      },
      {
        title: 'The cost of a burr downstream',
        description:
          'A micron-scale burr on a slitting edge is a short circuit waiting to happen on a battery electrode, a reject on a film web, or a downstream contamination event. The burr is measured and the blade is not dispatched with one — the acceptance criterion on a burr-free order is that the blade is inspected, not that the customer checks.',
      },
    ],
    faqs: [
      {
        title: 'How is a burr-free slitting edge actually achieved?',
        description:
          'The controlled dimensions that determine it — flatness, parallelism, runout, edge geometry — are held on every blade, with a CMM report to prove it. We do not quote "zero burr" as a headline promise, because whether a burr appears also depends on the material, the machine condition and the feed. What is controlled is controlled and documented.',
      },
      {
        title: 'What surface finish do I actually need?',
        description:
          'Ra ≤ 0.1 µm on the face is the specification for slitting duty where the material is film, foil or a battery electrode. On a general cutting blade the requirement is lower, and a mirror face on an abrasive duty removes the surface that carries the wear allowance. We specify the finish that the duty needs, not the finish that sounds best.',
      },
      {
        title: 'Does the mirror finish affect the price?',
        description:
          'It does, and it is quoted as a separate line. A mirror face requires a longer, more controlled grinding pass with a finer grit sequence. If the duty does not need it, we tell you what it does need and what the difference costs.',
      },
    ],
    related: [
      {
        text: 'PTFE and DLC Coatings: Choosing by Failure Mode',
        href: '/custom/precision-coatings/ptfe-non-stick-blades/',
        description: 'How a coating and a mirror face work together on the same blade.',
      },
      {
        text: 'DFM for Blades: Which Tolerances Actually Matter',
        href: '/custom/print-to-part/dfm-tolerance-optimization/',
        description: 'Why flatness and runout belong on the drawing as functional dimensions.',
      },
    ],
    interest: 'Coating & Precision Grind — Zero Burr',
  },
  {
    slug: 'serrated-toothed-knives',
    subtopic: 'blade-geometries',
    title: 'Serrated and Perforated Teeth: Pitch, Depth and Profile Control',
    metaTitle: 'Serrated & Perforated Blade Guide | Tooth Geometry',
    metaDescription:
      'How non-standard serrated, perforated and heat-seal blade geometry is specified: tooth pitch, depth, rake and hook controlled to the drawing, profile measurement as a whole rather than tooth by tooth, and matched hole patterns.',
    eyebrow: 'Geometry & Structure — Guide Page',
    lead: 'How tooth geometry is specified and verified: what pitch, depth, rake and hook each control at the cut, and why the profile has to be measured as a whole.',
    specs: [
      { label: 'Pitch Control', value: 'Tooth pitch held to the drawing (± 0.02 mm)' },
      { label: 'Profile Measurement', value: 'Scanned as a complete profile, not tooth by tooth' },
      { label: 'Applications', value: 'Serrated, perforated, heat-seal and score-cut knives' },
    ],
    answer: {
      headline: 'The profile is measured as one curve — that is the only way a toothed blade is actually controlled.',
      body: 'A toothed blade is inspected as a continuous profile, because that is how it cuts: every tooth inherits the position error of the profile it was cut from. We scan the complete profile on the CMM and compare it to the theoretical curve, so a single misplaced tooth shows up as a profile deviation instead of hiding inside a per-tooth average. The bore is held coaxial to that profile, because a toothed blade that runs eccentric cuts a ragged slit.',
    },
    tables: [
      {
        caption: 'Common tooth geometries and where each is used',
        headers: ['Geometry', 'Key Parameters', 'Typical Application', 'Failure If Wrong'],
        rows: [
          [
            'Straight / triangular serration',
            'Pitch, tooth height, rake',
            'Perforation and score cutting',
            'Tear-out and ragged slits',
          ],
          ['Curved (hook) tooth', 'Pitch, hook angle, depth', 'Film and paper perforation', 'Drag, uneven perforation'],
          [
            'Heat-seal (crown) tooth',
            'Crown height, radius, rake',
            'Heat-seal film cutting',
            'Leaking seal, poor weld',
          ],
          [
            'Slotted / wave tooth',
            'Slot width, pitch, wave depth',
            'Shredding and slitting',
            'Uneven cut length, noise',
          ],
          [
            'Coarse guillotine tooth',
            'Tooth count, spacing, thickness',
            'Heavy film and foil',
            'Edge chipping under load',
          ],
        ],
      },
      {
        caption: 'Why tolerance compounds on a toothed profile',
        headers: ['Dimension', 'Straight Blade', 'Toothed Blade', 'Consequence'],
        rows: [
          ['Edge position', 'One edge', 'Every tooth inherits it', 'Error repeats across the profile'],
          ['Bore to edge', 'Single offset', 'Offset must hold at every tooth', 'Eccentric run at speed'],
          ['Profile inspection', 'Few points', 'Full curve scan', 'Tooth-by-tooth checks hide drift'],
          ['Balance', 'Static', 'Dynamic', 'Material-dependent, high-speed critical'],
        ],
      },
    ],
    sections: [
      {
        title: 'When we need a profile drawing rather than a description',
        description:
          'If you have a drawing, it is the basis. If you have a sample, the profile is scanned and issued as a drawing for approval. If you have only a description — a pitch, a tooth height and a use case — the profile is generated and sent to you as a drawing before anything is cut. In all three cases the profile that goes into production is a drawing you have signed.',
      },
      {
        title: 'Matching the hole pattern to the profile',
        description:
          'On a toothed blade the hole pattern carries the load as well as the profile, and the two have to be coordinated: a hole position that is correct for a straight blade can leave a tooth short of material at the edge on a curved blade. The hole pattern is checked against the profile, not against the drawing in isolation.',
      },
    ],
    faqs: [
      {
        title: 'Can you match a specific tooth count or pitch?',
        description:
          'Yes. Pitch and tooth count are inputs to the profile, not consequences of it. What we need is either a drawing, a sample, or the pitch and the cut result you need — and we will issue the profile drawing for your approval.',
      },
      {
        title: 'Why does my toothed blade run rough?',
        description:
          'Rough running on a toothed blade usually means profile drift, an eccentric bore relative to the profile, or a tooth that is not being sharpened as a coherent set. A per-tooth inspection can miss all three, which is why the profile is scanned as a curve and compared with the theoretical geometry.',
      },
      {
        title: 'Do you supply the sharpening service for toothed blades?',
        description:
          'Yes, and it is worth planning for, because a toothed profile has to be re-formed rather than merely honed. We recommend scheduling it before the wear reaches the point where the profile has to be re-cut.',
      },
    ],
    related: [
      {
        text: 'Granulator Rotors and Multi-Position Knife Sets: Matching and Balance',
        href: '/custom/blade-geometries/heavy-duty-granulator-rotors/',
        description: 'Where a toothed blade becomes a multi-position assembly on a rotor.',
      },
      {
        text: 'DFM for Blades: Which Tolerances Actually Matter',
        href: '/custom/print-to-part/dfm-tolerance-optimization/',
        description: 'How tolerance classes are applied to a toothed profile, where the error repeats.',
      },
    ],
    interest: 'Custom Geometry — Serrated / Perforated',
  },
  {
    slug: 'heavy-duty-granulator-rotors',
    subtopic: 'blade-geometries',
    title: 'Granulator Rotors and Multi-Position Knife Sets: Matching and Balance',
    metaTitle: 'Granulator Rotor & Knife Set Guide | Matching, Balance',
    metaDescription:
      'How a heavy-duty granulator rotor is built: matched knife sets mounted on a hub, dynamic balancing for high-RPM duty, D2 / DC53 / M2 materials, replaceable blades and matched-hole positioning.',
    eyebrow: 'Geometry & Structure — Guide Page',
    lead: 'How a rotor blade set is matched and balanced: why assembly tolerances matter more than individual blade tolerances, and what a replaced blade has to match.',
    specs: [
      { label: 'Typical Positions', value: '2, 3 or 4 knife positions per rotor' },
      { label: 'Balance', value: 'Dynamic balancing of the finished assembly' },
      { label: 'Blade Options', value: 'D2, DC53, M2 or carbide, replaceable' },
    ],
    answer: {
      headline: 'Match the blades to each other and balance the assembly, or the rotor will shake itself apart.',
      body: 'In a multi-position rotor every blade sees the same load, so every blade has to be identical in geometry and wear state. If one blade is set differently, the rotor takes an uneven load and the whole assembly vibrates, which is what actually destroys the blades and the bearings. The order of work is therefore: profile the blade positions on the rotor, produce matched blades, set them to the same projection, and dynamically balance the finished assembly before it ships.',
    },
    tables: [
      {
        caption: 'Rotor configurations and what each one demands',
        headers: ['Configuration', 'Blade Count', 'Key Requirement', 'Typical Application'],
        rows: [
          ['Two-position rotor', '2', 'Matched pair, equal projection', 'General granulation'],
          ['Three-position rotor', '3', 'Matched set + dynamic balance', 'Film and sheet recycling'],
          ['Four-position rotor', '4', 'Matched set + hub bore control', 'High-throughput line'],
          ['Toothed rotor knives', '4–6', 'Matched tooth profile', 'Aggregate and wood'],
          ['Replaceable knife set', 'Any', 'Common bore and seat', 'Continuous production'],
        ],
      },
      {
        caption: 'Failure mode to root cause',
        headers: ['Symptom', 'Most Likely Cause', 'Corrective Measure'],
        rows: [
          ['Vibration increasing with rpm', 'Unbalanced assembly', 'Dynamic balance of the rotor'],
          [
            'One blade worn, others fine',
            'Projection not matched across positions',
            'Set all blades to equal projection',
          ],
          ['Edge chipping on one position only', 'Local overload from a hard inclusion', 'Blade material upgrade'],
          ['Hub bore wear', 'Bore fit too loose for the duty', 'Replaceable knife set with proper fit'],
          ['Noise increase, no visible blade damage', 'Bearing wear, not blade wear', 'Rotor bearing replacement'],
        ],
      },
    ],
    sections: [
      {
        title: 'Why blades are matched as a set',
        description:
          'Each blade in a rotor set is machined and ground within the same tolerance band and paired at final inspection, so the wear behaviour of one is representative of the others. That is what makes a rotor predictable: when one blade is near the end of its life, the others are too, and the set can be replaced as a set instead of one at a time.',
      },
      {
        title: 'Balance and rpm are the same decision',
        description:
          'A rotor running at high rpm puts the imbalance force through the blade, the shaft and the bearing. The balance class has to be specified against the rpm and the material being cut — a heavier, denser granulate at high rpm demands a tighter balance than a light plastic at low rpm. The balance specification is agreed before manufacture, not bolted on afterwards.',
      },
    ],
    faqs: [
      {
        title: 'Do you supply the rotor hub as well as the knives?',
        description:
          'We supply the knife sets and the blades, and we can supply the hub depending on the drawing. What we always need is the rotor drawings or the machine model and the position pitch, because the blade geometry is derived from the rotor, not the other way round.',
      },
      {
        title: 'How many blades per rotor should I run?',
        description:
          'More blades means more cutting edges per revolution and less load per blade, which reduces chipping and improves throughput — but it also means the blade set has to be more precisely matched. For heavy granulate, fewer, harder blades are often the better engineering answer; for film and light plastic, more positions is usually better.',
      },
      {
        title: 'How often should a rotor knife set be replaced?',
        description:
          'Rather than a fixed interval, we recommend a wear limit on the edge: measure the remaining profile at the worn position and replace the set before the edge reaches the chipping threshold. On a matched set this is a scheduled change, not a breakdown.',
      },
    ],
    related: [
      {
        text: 'Serrated and Perforated Teeth: Pitch, Depth and Profile Control',
        href: '/custom/blade-geometries/serrated-toothed-knives/',
        description: 'The tooth profile work that feeds into a toothed rotor set.',
      },
      {
        text: 'From One Prototype to a Production Batch: What Changes and What Doesn’t',
        href: '/custom/print-to-part/prototype-to-production/',
        description: 'Keeping blade and hub consistent from the sample through the serial batch.',
      },
    ],
    interest: 'Custom Geometry — Rotor / Multi-Position',
  },
];

// ─── Hub: failure mode → the cluster page that answers it ─────────────────────
// The failure-to-solution matrix on /custom/ diagnoses the problem; these
// routes are where the countermeasure is documented in detail.
export interface ClusterRoute {
  /** The failure as it is worded in the matrix. */
  failure: string;
  /** Where the countermeasure is specified. */
  href: string;
  /** Label for the link. */
  label: string;
}

export const CUSTOM_FAILURE_ROUTES: ReadonlyArray<ClusterRoute> = [
  {
    failure: 'Edge chipping and micro-spalling',
    href: '/custom/materials-metallurgy/d2-vs-dc53-vs-m2/',
    label: 'D2 vs DC53 vs M2 — the material decision',
  },
  {
    failure: 'Abrasive wear in glass-filled film and tape',
    href: '/custom/materials-metallurgy/tungsten-carbide-blades/',
    label: 'Tungsten carbide blades for extreme wear',
  },
  {
    failure: 'Galling, adhesive wear and film melting',
    href: '/custom/precision-coatings/ptfe-non-stick-blades/',
    label: 'PTFE and DLC coatings for film and adhesive duty',
  },
  {
    failure: 'Burring and axial runout drift',
    href: '/custom/precision-coatings/mirror-finish-burr-free/',
    label: 'Mirror finish, zero burr — flatness and runout control',
  },
];
