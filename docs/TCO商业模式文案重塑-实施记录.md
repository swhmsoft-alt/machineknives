# TCO 商业模式文案重塑 — 实施记录

**来源规范：** `docs/重塑TCO商业模式文案（替换掉不切实际的跨国上门回收修磨方案）.md`

**目的：** 将首页 TCO 板块与 FAQ 中「跨国上门回收修磨」的不切实际方案，重塑为
【按单采购 → 材质升级降本 → 锁价分批备库】的三级阶梯商业模式，保持「工程驱动、降低综合停机成本」的高端定位。

**执行日期：** 2026-12-05

---

## 1. 改动清单

### 1.1 `src/pages/index.astro` — TCO Framework 板块（`id="tco"`）

| 位置 | 旧文案 | 新文案 |
|---|---|---|
| Eyebrow | `Total Cost of Ownership` | 不变 |
| H2 | `The cheapest blade is rarely the lowest cost per cut` | 不变 |
| Subhead | Three pricing schemes we see in the field. Pick the one that matches how your operation measures downtime. | Three procurement models tailored to your production volume and downtime cost. Choose the structure that maximizes your line uptime. |

#### 卡片 1 — Scheme A

| 字段 | 旧 | 新 |
|---|---|---|
| Title | Scheme A — Piece price | Scheme A — Standard Spot Order |
| Summary | Fixed price per blade. Re-sharpening and freight are not included. | Fixed unit price per batch for standard SKUs or initial custom trial runs. |
| Best for | low-volume production, prototype runs, spare-parts inventory. | low-volume runs, prototype validation, and emergency spare parts. |
| 第二条标签 | `Risk:` | `Trade-off:` |
| 第二条正文 | unit price looks attractive but lifetime cost per cut is hidden. | lowest upfront commitment, but higher unit cost and standard production lead times. |
| Verdict | use only when downtime cost is low and material is uniform. | ideal for initial supplier qualification and testing. |

#### 卡片 2 — Scheme B（保留 `Most common` 徽标与 `border-2 border-primary`）

| 字段 | 旧 | 新 |
|---|---|---|
| Title | Scheme B — Re-sharpening included | Scheme B — Performance Upgrade Program |
| Summary | Unit price covers 3–5 re-grind cycles. We collect, regrind, certify, return. | Application-engineered grade and PVD coating upgrades to extend blade life by 2×–5×. |
| Best for | continuous converting lines, 24/7 packaging operations. | high-speed converting lines and abrasive materials causing frequent blade changes. |
| 第二条标签 | `Risk:` | `Trade-off:` |
| 第二条正文 | requires disciplined blade rotation; logistics cadence matters. | 15%–30% higher blade price upfront, offset by drastically fewer line stoppages. |
| Verdict | lowest cost-per-cut in 80% of cases we have measured. | delivers the lowest cost-per-cut in 80% of high-wear operations. |

#### 卡片 3 — Scheme C

| 字段 | 旧 | 新 |
|---|---|---|
| Title | Scheme C — Managed blade pool | Scheme C — Blanket Order &amp; Scheduled Release |
| Summary | Monthly fee covers a blade pool on-site, scheduled regrinds, and lifetime replacement. | Annual volume pricing locked in with scheduled quarterly dispatches and safety buffer stock. |
| Best for | multi-site operations, customers without blade-management staff. | 24/7 continuous plants with predictable monthly blade consumption. |
| 第二条标签 | `Risk:` | `Trade-off:` |
| 第二条正文 | contract terms must clearly cap re-sharp cycle count. | requires a 6-to-12-month forecast commitment; eliminates price spikes and lead-time delays. |
| Verdict | best when downtime cost exceeds USD 5 000 per hour. | best when unplanned line downtime costs exceed USD 5 000 per hour. |

#### 底部 Callout Bar

- 旧：…an alternative to per-piece pricing, Custom Machine Knives's **re-sharpening-included model** usually lands 30–45% lower cost-per-cut once downtime is priced in. … with your volumes, shift pattern and material mix.
- 新：…moving to an **application-engineered grade and PVD coating specification** usually cuts 30–45% off the total cost per cut once downtime is priced in. … with your blade specification, line speed, shift pattern and material mix.

### 1.2 `src/pages/index.astro` — FAQ 修磨问答

- 旧标题：`Do you offer re-sharpening service?`
- 新标题：`How can we reduce our local re-sharpening frequency?`
- 新解答要点：钢材升级（DC53 / M2 HSS / 硬质合金衬条）＋ 刃口几何修正（hone 半径、clearance 角）＋ PVD 涂层（CrN / DLC），成倍（2×–5×）延长本地修磨间隔；引导提供磨损刀 + 线速 + 基材组合，输出升级方案与 cost-per-cut 对比。

### 1.3 全站口径对齐

| 文件 | 位置 | 改动要点 |
|---|---|---|
| `src/pages/solutions.astro` | FAQ「典型交期」 | `Re-sharpening and recoating: 5–10 business days.` → `Return-and-regrind of blades originally supplied by us: 5–10 business days.` |
| `src/pages/solutions.astro` | FAQ「Do you offer re-sharpening and recoating?」 | 限定为「我方原供刀具」；补充「修磨频次是瓶颈时优先升级而非增加修磨周期」的路径（材质 / hone / clearance / CrN / DLC）与 cost-per-cut 对比 |
| `src/data/services-capabilities.ts` | `Re-sharpening & Re-grinding` | 增加一句：当修磨频次为瓶颈时，优先通过材质 / 几何 / PVD 升级降低频次，而非追加修磨周期 |
| `src/pages/industries/index.astro` | Step 6「Logistics, regrind and after-sales support」 | 限定返厂重磨仅适用于我方原供刀具；补充「材质或涂层升级可进一步减少重磨次数」 |

---

## 2. 不变量（硬性要求落实）

- ✅ HTML 标签结构未变：`section` / `article` / `h3` / `p` / `ul` / `li` / `strong` 层级与数量完全一致。
- ✅ Tailwind 类名未变（含 `border-2 border-primary`、`Most common` 徽标容器）。
- ✅ 链接与路由未变：`href="/contact"`、`id="tco"`、`id="cases"` 全部保留。
- ✅ 栅格与排版未变：`grid gap-6 md:grid-cols-3`、`max-w-3xl mx-auto mb-10` 等原样保留。
- ✅ `src/data/post/**` 未改动（修磨技术文章属独立技术内容，与商业模式文案无关）。

---

## 3. 影响文件

- `src/pages/index.astro`
- `src/pages/solutions.astro`
- `src/pages/industries/index.astro`
- `src/data/services-capabilities.ts`
- `docs/TCO商业模式文案重塑-实施记录.md`（本文件）

---

## 4. 验证

- `node scripts/check-unicode.mjs` → `✓ Unicode check passed — no mojibake detected in src/{data,pages}/**`
- `npm run build` → ✅ 成功。`531 page(s) built`，postbuild / build-llms-full / build-okf / `audit-schema-strict`（`✅ CI 审计通过 (STRICT MODE)`，Product 实体 82、越权 0）/ frontmatter lint（通过，150 条历史 warning 与本次无关）/ unicode lint 全部通过。
  - 注：前两次构建报 `EPIPE / The service was stopped`，系 Cline 终端集成在命令返回时杀掉前台 esbuild 子进程所致，与代码无关；改为 `wmic process call create` 脱离终端运行后正常。
- `astro check` → 3 errors，全部为**既有历史问题**，与本次改动无关：
  - `src/pages/blog/[category]/[slug].astro:35` — `Cannot find module '~/utils/seo-cta'`
  - `worker/index.ts:209` / `:47` — `Cannot find name 'ExportedHandler' / 'Fetcher'`（Cloudflare 全局类型未注入）
- `eslint`（本次改动的 4 个文件）→ ✅ 无输出，通过。
- `prettier --check`（本次改动的 4 个文件）→ `services-capabilities.ts` 通过；3 个 `.astro` 文件报 warn，经与 `git show HEAD:` 原始版本对照，**`.astro` 文件在改动前即不符合 Prettier 格式**（对照文件 `src/pages/about.astro` 同样报 warn），属项目既有状态，非本次引入。
  - 附带修复：`src/data/services-capabilities.ts` 工作副本原为 CRLF 行尾（违反 `.gitattributes` 的 `* text=auto eol=lf`），已统一为 LF，现通过 Prettier 检查。

---

## 5. 遗留风险与人工确认点

- **USD 5 000 → USD 5,000 千分位差异**：文档规范写作 `USD 5,000 per hour`，站内既有排版使用空格千分位 `USD 5 000`。为保持站内排版一致性保留 `USD 5 000`。
- **2×–5× 与 15%–30% 表述**：按规范原文直译，未附加未经数据支撑的来源声明。
- **首页 FAQ 不再宣称提供修磨服务**；`/solutions` 与 `/services` 仍保留「我方原供刀具返厂重磨」能力，两者已通过限定语衔接，不构成承诺冲突。
