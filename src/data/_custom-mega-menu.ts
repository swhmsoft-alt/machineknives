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
    text: 'Custom Blade Guide',
    href: '/custom/',
    description: 'Five chapters on how a custom machine knife is specified, sourced and verified.',
    icon: 'tabler:settings',
  },
  items: [
    {
      text: 'Reverse Engineering',
      href: '/custom/reverse-engineering/',
      description: 'How a worn blade is measured and turned back into a drawing.',
      icon: 'tabler:line-scan',
    },
    {
      text: 'Print-to-Part & DFM',
      href: '/custom/print-to-part/',
      description: 'Which tolerances are functional, and which only raise the price.',
      icon: 'tabler:ruler-measure',
    },
    {
      text: 'Materials & Metallurgy',
      href: '/custom/materials-metallurgy/',
      description: 'Choosing D2, DC53, M2, carbide and cryogenic treatment.',
      icon: 'tabler:atom',
    },
    {
      text: 'Grinding & Coatings',
      href: '/custom/precision-coatings/',
      description: 'Flatness, runout, mirror finish and the PTFE / DLC choice.',
      icon: 'tabler:layers-subtract',
    },
    {
      text: 'Complex Geometries',
      href: '/custom/blade-geometries/',
      description: 'Specifying tooth pitch, perforation and rotor knife sets.',
      icon: 'tabler:geometry',
    },
  ],
};
