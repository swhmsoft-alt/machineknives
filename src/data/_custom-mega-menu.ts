// src/data/_custom-mega-menu.ts
// ─────────────────────────────────────────────────────────────────────────────
// Content model for the wide "Custom Engineering" mega menu in the top bar.
//
// One source of truth for the panel shown on desktop (hub band + 5 technical
// cards) and for the compact list rendered inside the mobile drawer.
//
// Rules for this file:
//   • Every `href` is an EXISTING site route. Do not invent, rename or
//     rewrite a path here — the mega menu only links to pages that already
//     exist under /custom/.
//   • `description` is a single hard technical sentence (grades, tolerances,
//     temperature, finish) — it is the line an engineer actually scans for.
//   • `icon` is a Tabler (astro-icon) name. Icons are rendered as thin
//     single-colour line icons (stroke-width 1.5) in the Header component.
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Tabler icon names used by this menu.
 *
 * The union is closed on purpose: `astro-icon`'s `name` prop is typed
 * against the generated `virtual:astro-icon` module, so a plain `string`
 * would not type-check. Keep this list in sync with the values below.
 */
export type MegaMenuIcon =
  | 'tabler:settings'
  | 'tabler:line-scan'
  | 'tabler:ruler-measure'
  | 'tabler:atom'
  | 'tabler:layers-subtract'
  | 'tabler:geometry';

/** One clickable entry of the mega menu. */
export interface MegaMenuItem {
  /** Anchor text. Kept short enough to render on a single line. */
  text: string;
  /** Existing site route (absolute path, trailing slash). */
  href: string;
  /** One-line hard technical parameter summary. */
  description: string;
  /** Tabler icon name, rendered as a thin line icon. */
  icon: MegaMenuIcon;
}

/** The whole mega menu: one hub entry + the first-level sub-topic cards. */
export interface MegaMenuData {
  /** Total hub entry (top band of the panel). */
  hub: MegaMenuItem;
  /** The five first-level engineering sub-topics. */
  items: ReadonlyArray<MegaMenuItem>;
}

export const CUSTOM_MEGA_MENU: MegaMenuData = {
  hub: {
    text: 'Custom Engineering Overview',
    href: '/custom/',
    description:
      'End-to-end custom blade manufacturing from sample or CAD to bulk delivery.',
    icon: 'tabler:settings',
  },
  items: [
    {
      text: 'Reverse Engineering',
      href: '/custom/reverse-engineering/',
      description: '3D optical scanning & replication from worn samples or OEM parts.',
      icon: 'tabler:line-scan',
    },
    {
      text: 'Print-to-Part & DFM',
      href: '/custom/print-to-part/',
      description: 'CAD-to-production machining with tolerance & cost optimization.',
      icon: 'tabler:ruler-measure',
    },
    {
      text: 'Materials & Metallurgy',
      href: '/custom/materials-metallurgy/',
      description: 'D2, DC53, M2, Tungsten Carbide & -196°C cryogenic heat treat.',
      icon: 'tabler:atom',
    },
    {
      text: 'Grinding & Coatings',
      href: '/custom/precision-coatings/',
      description: 'Ra 0.1 mirror finish, tight runout & PTFE / DLC coatings.',
      icon: 'tabler:layers-subtract',
    },
    {
      text: 'Complex Geometries',
      href: '/custom/blade-geometries/',
      description: 'Custom serrated, perforating & multi-hole granulator knives.',
      icon: 'tabler:geometry',
    },
  ],
};
