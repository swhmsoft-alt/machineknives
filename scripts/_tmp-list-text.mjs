// Temporary helper: verify the typography attributes of the inline blueprint
// components after the migration.
import { readFileSync } from 'node:fs';

const FILES = [
  'src/components/ui/BladeBlueprint.astro',
  'src/components/ui/SupplierBlueprint.astro',
  'src/components/ui/ProcessFlowDiagram.astro',
];

for (const path of FILES) {
  const src = readFileSync(path, 'utf8');
  const root = /<svg\b[\s\S]*?>/.exec(src)[0];
  console.log(`\n=== ${path} ===`);
  console.log('ROOT:', root.replace(/\s+/g, ' '));
  const re = /<text\b[\s\S]*?>/g;
  let m;
  while ((m = re.exec(src))) {
    const tag = m[0].replace(/\s+/g, ' ');
    const size = /font-size="([\d.]+)"/.exec(tag);
    const ls = /letter-spacing="([^"]+)"/.exec(tag);
    console.log(`  size=${size ? size[1] : '-'}  tracking=${ls ? ls[1] : '-'}`);
  }
}
