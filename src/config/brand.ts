// Brand artwork metadata.
//
// The header logo is the approved artwork, served as a static WebP from
// /logo/cmk-logo.webp. `scripts/prepare-logo.mjs` derives that file from
// public/logo/custommachineknives_Iogo.png by trimming the screenshot frame
// only — no redraw, no recolour, no re-typeset.
//
// width/height are the intrinsic pixel size of that WebP, used to reserve
// layout space and avoid layout shift.
export const LOGO = {
  src: '/logo/cmk-logo.webp',
  width: 562,
  height: 207,
  alt: 'Custom Machine Knives',
} as const;
