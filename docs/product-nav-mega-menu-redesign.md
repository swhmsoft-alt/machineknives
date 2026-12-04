# Products Mega Menu — Reference-Layout Redesign

## Goal

Restructure the "Products" dropdown in the top navigation into a wide, two-zone
mega panel that mirrors the reference screenshot:

- a wide panel with a caret pointing up at the "Products" nav item,
- **left zone** — "Blades By Shape": a 2 × 4 grid of product cards, each with a
  geometric line-art glyph, a bold title and a one-line technical spec, followed
  by a blue "Custom OEM →" call to action,
- **right zone** — "Blades By Industry": a two-column list of line-icon entries,
  separated from the left zone by a vertical hairline, with an "All Industries →"
  link at the bottom.

## Constraints

| Rule                                       | Implementation                                                                                                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only existing routes may be linked         | `buildCategoryHref()` for the five catalogue categories, `getPermalink()` for `/custom/`, `/products/`, `/industries/`                              |
| Entries without a route stay non-clickable | Rendered as `<span class="… is-plain" aria-disabled="true">` — never `href="#"`                                                                     |
| No new pages / routes                      | This change adds no URLs                                                                                                                            |
| Background discipline                      | Panel and cards use `var(--aw-color-bg-page)` / transparent surfaces, hairline `--aw-color-rule` borders and shadows. No `bg-slate-*` / `bg-gray-*` |
| Dark mode                                  | All colours come from `--aw-color-*` tokens, which flip under `.dark` automatically                                                                 |
| Data–view separation                       | All copy, specs, icons and glyph keys live in `src/data/_product-nav.ts`; `Header.astro` only renders them                                          |

## Files

| File                                     | Change                                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `src/data/_product-nav.ts`               | Extended with `spec`, `glyph`, `icon`, `kind`, `cta` and `viewAll` fields. Added `ShapeGlyph` and `ProductNavIcon` types.       |
| `src/components/ui/BladeGlyph.astro`     | **New.** Renders the geometric line-art glyph for a `ShapeGlyph` key. `currentColor` stroke, so the card recolours it on hover. |
| `src/components/widgets/Header.astro`    | Desktop panel rebuilt; `mega-trigger` class reused for open/close; runtime caret alignment added.                               |
| `docs/product-nav-mega-menu-redesign.md` | This document.                                                                                                                  |

`src/navigation.ts` is **unchanged** — the panel reads its content from the data
module.

## Data model

```ts
interface ProductNavEntry {
  text: string;
  href?: string; // absent → non-clickable
  spec?: string; // one-line parameter summary
  glyph?: ShapeGlyph; // shape cards
  icon?: ProductNavIcon; // industry list
}

interface ProductNavGroup {
  kind: 'shape' | 'industry';
  label: string;
  entries: ProductNavEntry[];
  cta?: { text: string; href: string; icon: ProductNavIcon };
  viewAll?: { text: string; href: string };
}
```

`ProductNavIcon` is a closed union of Tabler icon names — `astro-icon` types its
`name` prop against the generated `virtual:astro-icon` module, so a bare
`string` would not type-check. Every name in the union is verified to exist in
`@iconify-json/tabler`.

## Layout

```
.product-nav-menu          absolute, spans .header-inner (max-w-7xl)
  .product-nav-caret       rotated square, offset by --product-caret-x
  .product-nav-inner       grid: 1.55fr | 1fr, max-width 73rem
    section[data-kind=shape]
      .product-nav-cards   grid: repeat(4, 1fr) → 4 × 2 = 8 cards
      .product-nav-cta     blue "Custom OEM →"
      .product-nav-viewall "All Products →"
    section[data-kind=industry]
      .product-nav-list    grid: repeat(2, 1fr) → 13 entries
      .product-nav-viewall "All Industries →"
```

### Caret alignment

The panel spans the full header width, so the caret cannot be positioned by a
static CSS offset — it has to track the "Products" nav item, which moves with
the viewport width and the active language. `alignProductCaret()` in the header
script measures the nav anchor against `.header-inner` and writes
`--product-caret-x` (a percentage) onto the panel. It re-runs on `resize`,
`load` and `astro:page-load` (the header persists across view transitions).

Note: `offsetParent` cannot be used as the reference frame — the panel is
`display: none` while the header is closed and therefore has no offset parent.

## Interactive behaviour

- Open on hover, on `focusin`, and on the chevron toggle button (all handled by
  the existing `.mega-trigger` script; the Products item simply joins that
  class now).
- Close on `Escape`, on focus leaving the trigger, and 180 ms after the pointer
  leaves.
- Clicking a link blurs it so the panel closes across the view transition.

## Verification

| Check                                   | Result                                                                                                      |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `npm run build`                         | 531 pages built, no errors                                                                                  |
| `npx eslint` on the three touched files | clean                                                                                                       |
| `npx prettier --check`                  | clean                                                                                                       |
| Desktop (1440 px)                       | 8 shape cards in a 4 × 2 grid, CTA, 13 industry entries in 2 columns, caret centred on the "Products" label |
| Dark mode                               | Panel background, card borders, glyphs and body copy all flip via tokens                                    |
| Mobile (< 768 px)                       | Desktop panel hidden; drawer keeps the stacked groups, now with spec subtitles and industry icons           |
| Non-clickable entries                   | 16 `<span class="is-plain">` elements, 0 of them carrying an `href`                                         |
