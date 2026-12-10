import fs from 'node:fs';
const pages = [
  'paper-cutting',
  'metalworking',
  'textile-nonwoven',
  'rubber-tire',
  'wood-garden',
  'leather-cutting',
  'plastic-cutting',
  'food-processing',
  'packaging',
];
for (const p of pages) {
  const c = fs.readFileSync(`dist/products/${p}/index.html`, 'utf8');
  const i = c.indexOf('Blade types in this category');
  const j = c.indexOf('</ul>', i);
  const seg = c.slice(i, j);
  const names = [...seg.matchAll(/<span[^>]*>([^<]+)<\/span>/g)]
    .map((m) => m[1])
    .filter((n) => !/production record|page published under/.test(n));
  const links = [...seg.matchAll(/href="(\/products\/[^"]+)"/g)].map((m) => m[1]);
  const dupNames = names.filter((n, k) => names.indexOf(n) !== k);
  const dupLinks = links.filter((n, k) => links.indexOf(n) !== k);
  console.log(`## ${p}  types=${names.length} links=${links.length}/${new Set(links).size}`);
  console.log(`  ${names.join(' | ')}`);
  if (dupNames.length) console.log(`  !! dup names: ${[...new Set(dupNames)].join(', ')}`);
  if (dupLinks.length) console.log(`  !! dup links: ${[...new Set(dupLinks)].join(', ')}`);
}
