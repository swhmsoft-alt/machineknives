# AstroWind Agent Instructions

## Project Overview

AstroWind is a free, open-source website template built with **Astro v7** and **Tailwind CSS v4**. It generates a fully static site optimized for performance, SEO, and accessibility.

**Stack:** Astro v7 | Tailwind CSS v4 | TypeScript 5.9 | MDX | Sharp

## Quick Reference

| Command             | Purpose                                                |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`       | Start dev server at localhost:4321                    |
| `npm run build`     | Production build to `./dist/` (incl. unicode lint)     |
| `npm run preview`   | Preview production build locally                       |
| `npm run check`     | astro check + ESLint + Prettier + Unicode lint         |
| `npm run fix`       | Auto-fix ESLint + Prettier issues                      |
| `npm run fix:unicode` | Repair Windows / PowerShell mojibake in data files   |
| `npm run check:unicode` | Run only the unicode lint                        |

**Node.js requirement:** >= 22.12.0

## Architecture

### Directory Structure

```
src/
  assets/styles/tailwind.css   # Tailwind v4 config (themes, utilities, plugins)
  components/
    common/        # Shared: Image, Metadata, Analytics, ToggleTheme
    ui/            # Primitives: Button, Form, Headline, Timeline, WidgetWrapper
    widgets/       # Page sections: Hero, Features, Pricing, Header, Footer
    blog/          # Blog: SinglePost, List, Pagination, Tags
    CustomStyles.astro  # CSS variables for colors and fonts
  content.config.ts    # Content Collections schema (Astro 5+ location)
  data/post/           # Blog posts (.md, .mdx)
  layouts/             # Layout.astro, PageLayout.astro, MarkdownLayout.astro
  pages/               # File-based routing
  utils/               # blog.ts, images.ts, permalinks.ts, frontmatter.ts
  config.yaml          # Site configuration (loaded as virtual module)
  navigation.ts        # Navigation structure
  types.d.ts           # TypeScript type definitions
vendor/integration/    # Custom Astro integration for config loading
```

### Path Aliases

Use `~/` to import from `src/`:

```typescript
import Image from '~/components/common/Image.astro';
import { SITE } from 'astrowind:config';
```

### Configuration System

Site config lives in `src/config.yaml` and is loaded as a Vite virtual module `astrowind:config` by the custom integration in `vendor/integration/`. Exports: `SITE`, `I18N`, `METADATA`, `APP_BLOG`, `UI`, `ANALYTICS`.

## Tailwind CSS v4

Configuration is CSS-first in `src/assets/styles/tailwind.css`:

- **Theme tokens:** `@theme { --color-primary: var(--aw-color-primary); ... }`
- **Custom utilities:** `@utility bg-page { ... }`
- **Dark mode:** Class-based via `@variant dark (&:where(.dark, .dark *))`
- **Plugins:** `@plugin "@tailwindcss/typography"`
- **Custom variant:** `@custom-variant intersect (&:not([no-intersect]))`

CSS variables for colors/fonts are defined in `src/components/CustomStyles.astro` with light/dark theme variants.

The Vite plugin `@tailwindcss/vite` is configured in `astro.config.ts` (not as an Astro integration).

### Class Merging

Components use `twMerge` from `tailwind-merge` v3 for conditional class composition.

## Content Collections

Defined in `src/content.config.ts` using Astro's Content Layer API with `glob()` loader. Posts are in `src/data/post/` as `.md` or `.mdx` files.

Post frontmatter: `title` (required), `publishDate`, `updateDate`, `draft`, `excerpt`, `image`, `category`, `tags`, `author`, `metadata`.

## Component Patterns

- Props extend interfaces from `~/types`
- Use `class:list` for conditional classes
- Use `twMerge()` when accepting className overrides
- Use named slots for layout composition
- Widget components accept standardized props (see `~/types`)

## Image Handling

`src/components/common/Image.astro` supports:

- Local images via `astro:assets` (optimized by Sharp)
- Remote images via Unpic CDN
- Allowed domains (for providers Unpic can't detect, processed by Sharp): `cdn.pixabay.com`

Hero images use `loading="eager"` and `fetchpriority="high"`.

## Fonts

Fonts are handled by Astro's native **Fonts API**, configured in `astro.config.ts` under the `fonts` key (provider, family, `cssVariable`) and injected via the `<Font />` component in `src/layouts/Layout.astro`. Astro self-hosts, subsets, preloads, and generates metric-adjusted fallbacks. To change the typeface, edit the `fonts` entry and point `--aw-font-*` in `CustomStyles.astro` at the new `cssVariable`.

## Third-party Scripts (Partytown)

`@astrojs/partytown` is wired as an **opt-in** in `astro.config.ts`, gated behind `const hasExternalScripts = false`. Set it to `true` to offload third-party scripts (e.g. Google Analytics via `analytics.vendors.googleAnalytics.partytown`) to a web worker. It is disabled by default so the base template ships no external scripts.

## Content Security Policy

Astro's native CSP is intentionally **not** enabled in this version: it is incompatible with `<ClientRouter />` view transitions (shipped on by default) and would break the arbitrary third-party scripts a template user typically adds. CSP is deferred to AstroWind v2, where the component model (and optional SSR) make it clean and opt-in.

## Verification Checklist

After changes, always verify:

1. `npm run build` succeeds
2. `npm run check` passes (astro check + ESLint + Prettier + Unicode lint)
3. Visual check in browser: homepage, blog, dark mode, mobile menu

## Unicode / Encoding Tooling

The historical pipeline wrote content files through PowerShell on zh-CN Windows, which silently downgrades any character outside GBK to `�?` (U+FFFD + ASCII `?`). Two scripts guard against it:

| Script                          | Purpose                                                                                                  |
| ------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `scripts/check-unicode.mjs`     | CI lint. Scans `src/data/{product,post,glossary}/**/*` for `U+FFFD`, GBK mojibake (`鈥?` `碌` `脳` `鈥`), and digit-gap heuristics (e.g. `100?500`). Wired into `npm run check` and `npm run build`. |
| `scripts/fix-unicode.mjs`       | Idempotent repair. Each rule is a context-anchored `[from, to]` pair (longest first to prevent prefix collisions). Run via `npm run fix:unicode`. The legacy `fix-unicode.cjs` at repo root only covered generator scripts and is now redundant — leave it alone for now. |

When adding new product / post files, ensure they round-trip through `node -e "require('fs').writeFileSync(path, content, 'utf8')"` rather than `Out-File` or `>` so the file stays clean.

## Hard Rules

- **Background color**: full-site background is unique and unified. No section/card may define its own background. Only `bg-page` is permitted. Details in `.agents/skills/styling.md` § "Background Color Discipline".
- **UTF-8 only on Windows**: never write `.md` / `.astro` / `.ts` / `.json` files through PowerShell (`>`, `Out-File`, `Set-Content` without `-Encoding utf8`). On zh-CN Windows the default code page is CP936/GBK, and any character outside GBK's repertoire (`Ø`, `±`, `≤`, `≥`, `–`, `—`, `→`, `µ`, `×`, `°`) gets downgraded to `�?` (U+FFFD + ASCII `?`) and renders as garbage in production. Use Node.js `fs.writeFileSync(path, data, 'utf8')` or any editor that explicitly saves as UTF-8 (no BOM). The `scripts/check-unicode.mjs` lint fails `npm run check` / `npm run build` if any data file contains the signature; `npm run fix:unicode` repairs it.
- **Adding components**: read `.agents/skills/styling.md` and `.clinerules/00-global.md` first. Reuse existing widgets when possible. Never invent custom backgrounds.

## Context Handoff Protocol

The context window is finite. When it fills up, work must be handed over to a
fresh task instead of being truncated or silently lost.

- **Single source of truth for the threshold**: `scripts/context-usage.mjs`
  holds the trigger percentage, the character-to-token weights, the nominal
  byte ceiling, and the context-window resolution logic. This file and
  `.clinerules/` describe the *semantics* only — do not hardcode percentages
  or byte counts anywhere else.
- **Measurement**: `node scripts/context-usage.mjs` prints a JSON report
  (`usedTokens`, `contextWindow`, `percent`, `trigger`, `reliable`, `source`).
  Source priority: **primary = Cline session history** (the script reads the
  live session's token metrics — an authoritative measured value); **secondary =
  agent ledger** `.clinerules/state/context-ledger.jsonl` (git-ignored), appended
  with `--append <kind> --file <path>` or `--append <kind> --chars <n>` — an
  estimate. If neither is available the report says `source: "unknown"` with
  `usedTokens: null` — never report 0 as "safe", and never present an estimate
  as exact.
- **Handoff workflow**: run `/newtask.md` (a Cline workflow in
  `.clinerules/workflows/`). It writes a handoff document to
  `docs/handoff/YYYY-MM-DD-<topic>.md`, archives the ledger with
  `--reset`, and tells the user to start a fresh task with the built-in
  `/newtask` command plus the supplied first-message template.
- **Write the handoff document as UTF-8 without BOM** — via the Cline editor
  tool or Node `fs.writeFileSync(..., 'utf8')`, never through PowerShell
  redirection (`>`, `Out-File`, `Set-Content` without `-Encoding utf8`).
- **Never fake state**: unfinished work must not be reported as done,
  unverified work must be labelled unverified, and `[MISSING SPECIFICATION]` /
  `[MISSING SPEC: ...]` markers must be carried over verbatim.

## Contact Form Inquiry Pipeline (CRITICAL — DO NOT BREAK)

The `/contact/` form posts **directly to FormSubmit (https://formsubmit.co)** as a native
`multipart/form-data` POST — the request goes from the visitor's browser straight to the provider,
and the inquiry arrives in `leo@custommachineknives.com` by email. There is no server-side pipeline
in the request path any more.

### Why native POST and not AJAX

FormSubmit's AJAX endpoint (`/ajax/<email>`) is documented for JSON bodies only — a `fetch()` with
`FormData` silently drops the file bytes. The form therefore MUST NOT intercept `submit` with
`fetch()`. `src/components/ui/Form.astro` only performs **client-side validation** (required
fields, 10 MB total attachment budget) and then lets the browser post the form natively.

### Files in scope

1. **`src/data/_inquiry-form.ts`** — the single source of truth for the site-wide inquiry form. Exactly six fields: `fullName`, `company`, `email`, `phone`, `attachment` (file), `requirements` (textarea), plus the `disclaimer` consent checkbox and the hidden `intent` route marker. Every page that shows an inquiry form renders this same set — do not add or remove fields per page.
2. **`src/components/ui/Form.astro`** — renders the form (FormSubmit control fields `_subject`, `_template`, `_next`, `_url`, `_captcha`, `_honey` honeypot), the `enctype="multipart/form-data"` form, the attachment input, and the success/error status banner. Inputs are laid out two per row.
3. **`src/components/widgets/Contact.astro`** — section wrapper around the form; all props default to `INQUIRY_FORM`.
4. **`src/components/widgets/CustomRfqWorkbench.astro`** — RFQ section on `/custom/`, `/applications/` and category pages; reuses the same unified form (no private form).

### FormSubmit contract

- `action` MUST be `https://formsubmit.co/leo@custommachineknives.com` (the provider requires the recipient address in the action).
- `enctype="multipart/form-data"` is REQUIRED for attachments. Without it the browser sends only the file name and no attachment arrives.
- `_next` MUST be an absolute URL (`https://custommachineknives.com/contact/?sent=1`), not a path — FormSubmit errors out on a path value.
- Total attachment size must stay under **10 MB** (provider hard limit). The client-side check in `Form.astro` blocks oversized submissions.
- `_captcha=false` is set intentionally: the reCAPTCHA interstitial swallows uploaded files on the pre-activation path. Spam protection relies on the `_honey` honeypot field instead. If the captcha is ever re-enabled, re-test that attachments still arrive.
- `_template=table` renders the email body as a table.
- The `intent` hidden field (homepage router) is submitted as a normal field and shows up in the email body.

### One-time activation (manual, human step)

FormSubmit holds every submission until the recipient confirms the form. **The first submission triggers
an activation email to `leo@custommachineknives.com`**; the inquiry is only delivered after that link is
clicked. Until then FormSubmit keeps submissions for 30 days (files are not retained). After activation
the provider also issues a random-string alias that can replace the raw email in `action` to hide it
from scrapers.

### Legacy D1 pipeline (retained, no longer on the submission path)

`worker/index.ts` and the `/api/inquiry` endpoint still exist and are still deployed, but no form
posts to them any more. They remain in place as a rollback target; do **not** delete them together
with the `wrangler.toml` invariants below unless the rollback target is intentionally retired.

### Deployment invariants (verified by `npm run deploy:verify`)

- `wrangler.toml` MUST contain `routes = [{ pattern = "custommachineknives.com/api/*", zone_name = "custommachineknives.com" }]`. Without this block, `wrangler deploy` re-deploys the Worker but the route on `custommachineknives.com` is dropped, and `GET /api/inquiry` returns 404. **This is the bug that caused the Oct 9 outage** — do not remove this block.
- `wrangler.toml` MUST contain `[[d1_databases]] binding = "DB" database_id = "52db485c-8c75-4074-917b-2c9c137538de"`.
- The `functions/` directory MUST NOT exist. It was a dead-code trap (a Pages Functions mirror of `worker/index.ts`). When both exist, Cloudflare Pages may route `/api/inquiry` to the Pages Function, which has no D1 binding, producing 500s. It is now deleted; keep it gone.
- D1 table `inquiries` schema MUST match the 11 `bind()` columns in `worker/index.ts`: `full_name, company, email, phone, product_type, quantity, material_spec, requirements, disclaimer, user_agent, ip`.

### Post-deploy verification

After every deploy, run `npm run deploy:verify` (which runs `wrangler deploy` then `node scripts/verify-inquiry-api.mjs`). The script does a `GET https://custommachineknives.com/api/inquiry` and expects HTTP 200 + `{"success":true,"message":"inquiry API is working"}`. Any other response means the route was dropped — restore the `routes` block in `wrangler.toml` and redeploy before customers can submit. Run `npm run verify:inquiry` on its own to re-check the live endpoint at any time (e.g. from a monitoring cron).
