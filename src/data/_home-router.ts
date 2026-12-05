// src/data/_home-router.ts
// ─────────────────────────────────────────────────────────────────────────────
// Dual-Intent Router — homepage module 01 (see docs/02-首页实施方案.md §3).
//
// Purpose: the homepage is ONE capability (custom blade engineering) with ONE
// routing question ("what do you have in hand?"), not two competing themes.
// This file is the single source of truth for the three entry cards and for
// the RFQ `intent` vocabulary that flows into the contact form.
//
// Rules for this file:
//   • Card copy follows the "定义 + 数值 + 条件 + 例外" structure required by
//     docs/01-网站战略方向.md §5.4 — no adjective stacking.
//   • `outputs` are deliverables, not marketing copy.
//   • No in-house / authorised / stock-and-ship wording (docs/03 §1 A-chapter).
//   • `ctaHref` for cards 01/02 carries the `intent` query parameter so the
//     contact form can be pre-filled; card 03 lands on /replacement/.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * RFQ intent vocabulary. Also used as the value set of the hidden `intent`
 * field on the contact form (see docs/01-网站战略方向.md §9.2).
 */
export type IntentValue = 'custom' | 'reverse-engineering' | 'replacement' | 'unknown';

/** All valid intent values, in canonical order. */
export const INTENT_VALUES: ReadonlyArray<IntentValue> = ['custom', 'reverse-engineering', 'replacement', 'unknown'];

/** Type guard for values arriving from the URL query string or a POST body. */
export const isIntentValue = (value: unknown): value is IntentValue =>
  typeof value === 'string' && (INTENT_VALUES as ReadonlyArray<string>).includes(value);

/** One entry of the homepage routing question. */
export interface IntentRouterCard {
  /** Two-digit ordering label rendered as the card index (01 / 02 / 03). */
  index: string;
  /** Card headline — the buyer's situation, not our capability. */
  title: string;
  /** What the buyer actually holds right now. */
  situation: string;
  /** The commitment we make for this entry. */
  promise: string;
  /** Deliverables the buyer receives. Concrete outputs, not adjectives. */
  outputs: string[];
  /** CTA label. */
  ctaText: string;
  /** CTA target. Cards 01/02 carry the `intent` query parameter. */
  ctaHref: string;
  /** Intent value carried into the RFQ form. */
  intent: IntentValue;
}

/** The whole router module. */
export interface IntentRouterData {
  /** Small label above the question. */
  eyebrow: string;
  /** The routing question. This is the module's single H2. */
  question: string;
  /** One sentence explaining that all three routes lead to the same team. */
  intro: string;
  /** The three entry cards, in order. */
  cards: ReadonlyArray<IntentRouterCard>;
}

export const INTENT_ROUTER: IntentRouterData = {
  eyebrow: 'Start here',
  question: 'What do you have in hand?',
  intro:
    'All three routes are handled by the same engineering team and the same supply network. The entry point only decides how fast we can quote.',
  cards: [
    {
      index: '01',
      title: 'I have a drawing',
      situation: 'A 2D or 3D file, with or without a tolerance table.',
      promise:
        'Manufactured to your drawing, with a DFM review and a material recommendation issued within one business day.',
      outputs: [
        'DFM review notes and manufacturability feedback',
        'Material grade and hardness proposal',
        'Quotation against your drawing, not against a catalogue SKU',
        'Coating and tolerance options with their conditions of use',
        'Lead time confirmed in the quotation',
      ],
      ctaText: 'Send a drawing',
      ctaHref: '/contact?intent=custom',
      intent: 'custom',
    },
    {
      index: '02',
      title: 'I have a worn blade or a sample',
      situation: 'A physical part, no drawing — often a failed or discontinued item.',
      promise:
        'Geometry reverse-engineered from the sample, with the material and heat treatment identified and an upgrade option proposed.',
      outputs: [
        'Reverse-engineered geometry from the worn sample',
        'Material grade and heat-treatment identification',
        'A replica, or an upgraded material and coating proposal',
        'First-article approval before serial production',
      ],
      ctaText: 'Send a worn sample',
      ctaHref: '/contact?intent=reverse-engineering',
      intent: 'reverse-engineering',
    },
    {
      index: '03',
      title: 'I only have the machine model',
      situation: 'A machine type and a failed part, but no clear part number yet.',
      promise:
        'Applicable blade families and common failure modes listed against your machine context, then narrowed to a specification.',
      outputs: [
        'Applicable blade families for your machine context',
        'Common failure modes for that line and the matching corrective action',
        'Compatibility checked against drawing, OEM part number with revision, or physical sample',
        'A quotation against the confirmed specification',
      ],
      ctaText: 'Browse replacement options',
      ctaHref: '/replacement/',
      intent: 'replacement',
    },
  ],
};

/**
 * Human-readable label per intent, shown on the contact form when the buyer
 * arrives through a routed entry. Keeps the routing visible to the user.
 */
export const INTENT_LABELS: Record<IntentValue, string> = {
  custom: 'Custom manufacturing — you have a drawing',
  'reverse-engineering': 'Reverse engineering — you have a worn sample',
  replacement: 'Replacement enquiry — you have a machine model',
  unknown: 'General enquiry — no route selected',
};

/**
 * Build a contact URL that carries the intent. Trailing slash matches the
 * site's `trailingSlash: always` permalink convention.
 */
export const contactHrefWithIntent = (intent: IntentValue): string => `/contact?intent=${intent}`;
