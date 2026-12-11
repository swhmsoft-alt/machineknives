// Temporary, single-purpose migration script (deleted right after the run).
// Task: normalise the drafting typography of the inline CAD blueprint SVG
// components onto the site typeface (Inter, exposed as --font-inter) and into
// em-based tracking, so the sheet keeps the technical feel without a
// monospace stack.
//
// Scope is deliberately narrow:
//   1. every literal `font-family="ui-monospace, monospace"` occurrence in the
//      three inline blueprint components is removed (both the standalone
//      attribute line and the inline attribute inside a <text> tag);
//   2. px letter-spacing values on <text> are converted to the equivalent em
//      value for their font-size, so tracking stays proportional to type size;
//   3. the root <svg> of each component gains one inline style that declares
//      the inherited font stack plus the drafting typography (tabular figures,
//      medium weight, wide tracking).
//
// Nothing else in the files is touched. Counts are verified before writing.

import { readFileSync, writeFileSync } from 'node:fs';

const ATTR = 'font-family="ui-monospace, monospace"';

const STYLE =
  'style="font-family: var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif; font-variant-numeric: tabular-nums; font-weight: 500; letter-spacing: 0.05em;"';

/** Convert the px tracking of a <text> tag into the equivalent em value. */
function toEmTracking(src) {
  return src.replace(/<text\b[^>]*>/g, (tag) => {
    if (!tag.includes('letter-spacing=')) return tag;
    const size = /font-size="([\d.]+)"/.exec(tag);
    const spacing = /letter-spacing="([\d.]+)"/.exec(tag);
    if (!size || !spacing) return tag;
    const px = Number(spacing[1]);
    if (!Number.isFinite(px) || px === 0) return tag;
    const em = (px / Number(size[1])).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    return tag.replace(spacing[0], `letter-spacing="${em}em"`);
  });
}

const FILES = [
  {
    path: 'src/components/ui/BladeBlueprint.astro',
    anchor:
      '  viewBox="0 0 320 200"\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"',
    replacement:
      '  viewBox="0 0 320 200"\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"\n' +
      '  ' +
      STYLE,
  },
  {
    path: 'src/components/ui/SupplierBlueprint.astro',
    anchor:
      '  viewBox="0 0 320 200"\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"',
    replacement:
      '  viewBox="0 0 320 200"\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"\n' +
      '  ' +
      STYLE,
  },
  {
    path: 'src/components/ui/ProcessFlowDiagram.astro',
    anchor:
      '  viewBox={`0 0 ${SHEET_W} ${sheetH}`}\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"',
    replacement:
      '  viewBox={`0 0 ${SHEET_W} ${sheetH}`}\n  fill="none"\n  xmlns="http://www.w3.org/2000/svg"\n' +
      '  ' +
      STYLE,
  },
];

for (const file of FILES) {
  const before = readFileSync(file.path, 'utf8');
  const found = before.split(ATTR).length - 1;

  // 1. remove the attribute when it sits alone on its own line
  const withoutStandalone = before
    .split('\n')
    .filter((line) => line.trim() !== ATTR)
    .join('\n');

  // 2. remove the attribute when it is inline inside a tag
  const withoutInline = withoutStandalone.split(' ' + ATTR).join('');

  const left = withoutInline.split(ATTR).length - 1;
  if (left !== 0) {
    throw new Error(`${file.path}: ${left} occurrence(s) left unremoved`);
  }

  // 3. convert px tracking on <text> into em, so it scales with the type size
  const tracked = toEmTracking(withoutInline);

  // 4. normalise the root <svg> font stack (idempotent: replace if present)
  let after = tracked;
  if (after.includes('style="font-family: var(--font-inter)')) {
    after = after.replace(
      /style="font-family: var\(--font-inter\)[^"]*"/,
      STYLE.replace(/\$/g, '$$$$')
    );
  } else {
    if (!after.includes(file.anchor)) {
      throw new Error(`${file.path}: root <svg> anchor not found`);
    }
    after = after.replace(file.anchor, file.replacement);
  }

  writeFileSync(file.path, after, 'utf8');
  console.log(`${file.path}: removed ${found} font-family attribute(s), tracking normalised`);
}
