// scripts/p0-audit.mjs
// ─────────────────────────────────────────────────────────────────────────────
// P0 合规扫描器 —— 依据 docs/03-合规词替换清单.md 的 A 章规则与 C/D 章口径，
// 对 src/ 全量文件做命中扫描，生成 docs/04-P0全站扫描明细.md。
//
// 用法：node scripts/p0-audit.mjs
//
// 规则来源：docs/03-合规词替换清单.md
//   A1 in-house / A2 our factory / A5 ISO 年份 / A7 运营年限 /
//   A8 授权暗示 / A11 现货交期 / BRAND 第三方品牌 / CAPACITY 规模数字
//
// 只读脚本：仅生成 Markdown 报告，不修改任何源文件。
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exts = new Set(['.astro', '.ts', '.md', '.mdx', '.yaml', '.yml', '.json']);

const PATTERNS = [
  ['A1_inhouse', /in-house|manufactured in house|Made in-house/gi],
  ['A2_factory', /our factory|our plant|our workshop|our own factory|our own production|our machinists|our grinding team|we manufacture everything/gi],
  ['A5_iso', /ISO 9001[^\n]{0,60}(since|1998|2001|2015)|certified since|since 1998|since 2001/gi],
  ['A7_years', /25\+ years|Twenty-five years|25\+ Years|since 1998|since 2001/gi],
  ['A8_auth', /Authorized|Authorised|Genuine OEM|official supplier|official distributor/gi],
  ['A11_stock', /In Stock|Ready to ship|in stock|held in stock|stocked sizes|No MOQ|ship in 5|2-3 Weeks/gi],
  ['BRAND', /Kampf|Tidland|Bielomatik|Dienes|Ishida|Multivac|Ulma|Cumberland|Herbold|Bedford|Maxwell|Dornier|Windm(ö|oe)ller|\bAtlas\b|\bRapid\b/gi],
  ['CAPACITY', /120K|600\+ Standard|600\+ standard|40\+ countries|40\+ Countries|Cpk|99%|0\.4%/gi],
];

function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'node_modules' || e.name === 'dist' || e.name === '.astro') continue;
      walk(p, acc);
    } else if (exts.has(path.extname(e.name))) {
      acc.push(p);
    }
  }
  return acc;
}

const files = walk(path.join(root, 'src'), []);
const rows = [];
const detail = [];
for (const f of files) {
  const rel = path.relative(root, f).replace(/\\/g, '/');
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  for (const [key, re] of PATTERNS) {
    let hits = 0;
    lines.forEach((line, i) => {
      re.lastIndex = 0;
      const m = line.match(re);
      if (m) {
        hits += m.length;
        detail.push({ key, rel, line: i + 1, text: line.trim().slice(0, 220) });
      }
    });
    if (hits > 0) rows.push({ key, rel, hits });
  }
}

const out = [];
out.push('# P0 全站扫描明细');
out.push('');
out.push(`扫描文件数：${files.length}；命中行：${detail.length}`);
out.push('');
out.push('## 汇总（按规则 × 文件）');
out.push('');
out.push('| 规则 | 文件 | 命中数 |');
out.push('|---|---|---|');
for (const r of rows.sort((a, b) => a.key.localeCompare(b.key) || a.rel.localeCompare(b.rel))) {
  out.push(`| ${r.key} | ${r.rel} | ${r.hits} |`);
}
out.push('');
out.push('## 明细');
out.push('');
for (const d of detail) {
  out.push(`- [${d.key}] ${d.rel}:${d.line} — ${d.text}`);
}
fs.writeFileSync(path.join(root, 'docs', '04-P0全站扫描明细.md'), out.join('\n'), 'utf8');
console.log('files=' + files.length + ' hits=' + detail.length + ' rows=' + rows.length);
