# SEO / GEO 架构蓝图 —— Custom 与 Replacement 双商业主题重组

> **文档类型**：只读审计蓝图（Read-only Blueprint）
> **状态**：待人工审核（Draft for Human Review）
> **生成日期**：2026-12-05
> **审计范围**：`custommachineknives.com`（Astro 7 + Tailwind v4 SSG 站点）
> **代码变更**：无。本文档生成过程中未修改任何源码、配置、路由、页面、组件或既有文档。
> **参考文档**：`docs/` 下已有 7 份蓝图仅作参考，本文档不覆盖、不修改它们。

---

## 0. 阅读约定

### 0.1 证据等级标记

本文档全篇使用以下四类标记，任何一句话都可追溯到它的等级：

| 标记 | 含义 | 可否直接写入网站正文 |
|---|---|---|
| `CONFIRMED` | 已确认事实——由本次审计直接读取的源码 / 配置 / 数据文件证实（代码级事实） | 可 |
| `AUDIT FINDING` | 审计发现——对现有页面的结构性观察（重复、冲突、缺口、阻断），不含搜索表现推断 | 仅可作为改版依据，不可作为对外声明 |
| `RECOMMENDATION` | 建议——本文档提出的行动方案，尚未获批、未实施 | 否 |
| `NEEDS HUMAN` | 待人工确认——需要业务方提供证据或做决策的事项 | 否 |

### 0.2 事实纪律（贯穿全文的硬约束）

1. **不得把未经 GSC / GA4 验证的搜索表现写成事实。** 本次审计**没有**接入 GSC、GA4 或任何排名数据源，因此文档中**不出现**任何 "这个词有 10K 搜索量"、"这个页面排名在第 3 位"、"这个页面带来了 X% 流量" 之类的表述。所有关键词映射均标注为**推断意图**，需用 GSC 验证后才能升级为事实。
2. **不得虚构供应商能力与产品兼容性。** 凡涉及"能做某机器的替换刀""兼容某品牌机器""备有某型号库存"的表述，一律标 `NEEDS HUMAN` 并要求提供零件号、图纸或实物证据。
3. **供应链数字与能力声明在取得证明前不得作为网站确定性事实。** 本文档第 8 节列出全部冲突项，处理方式统一为 `UNVERIFIED`。
4. **未取得证明的声明不删除、不改写，只做标注。** 本文档不擅自修改任何现有文案措辞。

### 0.3 操作建议词典

| 代码 | 定义 |
|---|---|
| `KEEP` | 保留 URL 与定位，做最小必要修订（标题 / 内链 / 表述精度） |
| `REVISE` | 保留 URL，重写定位与内容，使其在目标主题下唯一 |
| `MERGE` | 内容合并进另一页并保留原 URL（避免 301 风险），或原 URL 转为极薄页 |
| `REDIRECT` | 建议 301 到目标 URL（**必须逐页论证，不做批量 301**） |
| `NOINDEX` | 保留 URL 但退出索引（用于重复页 / 内部落地页） |
| `NEW` | 建议新建页面（本文档中一律标 `PROPOSED`，未创建） |
| `REVIEW` | 需业务决策后才能定动作，本文档不预设结论 |

---

## 1. 执行摘要

### 1.1 结论（`AUDIT FINDING`）

站点当前的实际形态是：**一个以 Custom 为主诉求的站，携带 5 个分类的成品刀目录、6 个行业页、6 条应用产线与 6 个应用方案页、以及 2 个与 Custom 高度同义的聚合页（`/services/`、`/solutions/`）**。Replacement 意图已经存在于站内 8 处，但**没有独立 Hub、没有被导航收录、没有对应的询盘入口**。

三条结论直接决定了后续所有动作：

**结论 A — Custom 已经是唯一核心，不需要新建平行 Custom Hub。**
`/custom/` 已是一个结构完整的数据驱动集群（Hub + 5 子主题 + 11 规格页 = 17 个 URL），带专属布局（`CustomHubLayout` / `CustomSubtopicLayout` / `CustomEngineeringSpecLayout`）、专属 RFQ 工作台（`CustomRfqWorkbench`）、专属面包屑标签表与 Schema 白名单。`/products/custom/` 已经 301 到 `/custom/`（`src/utils/redirects.ts:133`），历史目录页的入口已收口。**唯一的问题是首页 `/` 的 H1 与 Title 也在讲 Custom，与 `/custom/` 争夺同一意图**（见 §4.1）。

**结论 B — Replacement 是当前最大的结构性缺口，且是真实存在的重复。**
Replacement 相关内容散落在：6 个产品分类页的 `CategoryOemCta` 组件（统一文案「OEM replacement — no drawing required」）、`/products/` Hero 的「Custom reverse-engineered blades」入口、以及 `/custom/reverse-engineering/` 下的 2 个子页（`worn-sample-measurement`、`oem-replacement-knives`）。**同一意图被表达 8 次，却没有 1 个统一入口。** 这是本次重组中唯一"新建 Hub"的充分理由。

**结论 C — 唯一新增 URL 的技术上线门槛是 Schema 白名单。**
`src/lib/schema.ts` 的 `SCHEMA_PERMISSIONS` 目前只注册 5 个前缀（`/products/`、`/services/`、`/industries/`、`/custom/`、`/applications/`）。任何 `/replacement/` 开头的页面在 `validateSchemaGraph()` 中都会落到 `SAFE_FALLBACK_TYPES`，**`Product` / `Offer` / `Service` 实体被硬禁止**，且 `scripts/audit-schema-strict.mjs` 与 `src/lib/schema.ts` 必须同步修改（源码注释明确要求双份真理一致）。**这是 Replacement 上线的 P0 阻断项，不是 P1。**

### 1.2 已确认的既有结构（`CONFIRMED`）

| 维度 | 数量 | 来源 |
|---|---|---|
| 物理路由文件 | 31 | `src/pages/**` 全量枚举 |
| 自定义（Custom）集群 URL | 17（Hub 1 + 子主题 5 + 规格页 11） | `src/data/_custom-cluster.ts`、`src/pages/custom/**` |
| 应用（Applications）集群 URL | 13（Hub 1 + 产线 6 + 方案 6） | `src/data/_applications-cluster.ts`、`src/pages/applications/**` |
| 行业（Industries）URL | 7（Hub 1 + 行业 6） | `src/pages/industries/**` |
| 产品目录 SKU | 35 个 `.md`（其中 1 个属 custom 类目） | `src/data/product/*.md` |
| 一级产品分类 | 6（含 `custom`，其中 `/products/custom/` 为 301） | `src/utils/products.ts:3` |
| 博客文章 | 117 篇 `.md` | `src/data/post/*.md` |
| 博客主题 | 9 个注册主题 + 1 个未注册分类 `engineering` | `src/data/topics.ts`、post frontmatter |
| 静态重定向 | 11 条显式规则（`/blog/2/`…`/blog/9/`、`/blog/topics/`、`/products/custom/`、1 条重复 SKU）+ 逐篇自动枚举的博客迁移规则 | `src/utils/redirects.ts`、`astro.config.ts` redirects |
| Schema 路由白名单前缀 | 5 | `src/lib/schema.ts:14-28` |
| 已有 301 规则 | `/products/custom/` → `/custom/`；`/blog/2/`…`/blog/9/` → `/blog/`；`/blog/topics/` → `/blog/` | `astro.config.ts` redirects |

### 1.3 本文档的核心主张（`RECOMMENDATION`）

0. **首页与 `/custom/` 的词族必须互斥**（方案 A）：首页主攻 `machine knife manufacturer` 等泛品类词并**让出 `custom` 修饰词**；`/custom/` 独占 `custom industrial blades`。同时首页 Title 与 H1 **不得同义重复**。详见 §6.1 / §6.2 G1、G6（决策项 A9）。
1. **一个 query 只能有一个主人。** 消歧不是删除内容，而是让每个词族有唯一归属页面，并在 Title / H1 / metaDescription / 内链锚文本 / Schema / 面包屑六处一次性贯通。
2. `/custom/` = **Custom 唯一核心 Hub**（保留并重组，不新建、不复制）。
3. `/replacement/` = **Replacement 唯一核心 Hub**（`NEW` / `PROPOSED`，本阶段不创建）。
4. Reverse Engineering **留在 `/custom/reverse-engineering/`**（方案 A），URL 不迁移，由 Replacement Hub 单向内链过去。
5. 产品类型（circular / straight / serrated / shear / granulator）是**共享资产**，Custom 与 Replacement 都指向它们，**不为每个产品类型平行造 Custom / Replacement 两套页**。
6. `/services/` 与 `/solutions/` **逐页评估后再定动作**，本阶段一律 `REVIEW`，不预设批量 301。
7. `/applications/` **不再扩张**，有独立商业价值的页面 `KEEP`，与行业页重复的部分进入 `MERGE` 评估。
8. 供应链事实全部 `UNVERIFIED`，在取得证明前不得作为网站确定性事实。
9. Replacement 询盘意图与 RFQ 字段扩展进入后续计划，但 `src/pages/contact.astro` 与 `worker/index.ts` 的**现有字段契约受保护、不得变更**。

---

## 2. 现有 URL 完整审计清单

> 说明：本节保留全部现有 URL 的审计结果。URL 数量大，**产品 SKU 与博客文章按"簇"归并**（同一簇内共享同一套建议与依据），簇内每个 URL 仍单独列出，以便逐条执行。
> 每个条目给出：**主题归属**（CUSTOM / REPLACEMENT / SHARED / SUPPORT / TAXONOMY）与**操作建议**。

### 2.1 顶层页面（11 项）

| # | URL | 现 Title / H1 | 主题归属 | 操作建议 | 依据（`AUDIT FINDING`） |
|---|---|---|---|---|---|
| 1 | `/` | `Custom Machine Knives \| Industrial Blades Manufacturer` / H1「Custom Industrial Machine Knives & Blades」 | CUSTOM（主） | `REVISE` | 首页 H1/Title 与 `/custom/` Hub 争夺同一「custom industrial blades」意图；首页同时承担品牌落地页与 Custom 落地页两种角色 |
| 2 | `/about/` | `About Custom Machine Knives` | SUPPORT | `KEEP` | 品牌信任页；含成立年份等冲突数字（见 §8），本轮只核验不改结构 |
| 3 | `/contact/` | `Contact` | SUPPORT（转化入口） | `KEEP` | 唯一主转化页；表单字段契约受保护（见 §7.4） |
| 4 | `/quality/` | `Quality & Certifications` | SUPPORT（信任） | `KEEP` | 认证与检测背书页；被 Custom 与 Replacement 双簇共同引用 |
| 5 | `/services/` | `Custom Blade Manufacturing Services` / 「Custom Machine Knife Manufacturing Services」 | CUSTOM | `REVIEW` | 与 `/custom/` 高度同义（同讲自有厂房 / 真空炉 / CNC 磨床 / PVD / CMM）；同时是 `/services#maintenance` 锚点来源；**不预设 301** |
| 6 | `/solutions/` | `Industry Solutions` / 「Industrial Cutting Solutions by Application」 | SUPPORT | `REVIEW` | 与 `/industries/`、`/applications/` 三方重叠；是 `/solutions#materials` 锚点来源；**不预设 301** |
| 7 | `/products/` | `Products` / 产品总览 | SHARED（产品类型轴） | `KEEP` | 5 个已发布一级分类 + 1 个 301；Hero 含「Custom reverse-engineered blades」入口指向 Custom 簇 |
| 8 | `/blog/` | `Blog` | TAXONOMY | `KEEP` | 117 篇文章的根入口 |
| 9 | `/lp/quote/` | 落地页 | SUPPORT（转化） | `NOINDEX`（现状已如此） | `astro.config.ts` 的 `noindexLandingPaths = ['/lp/']` 已将其排除出 sitemap 且 meta 为 `noindex, nofollow` |
| 10 | `/admin/images/` | 内容管理辅助页 | SUPPORT（内部） | `NOINDEX` | 内部工具页，不应进入索引 |
| 11 | `/404` `/privacy/` `/terms/` `/rss.xml` | — | SUPPORT | `KEEP` | 基础页面，无商业主题归属 |

### 2.2 Custom 集群（17 项）—— 主题归属：CUSTOM（核心）

| # | URL | 页面定位（数据层） | 操作建议 |
|---|---|---|---|
| 12 | `/custom/` | Hub。H1「Custom Industrial Blades & Machine Knives」，eyebrow「Custom Manufacturing」，含 2 条 engagement path + failure matrix + `CustomRfqWorkbench` | `KEEP`（唯一核心 Hub，不新建、不复制） |
| 13 | `/custom/reverse-engineering/` | Sub-topic 01「Reverse Engineering from Worn Samples」 | `KEEP`（**方案 A：URL 不迁移**） |
| 14 | `/custom/print-to-part/` | Sub-topic 02「Print-to-Part & DFM Engineering」 | `KEEP` |
| 15 | `/custom/materials-metallurgy/` | Sub-topic 03（材料与冶金） | `KEEP` |
| 16 | `/custom/precision-coatings/` | Sub-topic 04「Precision Grinding, Tolerance & Coatings」 | `KEEP` |
| 17 | `/custom/blade-geometries/` | Sub-topic 05「Non-Standard Geometry & Structural Design」 | `KEEP` |
| 18 | `/custom/reverse-engineering/worn-sample-measurement/` | 「Worn Sample Measurement & Tolerance Restoration」 | `KEEP` |
| 19 | `/custom/reverse-engineering/oem-replacement-knives/` | 「OEM Replacement Blades — 1:1 Drop-In Replacements」 | `KEEP` + `REVISE`：URL 留在 Custom 簇内，**页面需显式声明其 Replacement 下游入口身份并补齐 Replacement 询盘入口** |
| 20 | `/custom/print-to-part/dfm-tolerance-optimization/` | 「DFM & Tolerance Optimization for Custom Blades」 | `KEEP` |
| 21 | `/custom/print-to-part/prototype-to-production/` | 「Prototype to Production — 1 to 5 Pieces and Batch Ramp-Up」 | `KEEP` |
| 22 | `/custom/materials-metallurgy/d2-vs-dc53-vs-m2/` | 「D2 vs DC53 vs M2 — Chipping and Wear Countermeasures」 | `KEEP` |
| 23 | `/custom/materials-metallurgy/tungsten-carbide-blades/` | 「Tungsten Carbide Blades for Extreme Wear Duty」 | `KEEP` |
| 24 | `/custom/materials-metallurgy/cryogenic-heat-treatment/` | 「Cryogenic Heat Treatment — Vacuum Quench & -196 °C Standard」 | `KEEP` |
| 25 | `/custom/precision-coatings/ptfe-non-stick-blades/` | 「PTFE Non-Stick & DLC Coatings for Film and Adhesive Duty」 | `KEEP` |
| 26 | `/custom/precision-coatings/mirror-finish-burr-free/` | 「Mirror Finish, Zero Burr — Ra 0.1 Grind & Runout Control」 | `KEEP` |
| 27 | `/custom/blade-geometries/serrated-toothed-knives/` | 「Serrated, Perforating & Heat-Seal Tooth Geometry」 | `KEEP` |
| 28 | `/custom/blade-geometries/heavy-duty-granulator-rotors/` | 「Heavy-Duty Granulator Rotors & Multi-Position Knife Sets」 | `KEEP` |

**Custom 簇附带观察（`AUDIT FINDING`）**
- 5 个子主题的 `interest` 字段中**无 Replacement 取值**（现有为 Reverse-Engineering / Print-to-Part / Coating & Precision Grind 等）。RFQ 工作台当前无法表达 Replacement 意图。
- `/custom/` 的面包屑标签为 `Custom Engineering`（`src/utils/breadcrumb.ts:57`），与导航标签一致——**修改时必须同步**，否则可见面包屑、JSON-LD `BreadcrumbList` 与菜单项三者会不一致。
- `/products/custom/` 已 301 到 `/custom/`，**历史 URL 已收口，无遗留 Custom 迁移债**。

### 2.3 Products 集群（6 个分类页 + 35 个 SKU）

**分类页（`CONFIRMED`，含实际已发布 SKU 数）**

| # | URL | 主题归属 | 操作建议 | 依据 |
|---|---|---|---|---|
| 29 | `/products/` | SHARED | `KEEP` | 产品类型轴的根；两个商业主题共用 |
| 30 | `/products/circular/` | SHARED | `KEEP` | 9 个已发布 SKU |
| 31 | `/products/straight/` | SHARED | `KEEP` | 6 个已发布 SKU |
| 32 | `/products/serrated/` | SHARED | `KEEP` | 9 个已发布 SKU |
| 33 | `/products/shear/` | SHARED | `KEEP` | 4 个已发布 SKU |
| 34 | `/products/granulator/` | SHARED | `KEEP` | 6 个已发布 SKU |
| 35 | `/products/custom/` | — | `REDIRECT`（**已实施**） | `src/utils/redirects.ts:133` 已 301 到 `/custom/`；不列为待办 |

**SKU 明细（35 项，全部 `draft: false`；主题归属 SHARED；操作建议统一 `KEEP` + `REVISE`，即补 Replacement 入口与 OEM 对照信息）**

| # | URL | 分类 |
|---|---|---|
| 36 | `/products/circular/circular-blade-100-film/` | circular |
| 37 | `/products/circular/circular-blade-150-paper/` | circular |
| 38 | `/products/circular/circular-blade-300-heavy/` | circular |
| 39 | `/products/circular/circular-blade-bottom-anvil-kampf/` | circular |
| 40 | `/products/circular/circular-blade-carbide-tipped-450/` | circular |
| 41 | `/products/circular/circular-blade-centre-slitter-bielomatik/` | circular |
| 42 | `/products/circular/circular-blade-dished-cup-corrugated/` | circular |
| 43 | `/products/circular/circular-blade-pneumatic-tidland/` | circular |
| 44 | `/products/circular/slitter-blade/` | circular |
| 45 | `/products/straight/bed-knife-tissue/` | straight |
| 46 | `/products/straight/straight-blade-600x80-regrindable/` | straight |
| 47 | `/products/straight/straight-blade-bed-knife-1000mm/` | straight |
| 48 | `/products/straight/straight-blade-converting-300x80/` | straight |
| 49 | `/products/straight/straight-blade-doctor-flexo/` | straight |
| 50 | `/products/straight/straight-blade-scraper-corrugated/` | straight |
| 51 | `/products/granulator/granulator-bed-knife-200x50/` | granulator |
| 52 | `/products/granulator/granulator-rotor-carbide-tipped/` | granulator |
| 53 | `/products/granulator/granulator-rotor-knife-150x40/` | granulator |
| 54 | `/products/granulator/granulator-rotor-knife-200x40/` | granulator |
| 55 | `/products/granulator/granulator-rotor-knife-300x60/` | granulator |
| 56 | `/products/granulator/granulator-rotor-knife-shock-resistant/` | granulator |
| 57 | `/products/serrated/serrated-blade-hook-8tpi-heavy/` | serrated |
| 58 | `/products/serrated/serrated-blade-hook-tooth-16tpi/` | serrated |
| 59 | `/products/serrated/serrated-blade-perforation-24tpi/` | serrated |
| 60 | `/products/serrated/serrated-blade-quad-cutter-12tpi/` | serrated |
| 61 | `/products/serrated/serrated-blade-scallop-6tpi/` | serrated |
| 62 | `/products/serrated/serrated-blade-stainless-420-6tpi/` | serrated |
| 63 | `/products/serrated/serrated-blade-teeth-per-inch/` | serrated |
| 64 | `/products/serrated/serrated-blade-v-tooth-10tpi/` | serrated |
| 65 | `/products/serrated/serrated-blade-v-tooth-32tpi-fine/` | serrated |
| 66 | `/products/shear/shear-blade-1000x200-reversible/` | shear |
| 67 | `/products/shear/shear-blade-600x120-swing-beam/` | shear |
| 68 | `/products/shear/shear-blade-guillotine-300x60/` | shear |
| 69 | `/products/shear/shear-blade-stainless-420x80-fine/` | shear |
| 70 | `/products/custom/custom-blade-reverse-engineered/` | custom |

**Products 簇附带观察（`AUDIT FINDING`）**
- `src/utils/products.ts:3` 的 `LEVEL1_CATEGORIES` 声明 6 个分类，但 `custom` 是唯一例外（其分类页 301 到 `/custom/`），因此**实际存在的分类页只有 5 个**。
- `CategoryOemCta` 组件在分类页统一输出「OEM replacement — no drawing required」及机器族列表（Kampf / Atlas / Tidland / Bielomatik / Rapid / Cumberland / Herbold 等）。**这是 Replacement 意图在站内第 2–7 次表达**（6 个分类页各一次）。
- SKU slug 中含品牌词（`kampf`、`tidland`、`bielomatik`）的 4 个页面，其"机器兼容性"表述**必须逐条核验**，本文档一律标 `NEEDS HUMAN`（见 §8.3）。
- `/products/custom/custom-blade-reverse-engineered/` 是**产品详情页**，不受 `/products/custom/` 301 影响（`src/utils/redirects.ts:131-132` 明确注释）。

### 2.4 Industries 集群（7 项）—— 主题归属：SHARED（行业轴）

| # | URL | 现 Title | 操作建议 | 依据 |
|---|---|---|---|---|
| 71 | `/industries/` | `Industrial Machine Knives by Industry` | `KEEP` | 行业轴根页；下辖 6 个行业 |
| 72 | `/industries/printing-packaging/` | `Printing & Packaging Blades` | `KEEP` | 独立商业价值明确（基材范围、边缘准备、材质牌号均已写实） |
| 73 | `/industries/paper-tissue/` | `Paper & Tissue Machine Knives` | `KEEP` | 含 600–2,400 m/min 速度包络、20°–24° 剪角等工程量 |
| 74 | `/industries/food-processing/` | `Food Processing Blades & Knives` | `KEEP` | 含不锈钢牌号与 Ra 0.4 µm 洗消要求 |
| 75 | `/industries/plastics-recycling/` | `Plastic Recycling Blades` | `KEEP`（`REVIEW` 重叠部分） | 与 `/applications/plastics-granulating-and-shredding/` 重叠 → 见 §5.2 |
| 76 | `/industries/converting/` | `Converting Machine Knives` | `KEEP`（`REVIEW` 重叠部分） | 与 `/applications/converting-trim-and-score/` 高度重叠 |
| 77 | `/industries/metalworking/` | `Metalworking Shear Blades` | `KEEP`（`REVIEW` 重叠部分） | 与 `/applications/metalworking-plate-shearing/` 高度重叠 |

### 2.5 Applications 集群（13 项）—— 主题归属：SHARED（应用轴，**不扩张**）

| # | URL | 现 Title | 操作建议 | 依据 |
|---|---|---|---|---|
| 78 | `/applications/` | `Machine Knives by Production Line` | `KEEP` | 三维选择路径（产线 → 材料 → 机器 → 规格）的唯一表达 |
| 79 | `/applications/plastics-granulating-and-shredding/` | `Plastics Granulator & Shredder Knives \| Rotor, Stator & Bed Blades` | `KEEP` | 含动态平衡与涂层论证，独立价值成立 |
| 80 | `/applications/printing-and-packaging-converting/` | `Printing & Packaging Slitting & Sheeting Knives` | `KEEP` | |
| 81 | `/applications/paper-and-tissue-converting/` | `Paper & Tissue Bed Knives & Top Blades` | `KEEP` | |
| 82 | `/applications/food-processing-and-hygienic/` | `Food Processing Machine Knives` | `KEEP` | |
| 83 | `/applications/metalworking-plate-shearing/` | `Plate Shearing Blades` | `KEEP`（`REVIEW` 与 `/industries/metalworking/` 重叠） | |
| 84 | `/applications/converting-trim-and-score/` | `Converting Trim & Score Blades` | `KEEP`（`REVIEW` 与 `/industries/converting/` 重叠） | |
| 85 | `/applications/plastics-granulating-and-shredding/glass-filled-nylon-rotor-knives/` | 方案页 | `KEEP` | 单一材料的深规格，边界清晰 |
| 86 | `/applications/printing-and-packaging-converting/film-and-foil-slitter-knives/` | 方案页 | `KEEP` | |
| 87 | `/applications/paper-and-tissue-converting/tissue-bed-knife-micro-hone/` | 方案页 | `KEEP` | |
| 88 | `/applications/food-processing-and-hygienic/stainless-serrated-blades-wet-duty/` | 方案页 | `KEEP` | |
| 89 | `/applications/metalworking-plate-shearing/plate-shear-blades-guillotine-swing-beam/` | 方案页 | `KEEP`（`REVIEW` 重叠） | |
| 90 | `/applications/converting-trim-and-score/trim-and-score-blades-pouch-lines/` | 方案页 | `KEEP`（`REVIEW` 重叠） | |

**Applications 簇附带观察（`AUDIT FINDING`）**
- `/applications/` 的 `specs` 中写有 `Quote in 1 business day · dispatch in 2–3 weeks`。这属于**交付能力声明**，在取得产能证据前应标 `UNVERIFIED`（见 §8.2）。
- Applications 簇与 Industries 簇共用 6 个行业/产线概念边界，形成 **2 个轴 × 6 个场景 = 12 个近义落点**。这是当前站点最大的**结构性重复来源**；但删除任一页都有商业损失，因此本轮**只做重叠评估、不做批量合并**。

### 2.6 Blog 集群（10 个分类页 + 117 篇文章 + 标签页）—— 主题归属：TAXONOMY

| # | URL 模式 | 数量 | 操作建议 | 依据 |
|---|---|---|---|---|
| 91 | `/blog/` | 1 | `KEEP` | 117 篇文章的根入口 |
| 92 | `/blog/material-comparison/` | 1 | `KEEP` | 9 个注册主题之一 |
| 93 | `/blog/selection-guide/` | 1 | `KEEP` | |
| 94 | `/blog/maintenance/` | 1 | `KEEP` | |
| 95 | `/blog/troubleshooting/` | 1 | `KEEP` | |
| 96 | `/blog/case-studies/` | 1 | `KEEP` | |
| 97 | `/blog/materials-encyclopedia/` | 1 | `KEEP` | GEO 引用价值最高的簇（`DefinedTerm` schema） |
| 98 | `/blog/glossary/` | 1 | `KEEP` | |
| 99 | `/blog/coatings-comparison/` | 1 | `KEEP` | |
| 100 | `/blog/material-grade-converter/` | 1 | `KEEP` | |
| 101 | **`/blog/engineering/`** | 1 | `REVIEW` | **该分类不在 `src/data/topics.ts` 的 9 个注册主题内**，仅被 `src/data/post/5-factor-blade-selection-framework.md` 使用。`blog/[category]/index.astro:50-55` 回退到 `category.title` 作为 H1 → 该页 H1 会显示原始 slug `engineering`，**这是一个已确认的显示缺陷**（`CONFIRMED`） |
| 102 | `/blog/<category>/<slug>/` | 117 | `KEEP` | 现有文章全部正常发布 |
| 103 | `/tag/<tag>/` | 动态 | `NOINDEX`（现状已如此） | `astro.config.ts` 的 `noindexTaxonomyPaths` 排除 `tag` 前缀 |

**Blog 附带观察（`AUDIT FINDING`）**
- `/blog/topics/` → 301 到 `/blog/`（已实施）；`/blog/2/`…`/blog/9/` → 301 到 `/blog/`（已实施，共 8 条）。
- 博客 OG 生成脚本 `scripts/og-image-generator.mjs:80` 已为 `'engineering'` 预留 `'Engineering Article'` 标签，说明 `engineering` 是**已知的遗留分类**，只是未在主题注册表中登记。

### 2.7 静态重定向现状（`CONFIRMED`，11 条显式 + 自动枚举）

| 源 | 目标 | 状态 |
|---|---|---|
| `/blog/2/` … `/blog/9/` | `/blog/` | 已实施 |
| `/blog/topics/` | `/blog/` | 已实施 |
| `/products/custom/` | `/custom/` | 已实施 |
| `/products/circular/circular-blade-slitting-250mm/` | `/products/circular/slitter-blade/` | 已实施（重复 SKU 清理） |
| `/<slug>/`（旧博客文章路径，逐篇枚举） | `/blog/<category>/<slug>/` | 已实施（由 `src/utils/redirects.ts` 在 config 期自动枚举 `src/data/post/*.md` 生成，**非手工维护**） |
| `/category/<slug>/` | `/blog/<slug>/` | 已实施（同上，自动生成） |


---

## 3. 主题归属总览

### 3.1 双商业主题的定义（`RECOMMENDATION`）

| 主题 | 定义 | 买方心智 | 内容承诺 | 核心 Hub |
|---|---|---|---|---|
| **CUSTOM** | 按图、按样、按失效工况定制制造 | 「我要一个没人做过的东西」 | 工程能力：DFM、材料、几何、公差、镀层、试制 | `/custom/` |
| **REPLACEMENT** | 已有机器、已有零件号，替换现有刀具 | 「我下单更快，不想等 8 周」 | 可得性 + 1:1 兼容性 + 交期 | `/replacement/`（PROPOSED） |
| **SHARED（产品类型）** | 圆形 / 直刀 / 锯齿 / 剪切 / 造粒 | 「按形状分类找」 | 目录 SKU + 规格参数 | `/products/` |
| **SHARED（行业 / 应用）** | 6 行业 + 6 产线 + 6 方案 | 「按我的产线找」 | 选型路径 + 失效诊断 | `/industries/` `/applications/` |
| **SUPPORT** | 信任与转化 | 「你们靠谱吗？怎么联系？」 | 资质、检测、地址、RFQ | `/quality/` `/about/` `/contact/` |

### 3.2 归属分布（`CONFIRMED` + `RECOMMENDATION`）

| 主题 | 现有 URL 数 | 建议后 URL 数 | 变化 |
|---|---|---|---|
| CUSTOM | 17（`/custom/**`）+ 1（`/services/`，`REVIEW`）+ 1（首页，partial） | 17–19 | 0 或 +2（`/replacement/` 及其支撑页为 REPLACEMENT 侧） |
| REPLACEMENT | **0（独立 URL）** | 1（Hub）+ 2（支撑页候选） | **+3（PROPOSED）** |
| SHARED — 产品类型 | 5 分类页 + 35 SKU = 40 | 40 | 0 |
| SHARED — 行业 / 应用 | 7 + 13 = 20 | 20（重叠部分 `REVIEW`，暂不改） | 0（本轮） |
| SUPPORT | 8 | 8 | 0 |
| TAXONOMY | 10 分类页 + 117 文章 + 标签页 | 10 + 117 | 0（`/blog/engineering/` 归类待决） |

**核心结论：全站只新增 3 个 URL（PROPOSED），且唯一的新 Hub 是 `/replacement/`。**

---

## 4. 主题冲突审计

### 4.1 冲突一：「custom industrial blades」意图分散在 5 个 URL（`AUDIT FINDING`）

| URL | 表达方式 | 与 `/custom/` 的重叠点 |
|---|---|---|
| `/` | H1「Custom Industrial Machine Knives & Blades」+ Title 含 `Custom Machine Knives` | 标题级重叠最高 |
| `/custom/` | H1「Custom Industrial Blades & Machine Knives」 | — |
| `/services/` | H1「Custom Machine Knife Manufacturing Services」，Tagline `Custom Blade Manufacturing` | 讲的是**制造能力**，与 Custom Hub 的「自有产线 + 设备 + 检测」段落同义 |
| `/products/` | Hero 区含「Custom reverse-engineered blades」入口 | 入口级重叠 |
| `/solutions/` | Hero「Industrial Cutting Solutions by Application」+ 区块「Six Core Sectors, One Trusted Manufacturer」 | 聚合入口重叠（与 §4.3 联动） |

**处置（`RECOMMENDATION`）**
- 首页定位为**品牌 + 双主题总入口**：在 H1 副位与首屏导航条中**显式并列 Replacement**，并把「Custom 的深度内容」明确指向 `/custom/`。首页不做 301、不改 URL。
- **词族分工（方案 A）**：首页 Title 与 H1 **不再以 `custom` 为主修饰词**，改由泛品类词（`machine knife manufacturer` 等）承接供应商筛选意图；`custom industrial blades` 由 `/custom/` 独占。同时拆分首页 Title 与 H1 的同义重复（G6）。详见 §6.1 独占词族表与 §6.2 G1 消歧规则。
- `/services/` 与 `/solutions/` 本轮一律 `REVIEW`（见 §4.3），**不做无依据的批量 301**。
- 唯一确定的动作是**首页 Title/H1 词族拆分 + 加 Replacement 入口与内链**，而不是删页。

### 4.2 冲突二：Replacement 意图重复 8 次，但没有 Hub（`AUDIT FINDING`）

| # | 位置 | 表达内容 | 状态 |
|---|---|---|---|
| 1 | `/products/` Hero | 「Custom reverse-engineered blades」入口 | 未成体系 |
| 2 | `/products/circular/` `CategoryOemCta` | OEM replacement — no drawing required + 机器族 | 碎片 |
| 3 | `/products/straight/` `CategoryOemCta` | 同上 | 碎片 |
| 4 | `/products/serrated/` `CategoryOemCta` | 同上 | 碎片 |
| 5 | `/products/shear/` `CategoryOemCta` | 同上 | 碎片 |
| 6 | `/products/granulator/` `CategoryOemCta` | 同上 | 碎片 |
| 7 | `/custom/reverse-engineering/` | Reverse Engineering 入口 | Custom 侧 |
| 8 | `/custom/reverse-engineering/oem-replacement-knives/` | 「OEM Replacement Blades — 1:1 Drop-In Replacements」 | **最强的 Replacement 页** |

**处置（`RECOMMENDATION`）**：新建 `/replacement/`（PROPOSED）作为唯一 Hub，把上述 8 处收口为「1 个 Hub + 7 个精准下游链接」。**不删除任何现有内容**，只补 Hub 与内链——因为 8 处的原始目的是各页自证，不是抢 Hub 排名。

### 4.3 冲突三：三条平行轴（`RECOMMENDATION` + `REVIEW`）

| 轴 | Hub | 子页 | 意图 |
|---|---|---|---|
| 行业轴 | `/industries/` | 6 个行业页 | 「我做**这个行业**」 |
| 应用轴 | `/applications/` | 6 产线 + 6 方案页 | 「我跑**这条产线**，切**这个材料**，用**这个机器**」 |
| 聚合轴 | `/solutions/` | 0 | 「给我看看有哪些方案」 |

**处置（`RECOMMENDATION`，本轮仅评估不执行）**
- `/solutions/` 的定位应**降级为「行业 + 应用目录页」**，而不是第三个与前两者竞争的意图页。其 H1「Industrial Cutting Solutions by Application」与 `/applications/` 的 H1「Machine Knives by Production Line」在语义上争夺同一位置。
- **动作建议 `REVIEW`**：在完成 GSC 数据核对（确认 `/solutions/` 与 `/applications/` 各自的查询与点击分布）之前，**不执行 301**。可先做的低风险动作是：
  - `/solutions/` 保留 URL，H1 与内链改为**明确指向 `/industries/` 与 `/applications/` 的目录页定位**（`REVISE`）；
  - 清理指向 `/solutions#materials`、`/services#maintenance` 的锚点链接（需先确认锚点目标在改版后仍存在，否则会造成死链 —— 这一条列入 §10 的实施前检查项）。
- `/industries/<x>/` 与 `/applications/<line>/` 的重叠对（plastics-recycling、converting、metalworking）**逐对评估**后，倾向**保留双方但重新划界**：行业页讲"这个行业对刀的约束"，应用页讲"这条产线的选型路径"。是否合并由 GSC 数据与业务判断共同决定，本文档不预设结论。

### 4.4 冲突四：Schema 白名单阻断（`CONFIRMED`，P0）

`src/lib/schema.ts:14-28`：

```
SCHEMA_PERMISSIONS = {
  '/products/':      [...Product...],
  '/services/':      [...Service...],
  '/industries/':    [...],
  '/custom/':        [...],
  '/applications/':  [...],
}
```

`SAFE_FALLBACK_TYPES`（同文件 31-39 行）明确**不含** `Product` / `Offer` / `Service`。

**影响**：任何 `/replacement/**` 页面在 `validateSchemaGraph()` 中若未在白名单登记，将：
1. 无法输出 `Product` / `Offer` / `Service` 实体 → Replacement 的**交易型实体无法被搜索引擎与 AI 引擎解析**；
2. 在 `scripts/audit-schema-strict.mjs` 的严格审计中报错（源码注释第 5 行明确要求两份白名单**同步**）；
3. 直接导致 `pnpm build` / `npm run build` 失败（构建期硬断言）。

**处置（`RECOMMENDATION`，P0）**：
- 在创建任何 `/replacement/` 页面的**同一变更批次**内，同步修改 `src/lib/schema.ts` 与 `scripts/audit-schema-strict.mjs` 两处白名单，新增 `'/replacement/'` 前缀。
- 具体允许类型需先决策（见 §11 待确认项 A3）：建议 `['Product', 'Service', 'Article', 'CollectionPage', 'BreadcrumbList', 'FAQPage', 'HowTo', 'WebPage', 'ItemList']`，即对齐 `/products/` 的商业实体权限，**前提是 Replacement Hub 的实体确实存在且经得起审计**。

### 4.5 冲突五：询盘意图无法表达 Replacement（`CONFIRMED`）

| 位置 | 现状 | 问题 |
|---|---|---|
| `src/data/_custom-page.ts` 的 `RFQ_PRODUCT_TYPES` | 仅 `Print-to-Part`、`Reverse-Engineering` 两项 | Replacement 访客在 `/custom/` 的 RFQ 工作台里**找不到对应选项** |
| `src/pages/contact.astro` 的 `productType` | 自由文本占位符 | 无引导、无选项，Replacement 访客需自己描述 |
| `worker/index.ts` 的 `formData.get('productType')` | 字段名契约 | **不得改名、不得删字段、不得改顺序** |

**处置（`RECOMMENDATION`）**：见 §7.4「询盘入口扩展（受保护）」。


---

## 5. 目标 URL 树

> 图例：`[已有]` = 现存 URL；`[PROPOSED]` = 本文档建议新建、**尚未创建**；`→` = 建议内链方向（非重定向）。

### 5.1 目标结构

```
/                                   [已有] 品牌 + 双主题总入口
│
├── /custom/                       [已有] ★ CUSTOM 唯一核心 Hub
│   ├── /custom/reverse-engineering/                    [已有] ★ 方案 A 保留
│   │   ├── /custom/reverse-engineering/worn-sample-measurement/   [已有]
│   │   └── /custom/reverse-engineering/oem-replacement-knives/    [已有]
│   │            ↑ 被 /replacement/ 链接（Replacement 的深度入口）
│   ├── /custom/print-to-part/                            [已有]
│   │   ├── /custom/print-to-part/dfm-tolerance-optimization/   [已有]
│   │   └── /custom/print-to-part/prototype-to-production/       [已有]
│   ├── /custom/materials-metallurgy/                      [已有]
│   │   ├── /custom/materials-metallurgy/d2-vs-dc53-vs-m2/        [已有]
│   │   ├── /custom/materials-metallurgy/tungsten-carbide-blades/ [已有]
│   │   └── /custom/materials-metallurgy/cryogenic-heat-treatment/[已有]
│   ├── /custom/precision-coatings/                       [已有]
│   │   ├── /custom/precision-coatings/ptfe-non-stick-blades/  [已有]
│   │   └── /custom/precision-coatings/mirror-finish-burr-free/ [已有]
│   └── /custom/blade-geometries/                          [已有]
│       ├── /custom/blade-geometries/serrated-toothed-knives/       [已有]
│       └── /custom/blade-geometries/heavy-duty-granulator-rotors/  [已有]
│
├── /replacement/                   [PROPOSED] ★ REPLACEMENT 唯一核心 Hub
│   ├── /replacement/oem-replacement-blades/          [PROPOSED]（待 GSC 验证需求）
│   └── /replacement/alternative-machine-blades/      [PROPOSED]（待 GSC 验证需求）
│
├── /products/                      [已有] SHARED 产品类型轴
│   ├── /products/circular/  (9 SKU)                     [已有]
│   ├── /products/straight/  (6 SKU)                     [已有]
│   ├── /products/serrated/  (9 SKU)                     [已有]
│   ├── /products/shear/     (4 SKU)                     [已有]
│   ├── /products/granulator/(6 SKU)                     [已有]
│   └── /products/custom/    → /custom/                  [已有 301]
│
├── /industries/                    [已有] SHARED 行业轴（6 个行业）
├── /applications/                  [已有] SHARED 应用轴（6 产线 + 6 方案，不扩张）
├── /solutions/                     [已有] REVIEW — 定位降级为目录页
├── /services/                      [已有] REVIEW — 与 /custom/ 同义度待定
│
├── /quality/  /about/  /contact/  [已有] SUPPORT
├── /lp/quote/                       [已有] noindex 落地页
└── /blog/                           [已有] TAXONOMY（10 分类 + 117 文章）
```

### 5.2 PROPOSED URL 清单（共 3 个，全部未创建）

| # | URL | 角色 | 主题归属 | 状态 | 前置依赖 | 创建理由 |
|---|---|---|---|---|---|---|
| P1 | `/replacement/` | **Replacement 唯一核心 Hub** | REPLACEMENT | `NEW` / `PROPOSED` | Schema 白名单（P0）；Replacement 询盘入口（P1） | 收口现存 8 处 Replacement 碎片 |
| P2 | `/replacement/oem-replacement-blades/` | 「按机器品牌找替换刀」支撑页 | REPLACEMENT | `NEW` / `PROPOSED` | P1；**需 GSC 验证存在独立搜索需求** | 承接现有 `CategoryOemCta` 的机器族列表（Kampf / Atlas / Tidland / Bielomatik / Rapid / Cumberland / Herbold） |
| P3 | `/replacement/alternative-machine-blades/` | 「非原厂 / 替代刀」支撑页 | REPLACEMENT | `NEW` / `PROPOSED` | P1；**需 GSC 验证需求 + 需业务提供兼容性证据** | 承接"没有原厂零件号也能做"这一 Replacement 子意图 |

**约束（`RECOMMENDATION`）**
- P2 与 P3 **不得默认创建**。二者存在的唯一依据是 GSC 数据显示存在独立的、当前无页面承接的搜索需求。**在取得 GSC 证据前，不得创建这两个 URL。**
- **不为每个产品类型平行创建 `/replacement/circular/`、`/replacement/straight/` 等页面**。产品类型是 SHARED 资产，Replacement Hub 直接链接到 `/products/<type>/` 的既有分类页即可。
- **不迁移 Reverse Engineering**。`/custom/reverse-engineering/` 及其 2 个子页 URL **保持不变**，Replacement Hub 通过内链指向 `/custom/reverse-engineering/oem-replacement-knives/` 与 `/custom/reverse-engineering/worn-sample-measurement/`。

### 5.3 建议内链方向（非重定向，`RECOMMENDATION`）

| 来源 | 目标 | 目的 |
|---|---|---|
| `/` 首屏 | `/custom/` + `/replacement/` | 双主题分流 |
| `/replacement/`（PROPOSED） | `/custom/reverse-engineering/oem-replacement-knives/` | 承接"我有样件"的深度需求 |
| `/replacement/`（PROPOSED） | `/custom/reverse-engineering/worn-sample-measurement/` | 承接"我要先量一下" |
| `/replacement/`（PROPOSED） | `/products/<type>/`（5 个分类页） | 从 Replacement 意图进入目录 SKU |
| `/replacement/`（PROPOSED） | `/custom/print-to-part/` | 有图纸的买家分流到 Custom |
| `/custom/reverse-engineering/oem-replacement-knives/` | `/replacement/` | 反向回流，建立双簇互链 |
| `/products/<type>/` 的 `CategoryOemCta` | `/replacement/` | 6 个碎片收口到 Hub |
| `/custom/` | `/replacement/` | Custom 页侧栏补 Replacement 入口 |
| `/industries/<x>/` | `/applications/<line>/` | 行业 → 产线的下钻 |
| `/solutions/` | `/industries/` + `/applications/` | 目录页定位（替代竞争性 H1） |

---

## 6. 关键词—页面映射

> **重要限定**：以下映射为**基于页面现有标题、H1、metaDescription 的意图推断**（`RECOMMENDATION`），**不是搜索量数据**。本次审计未接入 GSC / GA4 / 任何排名工具，因此：
> - 不出现任何搜索量、排名、流量数字；
> - 每个 Primary 词都必须经 GSC「查询 → 页面」映射验证后才能作为事实使用；
> - 「CPC / 竞争度 / 搜索量」一律留空并标 `UNVERIFIED`。

### 6.1 主题级映射（消歧后独占词族）

> **本表是"消歧后的目标状态"，不是"当前现状"。** 每一行的"独占主攻词族"意味着：**该词族的唯一主人是这一页**，同站其它页面不得再用它作为 Primary。
> "让出的词"列记录该页**主动放弃**的词族——放弃不等于删除内容，只是不再作为该页的主张。
> 词族来源仍是页面现有 Title / H1 / metaDescription 的**意图推断**（无搜索量数据，见本节开头的限定说明）。

| 页面 | 独占主攻词族 | 让出的词 | 推断次级意图 | 现状冲突 | 依据 |
|---|---|---|---|---|---|
| `/` | `machine knife manufacturer`、`industrial knife supplier`、品牌词 + 泛品类词 | **`custom` 修饰词族**（交由 `/custom/` 独占） | 供应商筛选：做不做、靠不靠谱、怎么联系 | **高**（现 Title 与 H1 均含 Custom，且与 `/custom/` 同义重复，见 G1 / G6） | 首页 H1「Custom Industrial Machine Knives & Blades」与 Title「Custom Machine Knives \| Industrial Blades Manufacturer」 |
| `/custom/` | `custom industrial blades`、`custom machine knife manufacturing`、`made to print`、`reverse engineering` | 泛品类词（交由 `/products/` 独占） | 定制工程方法论：怎么造、给什么、交什么文件、公差多少 | **高**（与 `/` 同义、与 `/services/` 重叠） | 现有 H1「Custom Industrial Blades & Machine Knives」定位清晰，可直接承接独占词族 |
| `/replacement/`（PROPOSED） | `replacement machine blades`、`oem replacement knife`、`machine knife replacement supplier` | — | 采购入口：快、交期、可得性 | 低（现无对应页） | 意图由站内 8 处碎片推断 |
| `/products/` | `industrial machine blades by type`、`knife catalogue` | 一切 `custom` / `oem` 修饰 | 目录 | 低 | 目录定位清晰 |
| `/products/<type>/` | `circular slitter blade`、`straight blade`、`serrated blade`、`shear blade`、`granulator knife` | — | 品类选型 | 低 | 分类页语义明确 |
| `/products/<sku>/` | 具体 SKU 长尾 | — | 规格查阅 | 低 | 35 个独立 SKU |
| `/custom/reverse-engineering/oem-replacement-knives/` | `1:1 drop-in replacement knife`（规格侧） | 采购入口语义（交由 PROPOSED `/replacement/`） | 技术规格：1:1 公差、材料、检测 | **中**（与 PROPOSED `/replacement/` 及 P2） | H1 已含 "OEM Replacement Blades" |
| `/custom/reverse-engineering/worn-sample-measurement/` | `reverse engineer worn blade`、`blade measurement service` | — | 样件测量 | 低 | |
| `/custom/print-to-part/` | `custom blades from drawing`、`print to part` | — | 按图制造 | 低 | |
| `/custom/materials-metallurgy/*` | `d2 vs dc53 vs m2`、`tungsten carbide blade`、`cryogenic treatment` | — | 材料选型 | 低 | |
| `/custom/precision-coatings/*` | `ptfe coated blade`、`mirror finish burr-free blade` | — | 表面处理 | 低 | |
| `/custom/blade-geometries/*` | `custom serrated blade`、`granulator rotor knife` | — | 几何设计 | 低 | |
| `/industries/` | `industrial machine knives by industry` | — | 行业入口 | **中**（与 `/solutions/`） | |
| `/industries/<x>/` | `<行业> machine knives` | — | 行业约束 | **中**（与 `/applications/<line>/`） | |
| `/applications/` | `machine knives by production line`、`knife by material` | — | 产线路径 | **中**（与 `/solutions/`） | |
| `/applications/<line>/` | `<产线> knives` | — | 产线选型 | **中**（与 `/industries/<x>/`） | |
| `/applications/<line>/<solution>/` | 材料 × 机器 组合长尾 | — | 深度规格 | 低 | 边界最清晰的一簇 |
| `/services/` | （待 A4 决策） | — | 设备与工艺 | **高**（与 `/custom/`） | |
| `/solutions/` | （待 A5 决策） | — | 目录 | **高**（与 `/applications/`） | |
| `/blog/materials-encyclopedia/` | 材料百科长尾（数百条） | — | 术语参考 | 低 | GEO 引用主力 |
| `/blog/glossary/` | 术语长尾 | — | 术语参考 | 低 | |

### 6.2 唯一性校验结论（`AUDIT FINDING`）

| 冲突组 | 涉及 URL | 结论 |
|---|---|---|
| G1 — custom 主词 | `/` `/custom/` `/services/` `/products/` | 4 页争 1 组意图，**最高优先级消歧**。消歧方式见下方互斥归属表 |
| G2 — replacement 主词 | `/custom/reverse-engineering/oem-replacement-knives/` + PROPOSED `/replacement/` + PROPOSED P2 | 新旧需明确分工：Hub 承接"我要替换"，叶页承接"1:1 直换规格" |
| G3 — solutions / applications | `/solutions/` `/applications/` `/applications/<line>/` | 3 页争"按方案找" |
| G4 — industry / application | 6 个 `/industries/<x>/` vs 6 个 `/applications/<line>/` | 12 页争 6 组意图，**逐对消歧** |
| G5 — 博客 vs 落地页 | `/blog/selection-guide/*` vs `/custom/` 各规格页 | 选择指南类文章与 Custom 规格页可能争"怎么选" |
| **G6 — Title/H1 同义重复** | `/` | 首页 Title 与 H1 覆盖同一 query，**第二次覆盖不产生任何额外收益**。同页两次说同一句话，等于浪费了一次标题位 |

#### G1 消歧：互斥归属表（`RECOMMENDATION`，采用方案 A）

| 页面 | 独占主攻词族 | 明确让出的词 | 页面角色 |
|---|---|---|---|
| `/` | `machine knife manufacturer`、`industrial knife supplier`、品牌词 | **让出 `custom` 修饰词族** | 供应商筛选入口：做不做、靠不靠谱、怎么联系 |
| `/custom/` | `custom industrial blades`、`custom machine knife manufacturing`、`made to print`、`reverse engineering` | 让出泛品类词 | 定制工程方法论：怎么造、给什么、交什么文件、公差多少 |
| `/products/` | 5 个品类词 + SKU 长尾 | 让出一切 `custom` / `oem` | 目录 |
| `/services/` | 待 A4 决策 | — | 与 `/custom/` 同义，待定 |
| `/solutions/` | 待 A5 决策 | — | 与 `/applications/` 重叠，待定 |

**为什么"消歧"是有效的，而不是玄学（`RECOMMENDATION`）**

一个 query 应当有唯一的主人。现状是无人认领，搜索引擎与 AI 引擎只能在两个页面之间摇摆。消歧之后：

1. **覆盖面扩大而非重叠**：现状首页 Title 与 H1 同义重复（见 G6），同页两次覆盖同一词，第二次零收益。改为"首页 Title = 品牌 + 泛品类词"、"首页 H1 = 品牌 + 品类 + 双主题分流"、"`/custom/` Title = 独占 custom 词族"后，**两页合计覆盖的 query 家族变多**。
2. **消除同站自相矛盾**：AI 引擎抓取时若看到 `/` 与 `/custom/` 都自称 "custom industrial blades" 的权威来源，会降低对该主题的整站置信度。这与 `src/data/facts/*.yaml` 既定的"单一真相源"纪律是同一套逻辑——**站内给不出唯一答案，AI 引擎凭什么采信**。消歧在 GEO 上比在 SEO 上更重要。
3. **内链锚文本分工**：首页锚文本用泛品类词指向各簇，簇内锚文本用具体词，互不抢词。

**方案 A 与方案 B 对比（`RECOMMENDATION`，默认采用 A）**

| 方案 | 首页主攻 | `/custom/` 主攻 | 改动范围 | 可回滚性 |
|---|---|---|---|---|
| **A（推荐）** | `machine knife manufacturer`（宽） | `custom industrial blades`（窄但独占） | 改 1 个页面（首页 Title/H1）+ 1 处（`/custom/` Title） | 高，改动面小 |
| B | `custom industrial blades`（首页扛大词） | `custom blade engineering`（窄化） | 需重整 Custom 集群 **17 页**的词族定位与内链锚文本 | 低，改动面大 |

> **方案 A 的附带优势**：`/custom/` 现有的 5 个子主题与 11 个规格页（`reverse engineering`、`print to part`、`D2 vs DC53`、`PTFE coating`、`serrated geometry` 等）**与首页无词族冲突**，无需改动——这正是 A 改动成本低的原因。
>
> **局限声明**：消歧后能否提升排名，取决于这两个 query 的实际 SERP 构成，**必须用 GSC 验证**（§12.2 D1/D2 仍不可用）。在取得数据前，本节内容是**待验证的结构假设，不是结论**。

**消歧规则（`RECOMMENDATION`）**
- G1：按上方互斥归属表执行（方案 A）。首页让出 `custom` 修饰词族；`/custom/` 独占 custom 词族并让出泛品类词；`/products/` 独占 5 个品类词；`/services/` → 评估后要么并入 `/custom/`（MERGE）、要么明确限定为"设备与工艺"（KEEP + REVISE）。
- G2：`/replacement/` = 采购入口（快、交期、可得性）；`/custom/reverse-engineering/oem-replacement-knives/` = 技术规格（1:1 公差、材料、检测）。
- G3：`/solutions/` 降级为目录（列出 industry 与 application 两条路径），不再自建独立意图。
- G4：行业页首段写"行业约束"，应用页首段写"产线选型路径"，首屏 H1 与首段内容必须不同。
- G5：博客文章链向 Custom 规格页，规格页链回博客的对应 topic，形成"文章 → 落地页"单向主路径。
- **G6：同一页面的 Title 与 H1 不得同义重复**。两者必须覆盖不同词族；首页 Title 承担品牌 + 泛品类词，H1 承担品牌 + 品类 + 双主题分流结构。


---

## 7. 页面内容蓝图（内容规格，不含营销文案）

> 本节只定义**每个页面必须回答什么问题、必须放什么证据、CTA 指向哪里**。不写标题文案、不写段落。

### 7.1 首页 `/` —— 品牌 + 双主题入口（`REVISE`）

| 项 | 规格 |
|---|---|
| 独占词族 | `machine knife manufacturer`、`industrial knife supplier`、品牌词 + 泛品类词。**主动让出 `custom` 修饰词族**（交由 `/custom/` 独占，见 §6.2 G1） |
| Title | 品牌 + 泛品类词。**必须与 H1 覆盖不同词族，不得同义重复**（见 G6）。当前 Title 与 H1 同义重复，须改写 |
| H1 | 品牌 + 品类主词 + 双主题分流结构；**必须能同时容纳 Custom 与 Replacement 两条路径**（具体措辞待写稿）。**不得再以 `custom` 作为 H1 主修饰词** |
| H2 结构 | ① 双主题分流条（Custom ↔ Replacement，各自一句话 + 1 个 CTA）② 产品类型轴（5 类，一行卡片）③ 行业 / 应用轴入口 ④ 质量与认证背书 ⑤ 询盘 CTA |
| 必须回答 | 我们做什么？需要**定制**还是需要**替换现成刀**？有什么现货/目录件？能做到什么公差与材质？怎么提交需求？ |
| 必须有证据 | ISO 9001:2015（**须核验**）、CMM 检测、EN 10204 3.1 材料证书、CMM 报告 |
| CTA | 主 CTA → `/contact/`（带 `productType` 上下文）；次 CTA → `/custom/`；第三 → `/replacement/`（PROPOSED） |
| 内链 | 必须同时链向 `/custom/` 与 `/replacement/`；链向 `/products/`、`/industries/`、`/applications/`、`/quality/` |
| 锚文本分工 | 首页指向各簇的锚文本使用**泛品类词**（如"工业刀具产品目录"、"定制工程"），**不得使用 `custom industrial blades` 等 `/custom/` 的独占词** |
| 禁止 | 不得出现未经核验的经营年数 / 产能 / SKU 数量（见 §8）；**不得在 Title 与 H1 中重复同一词族** |

### 7.2 Custom 核心 `/custom/` —— CUSTOM 唯一 Hub（`KEEP` + 局部 `REVISE`）

| 项 | 规格 |
|---|---|
| 独占词族 | `custom industrial blades`、`custom machine knife manufacturing`、`made to print`、`reverse engineering`。**主动让出泛品类词**（交由 `/products/` 独占） |
| Title | 品牌 + 独占 custom 词族。**必须与首页 Title 覆盖不同词族，不得共用同一 Primary**（见 §6.2 G1） |
| H1 | 保留「Custom Industrial Blades & Machine Knives」（`CONFIRMED` 现有定位清晰，本簇独占 `custom` 修饰词） |
| H2 结构 | ① 2 条 engagement path（Print-to-Part / Reverse-Engineering）② 5 个子主题导航（保持现状）③ failure matrix（保持现状）④ RFQ 工作台 ⑤ **新增：Replacement 旁路入口** |
| 必须回答 | 定制怎么走流程？接受什么输入（STEP/IGES/DWG/DXF/PDF/样件）？最小批量？DFM 反馈时效？检验与文件？ |
| 必需证据 | EN 10204 3.1 MTC、CMM 报告、ISO 9001:2015 §8.5 追溯、NDA 流程 |
| 新增要求 | 侧栏 / 第三条 engagement path 增加「我已有机器，要替换现成刀」→ `/replacement/` |
| RFQ 字段 | `RFQ_PRODUCT_TYPES` 增加 Replacement 选项（见 §7.4） |
| 内链 | 链向 5 个子主题、11 个规格页、`/quality/`、`/contact/`、`/replacement/` |
| 禁止 | 不得新建平行的 `/custom-custom/` 之类的重复 Hub |

### 7.3 Replacement 核心 `/replacement/` —— PROPOSED（`NEW`）

| 项 | 规格 |
|---|---|
| H1 | 必须锁定「Replacement」而非泛化的「Machine Knives」（否则会与 `/products/`、`/custom/` 争同一意图） |
| H2 结构 | ① **Replacement 与 Custom 的边界说明**（什么时候走 Replacement，什么时候走 Print-to-Part）② 按机器类型进入（承接 `CategoryOemCta` 的机器族）③ 按产品类型进入（5 个 `/products/<type>/`）④ 我有样件 / 我有图纸 / 我只有旧刀 三条路径 ⑤ 交期与检验 ⑥ RFQ |
| 必须回答 | 我该 Replacement 还是 Custom？我需要提供什么（零件号 / 旧刀 / 图纸）？能做什么公差与材质？多久？能不能 1:1 直换？ |
| 必需证据 | 与 `/custom/` 同级：CMM 报告、EN 10204 3.1、ISO 9001:2015 §8.5 |
| **绝对禁止** | ① 不得在未取得零件号 / 图纸 / 实物证据前，声称与任何特定机器或品牌的兼容性；② 不得声称"现货"或"有库存"（库存能力 **UNVERIFIED**，见 §8.2）；③ 不得承诺具体交期数字（**UNVERIFIED**）；④ 不得声称 MOQ（**UNVERIFIED**） |
| 机器族引用方式 | 可以**列出** `CategoryOemCta` 已有的机器族名称作为"我们做过这类机器的刀"的方向指引，但**不得**表述为"我们兼容这些机器的全部型号"或给出具体零件号对照，除非业务方提供对照表 |
| CTA | 主 CTA → `/contact/`（预置 Replacement 上下文）；次 CTA → `/custom/reverse-engineering/oem-replacement-knives/` |
| 内链 | → 5 个 `/products/<type>/`、`/custom/reverse-engineering/oem-replacement-knives/`、`/custom/reverse-engineering/worn-sample-measurement/`、`/custom/print-to-part/`、`/quality/` |
| Schema | 白名单登记前无法输出 `Product` / `Service`（见 §4.4） |

### 7.4 询盘入口扩展（受保护，`RECOMMENDATION`）

**保护契约（`CONFIRMED`，不得违反）**
- `src/pages/contact.astro` 的 input `name` 属性：`fullName`、`company`、`email`、`phone`、`productType`、`quantity`、`materialSpec`、`requirements`、`disclaimer` —— **不得改名、不得删字段、不得改顺序**。
- `worker/index.ts` 的 `handleInquiryPost()` 通过 `formData.get(<同 name>)` 取值，`env.DB.prepare(...).bind(...)` 的列顺序必须与 `bind()` 顺序一致；D1 表 `inquiries` 的 11 列 schema 不变。
- `wrangler.toml` 的 `routes` 块与 `[[d1_databases]]` 块**不得移除**。

**建议的扩展方式（不触碰契约）**
1. `/custom/` 的 `RFQ_PRODUCT_TYPES` 增加一项 `Replacement`（纯前端选项，不改表单 name）。
2. `/replacement/`（PROPOSED）复用 `CustomRfqWorkbench` 组件或同类组件，**通过 URL query 预填 `productType` 的显示值**，而不是新增字段名。
3. `/contact/` 的 `productType` 由自由文本改为**受控下拉 + "其他"自由输入**（同一 name，值域扩大），确保写入 D1 的仍是一个字符串。


### 7.5 产品类型页 `/products/<type>/`（5 页）+ SKU 页（35 页）—— SHARED（`KEEP` + `REVISE`）

| 项 | 规格 |
|---|---|
| H1 | 保持现状（分类页语义已清晰） |
| 新增要求 | 分类页 `CategoryOemCta` 的 "OEM replacement" 区块 → 增加指向 `/replacement/` 的显式链接与一句话分工说明（Replacement 走哪里，Custom 走哪里） |
| SKU 页新增要求 | 每页增加一块「**Replacement / OEM 对照**」：说明该 SKU 是否可作为替换件、识别该刀所需的关键尺寸（外径 / 内径 / 孔位 / 厚度 / 刃口角）、以及**如何提供信息让我们匹配** |
| 禁止 | 不得在缺少零件号对照表的情况下，声明"兼容 XX 品牌 XX 型号" |
| 内链 | SKU → 所属分类页 → `/products/`；分类页 → `/replacement/`、`/custom/`、`/industries/<对应行业>/` |

### 7.6 行业页 / 应用页 —— SHARED（`KEEP` + 逐对消歧）

| 项 | 规格 |
|---|---|
| H1 | 保持现状 |
| 首段边界 | **行业页**首段回答"这个行业对刀的特殊约束"；**应用页**首段回答"这条产线的选型路径"。二者首段必须不同 |
| 重叠对处理 | `/industries/plastics-recycling/` ↔ `/applications/plastics-granulating-and-shredding/`；`/industries/converting/` ↔ `/applications/converting-trim-and-score/`；`/industries/metalworking/` ↔ `/applications/metalworking-plate-shearing/` —— 三对逐对评估，`REVIEW` |
| 禁止 | **不新增任何 Applications 子页**（不扩张） |

### 7.7 `/services/` 与 `/solutions/` —— `REVIEW`（本轮只评估，不执行）

**评估框架（`RECOMMENDATION`）—— 每页须按 5 项逐一给出结论**

| 评估项 | `/services/` | `/solutions/` |
|---|---|---|
| ① 是否与 `/custom/` 或 `/applications/` 意图同义 | 是（同讲自有产线与制造能力） | 部分是（同讲按场景选方案） |
| ② 是否承载不可替代的独立内容 | 待核（设备清单？工艺参数？） | 待核（跨行业汇总？） |
| ③ 是否为内部锚点来源 | 是（`/services#maintenance`） | 是（`/solutions#materials`） |
| ④ 是否存在外部链接指向 | 需查 GSC 外链/反向链接数据 | 同左 |
| ⑤ 改版后的业务损失 | 需业务判断 | 需业务判断 |

**结论（`RECOMMENDATION`）**
- 本轮**不执行 301**，**不做批量合并**。
- 低风险动作先行：`/services/` 与 `/solutions/` **先做 `REVISE`**（调整 H1 与首屏定位、加明确的双向内链、加"本内容已在 X 页展开"的导流说明），**观察 GSC 表现后再决定**是否 `MERGE` 或 `REDIRECT`。
- 实施前必须完成的检查：锚点 `#maintenance` 与 `#materials` 的所有引用点需先迁移或确认目标存在，否则改版会产生死链。

### 7.8 支撑页 —— SUPPORT（`KEEP`）

| 页面 | 规格 |
|---|---|
| `/quality/` | 保持现状；被 Custom 与 Replacement 双簇共同引用，是**双方共享的信任资产**；认证年份等数字按 §8 核验 |
| `/about/` | 保持现状；工厂、产能、年数按 §8 核验后方可保留确定性表述 |
| `/contact/` | 保持现有字段契约；扩展见 §7.4 |
| `/lp/quote/` | 保持 noindex |

---

## 8. 供应链事实与能力声明核验清单

> **规则（`RECOMMENDATION`）**：本节任何标记 `UNVERIFIED` 的项目，**在取得证明前不得作为网站的确定性事实**，无论它现在是否已经写在线上。核验动作由业务方完成；核验完成前**不删除**现有文案，只在内容规格层面标注。

### 8.1 组织身份与年份（全部 `UNVERIFIED`）

| # | 声明 | 出现位置（`CONFIRMED`） | 冲突情况 | 状态 | 需要提供的证明 |
|---|---|---|---|---|---|
| F1 | 成立年份 | `/about/`、`/products/` 写 `since 1998`；`/services/` 数据写 `foundedYear = 2008`（并标 18 年）；`/industries/` 写 `27+ years`；首页写 `25+ years`；`public/llms.txt` 写 `In operation since 1998` | **同一站点至少 4 种互斥表述** | `UNVERIFIED` | 营业执照 / 注册年份 |
| F2 | ISO 9001 起始年 | 首页与 `/quality/` 写 `since 2001`；`/products/` 写 `ISO 9001 since 2003`；`/quality/` 又出现 `ISO 9001:2015` | **2 种表述 + 版本区分不清** | `UNVERIFIED` | 证书原件（含发证日期与版本） |
| F3 | 经营年数 | 25+ / 27+ / 18 年并存 | 同 F1 | `UNVERIFIED` | 由 F1 推导，**不得独立声明** |
| F4 | 四大洲出货 | `public/llms.txt` 与 `/solutions/` 写 `four continents` | 与 facts 文件 `forbidden` 一致（"Geographic shipment volume beyond four continents" 禁止），但"四大洲"本身**仍需证据** | `PARTIAL — UNVERIFIED` | 出口记录 / 报关单据 |
| F5 | 命名客户 / OEM 背书 | `facts/slitting-blade-film.yaml` 的 `forbidden.named_customers` 明确禁止 | 若正文出现则违规 | `CONFIRMED 合规（禁止存在）` | — |

### 8.2 产能、库存、交期、MOQ（全部 `UNVERIFIED`）

| # | 声明 | 出现位置 | 状态 | 需要提供的证明 |
|---|---|---|---|---|
| F6 | 年产能 `120K parts` | 首页、`/products/` | `UNVERIFIED` | 产线节拍与工时数据 |
| F7 | 年产能 `10,000+ custom blades per year` | `/services/` | `UNVERIFIED` | 同上；与 F6 数量级不一致，需统一口径 |
| F8 | SKU 数量 `600+` | 首页、`/about/`、`/products/` | `UNVERIFIED`（**且与站内事实冲突**：`src/data/product/` 仅 35 个非 draft SKU） | 实际可售 SKU 清单。**若只有 35，则 600+ 属重大失实，必须修订** |
| F9 | 交期 `dispatch in 2–3 weeks` | `/applications/` Hub `specs` | `UNVERIFIED` | 历史订单交期统计 |
| F10 | 报价时效 `Quote in 1 business day` | `/applications/` Hub `specs`、`/custom/` | `UNVERIFIED` | 报价流程 SLA |
| F11 | 交期 `dispatch in 2–3 weeks` / 其他交期表述 | `/custom/`、`/products/` | `UNVERIFIED` | 同 F9 |
| F12 | 库存 / 现货 | Replacement 页必然需要表达"可得性"，但**站内目前无任何库存数据源** | `UNVERIFIED` | 库存系统对接或"不接受现货表述"的书面确认 |
| F13 | MOQ | `/custom/print-to-part/` 写 "no minimum order quantity" | `UNVERIFIED` | 商务政策书面确认 |
| F14 | 地理覆盖 / 全球交付 | 首页、`/solutions/` | `UNVERIFIED`（受 F4 约束） | 同 F4 |

**特别提示**：`src/data/facts/slitting-blade-film.yaml` 的 `forbidden.fabrications_prohibited` 明确列出 **"Specific monthly or annual production capacity"**、**"Years in business figures beyond 'since 1998'"**、**"Named customers, OEMs, or end-users"**、**"Geographic shipment volume beyond 'four continents'"** 四项禁止项。**F6、F7、F8、F3 正在违反这份站内既定的 GEO 事实纪律**，必须优先处理。

### 8.3 产品与机器兼容性声明（全部 `NEEDS HUMAN`）

| # | 声明位置 | 涉及内容 | 状态 | 需要提供的证明 |
|---|---|---|---|---|
| F15 | SKU slug `circular-blade-bottom-anvil-kampf` | Kampf 底刀 | `NEEDS HUMAN` | 零件号 / 实物 / 图纸 |
| F16 | SKU slug `circular-blade-pneumatic-tidland` | Tidland 气刀 | `NEEDS HUMAN` | 同上 |
| F17 | SKU slug `circular-blade-centre-slitter-bielomatik` | Bielomatik 中心分切 | `NEEDS HUMAN` | 同上 |
| F18 | `CategoryOemCta` 的机器族列表 | Kampf / Atlas / Tidland / Bielomatik / Rapid / Cumberland / Herbold | `NEEDS HUMAN` | 逐机型的兼容范围与零件号对照表。**在取得前，"兼容"措辞不得出现在 `/replacement/` 页面上** |
| F19 | `/custom/reverse-engineering/oem-replacement-knives/` 的「1:1 Drop-In」 | 1:1 直换承诺 | `NEEDS HUMAN`（需限定"经测量确认公差后"） | 容差判定标准与历史比对案例 |
| F20 | 各行业 / 应用页的工艺指标 | 线速 600–2,400 m/min、剪角 20°–24°、Ra ≤ 0.1 µm、runout ≤ 0.01 mm 等 | `PARTIAL — 已见于站内事实文件，但需确认与实际加工能力一致` | 工艺卡 / 检测记录 |

### 8.4 其它待核项

| # | 项 | 状态 | 说明 |
|---|---|---|---|
| F21 | 博客文章中的客户案例（`/blog/case-studies/`） | `NEEDS HUMAN` | 案例若指向真实客户，需授权；`facts` 文件禁止点名客户 |
| F22 | `/blog/engineering/` 分类的 H1 显示为原始 slug `engineering` | `CONFIRMED` 缺陷 | 需决策：注册为第 10 个主题，或把该文章并入已有主题 |
| F23 | `Metadata.astro` 的 noindex/nofollow 兜底值为 `true` | `CONFIRMED`（`audit-results/build-json-part2.mjs` 已登记为 F-003） | 与 `src/config.yaml` 的 `robots.index: true` 叠加后的实际行为需复核，本轮不改 |


---

## 9. 导航与内链蓝图

### 9.1 Header（`src/components/widgets/Header.astro`）

现状：主导航为 Products / Custom Engineering / Industries / Applications / About / Blog。**Replacement 未进入主导航**。

| 位置 | 现状 | 建议（`RECOMMENDATION`） | 备注 |
|---|---|---|---|
| 主导航 Custom | `Custom Engineering` → `/custom/` | 保持 | 面包屑标签同为 `Custom Engineering`，两者必须始终一致 |
| 主导航 Replacement | 无 | **新增 `Replacement` → `/replacement/`（PROPOSED）**，置于 Custom 之后 | 新增前需 P0 完成；导航项文案需与面包屑标签表同步新增 |
| 主导航 Products | `Products` → `/products/` | 保持 | SHARED |
| 主导航 Industries | `Industries` → `/industries/` | 保持 | SHARED |
| 主导航 Applications | `Applications` → `/applications/` | 保持 | SHARED |
| Mega Menu（`_custom-mega-menu.ts`） | Custom 5 子主题菜单 | **新增一级 Replacement 菜单项**，内含 5 个产品类型入口 + 3 条路径（样件 / 图纸 / 旧刀） | 需与 Header 组件结构对齐 |
| 首页首屏 CTA | 单一 Custom CTA | **并列两个 CTA**：Custom / Replacement | |

### 9.2 Footer

| 位置 | 现状 | 建议 |
|---|---|---|
| 主链接列 | 含 Products / Services / Solutions / Industries / Applications / Custom | **新增 Replacement**；`Services` 与 `Solutions` 保留但按 §7.7 重新定位 |
| 锚点链接 | 存在 `/solutions#materials`、`/services#maintenance` | **改版前必须逐个确认锚点目标仍存在**（§7.7 检查项） |
| `public/llms.txt` Site Structure | 已列出 Products / Custom Engineering / Solutions / Services / Industries / About / Blog | **新增 Replacement 段**，并把 `Custom Engineering` 下的 5 个子主题与实际 11 个规格页的关系写清 |

### 9.3 内链黄金路径（`RECOMMENDATION`）

```
/  ──►  /custom/          ──►  5 子主题  ──►  11 规格页  ──►  /contact/
 │    └──►  /replacement/  ──►  /custom/reverse-engineering/oem-replacement-knives/
 │                │       ──►  /custom/reverse-engineering/worn-sample-measurement/
 │                │       ──►  5 × /products/<type>/  ──►  35 × SKU
 │                └──►  /custom/print-to-part/
 └──►  /products/  ──►  5 分类页  ──►  SKU
      /industries/  ──►  6 行业页
      /applications/ ──►  6 产线  ──►  6 方案页
```

**内链计数目标（`RECOMMENDATION`，非硬指标）**
- `/replacement/` 至少获得 **10 条入链**（来自首页、Custom Hub、5 个分类页、oem-replacement-knives 页、mega menu、footer）。
- `/custom/` 至少获得 **1 条来自 Replacement Hub 的反向入链**（避免 Custom 被单向稀释）。
- 11 个 Custom 规格页之间**至少各 1 条横向内链**（现已通过 `related` / `sibling` 数据实现，改版时不得破坏）。

**内链锚文本词族分工（`RECOMMENDATION`，与 §6.1 互斥归属表配套）**

| 锚文本所在位置 | 应使用的词族 | 禁止使用的词族 |
|---|---|---|
| 首页 → 各簇 | 泛品类词（产品目录 / 定制工程 / 行业刀具 / 替换刀具） | `custom industrial blades` 等 `/custom/` 独占词 |
| `/custom/` → 子主题与规格页 | 具体工程词（print to part / reverse engineering / D2 vs DC53 / PTFE coating 等） | 泛品类词（circular blade / slitter blade 等 `/products/` 独占词） |
| `/products/` → SKU | SKU 名称与规格词 | 任何 `custom` / `oem` 修饰词（除 Replacement 对照区块内的必要表述外） |
| `/replacement/` → Custom / Products | Replacement 语义词（1:1 替换 / 样件测量 / 替换件识别） | 首页独占的泛品类供应商词 |
| 博客 → 落地页 | 文章自身主题词 | 落地页的独占 Primary 词（避免博客文章与落地页抢词，见 G5） |

> **实施约束**：消歧必须**一次性贯通**——Title / H1 / metaDescription / 内链锚文本 / Schema 实体 / 面包屑标签六处必须指向同一个词族归属。**只改 Title 而不改锚文本，等于没有消歧**（见 §10.1「词族唯一性」行）。

---

## 10. SEO / GEO 技术检查表

> 本节**只记录检查项与结论**，不含任何实施动作。所有条目在实施阶段才生效。

### 10.1 索引与规范化

| 项 | 现状（`CONFIRMED`） | 状态 |
|---|---|---|
| `trailingSlash` | `always`（`astro.config.ts` build 配置） | 全站统一，无需处理 |
| Sitemap | `@astrojs/sitemap` 自动收录全部静态路由，`filter` 仅排除 noindex 前缀 | 无需手动登记新 URL；`/replacement/` 创建后自动进入 |
| `noindexLandingPaths` | `['/lp/']` | `/lp/quote/` 已排除 |
| `noindexTaxonomyPaths` | `['category', 'tag']`（`category.pathname` 已改为 `blog`，故实际排除 tag） | 标签页已 noindex |
| 静态重定向 | 11 条显式 + 自动枚举，见 §2.7 | 无 Custom 迁移债 |
| Canonical | `getCanonical()` 基于 `SITE.site` + `trailingSlash` 统一生成 | 统一，无需逐页处理 |
| `Metadata.astro` noindex 兜底 | 兜底值为 `true`，依赖 `config.yaml` 的 `robots.index: true` | **`REVIEW`**（F23）：需复核页面级 robots 与 config 的叠加结果 |
| 重复内容 | Custom 主词 4 页、Solutions 3 页、Industry/Application 12 页 | 见 §6.2 消歧规则 |
| **词族唯一性（indexation 前提）** | 首页 Title 与 H1 同义重复（G6）；`/` 与 `/custom/` 共用 `custom` 修饰词族（G1） | **消歧是 indexation 与 canonical 层面必须一致的前提**：同一 query 归属唯一页面后，canonical、sitemap、内链锚文本、Schema 实体必须全部指向该页面，**不得出现"消歧了但内链仍用旧锚文本"的半吊子状态**。见 §7.1 / §7.2 / §9.3 |
| **Title/H1 冗余检测** | 首页为唯一已确认的同义重复页（G6） | 全站改版时应逐页检查：同一页 Title 与 H1 若覆盖同一词族，须拆分 |

### 10.2 结构化数据（Schema）

| 项 | 现状 | Replacement 上线前置动作 |
|---|---|---|
| `SCHEMA_PERMISSIONS` | 5 个前缀 | **必须新增 `'/replacement/'`**（`src/lib/schema.ts`） |
| `scripts/audit-schema-strict.mjs` | 与 `src/lib/schema.ts` 同步的第二份真理 | **必须同步新增**（源码注释第 5 行明确要求） |
| `SAFE_FALLBACK_TYPES` | 不含 `Product` / `Offer` / `Service` | 未登记前 `/replacement/` 只能降级为 `WebPage` / `Article` / `FAQPage` 等 |
| `AllowedPageType` | `product-detail` / `product-hub` / `service-detail` / `service-hub` / `industry-hub` / `webpage` / `blog-post` | **需新增 Replacement 对应的 pageType**（或复用 `webpage` + 允许的实体类型，二选一，见 §11-A3） |
| Breadcrumb 标签表 | `src/utils/breadcrumb.ts` 的 `STATIC_PAGE_LABELS` 含 9 个顶层键 | **必须新增 `replacement: 'Replacement'`**，否则新 Hub 的面包屑会退化为 `humanizeSlugSegment('replacement')` → "Replacement"（恰好一致但不可靠），且子页需新增标签表 |
| `BreadcrumbList` | 由 `Layout.astro` 自动输出 | 随上述标签表同步 |
| `FAQPage` / `HowTo` | 已在多个前缀白名单中允许 | Replacement Hub 可用（白名单登记后） |

### 10.3 GEO（AI 可引用性）

| 项 | 现状 | 建议 |
|---|---|---|
| `public/llms.txt` | 存在，含 Site Structure + Knowledge Nodes + Editorial Principles + Contact | **新增 Replacement 段**；核对 Knowledge Nodes 指向的页面是否仍存在 |
| 知识节点页 | `/products/straight/bed-knife-tissue/` + `/llms/bed-knife-tissue.txt` | 保持；Replacement 建成后需决定是否新增对应节点文件 |
| 结构化问答 | 各簇已有 FAQ 数据 | Replacement Hub 的 FAQ 必须回答**可被直接引用的问题**（"Replacement 和 Custom 有什么区别？"、"我需要提供什么信息？"、"能做什么公差？"） |
| 事实一致性 | F1–F8 存在站内自相矛盾 | **这是 GEO 的最高风险项**：AI 引擎抓取到互相矛盾的事实时会降低整站可信度。核验优先级高于新增页面 |
| 实体可解析性 | `Product` / `Offer` / `Service` | 见 §4.4 P0 |

### 10.4 实施前必查清单（`RECOMMENDATION`）

1. 所有指向 `/services#maintenance` 与 `/solutions#materials` 的引用点位置与数量（改版前必须确认锚点存活）。
2. `src/navigation.ts` 的菜单结构与 `Header.astro` 的 mega menu 数据源（`_custom-mega-menu.ts`）的一致性。
3. `src/utils/breadcrumb.ts` 三张标签表（`STATIC_PAGE_LABELS` / `CUSTOM_CLUSTER_LABELS` / `APPLICATION_LABELS`）与 `src/data/_custom-cluster.ts`、`_applications-cluster.ts` 的 slug 一一对应关系。
4. `src/data/_custom-page.ts` 的 `LEGACY_CUSTOM_CATEGORY_URL` 与 `src/utils/redirects.ts` 的 `/products/custom/` 规则是否仍指向同一目标。
5. `public/llms.txt` 中列出的每一个 URL 是否都实际存在（逐条 HTTP 200 核验）。


---

## 11. 分阶段执行优先级

> **状态：全部为 `RECOMMENDATION`，尚未实施。本文档生成期间未执行任何一项。**

### P0 — 阻断项（Replacement 上线的硬前置）

| # | 事项 | 影响 | 依赖 | 状态 |
|---|---|---|---|---|
| P0-1 | `src/lib/schema.ts` 的 `SCHEMA_PERMISSIONS` 新增 `'/replacement/'` 前缀 | 决定 Replacement 页能否输出 `Product` / `Offer` / `Service`；**不登记则 build 期断言失败** | 无 | 待实施 |
| P0-2 | `scripts/audit-schema-strict.mjs` 同步新增同一前缀 | 双份真理必须一致（源码注释明确要求） | 与 P0-1 同批次 | 待实施 |
| P0-3 | `src/lib/schema.ts` 的 `AllowedPageType` 新增 Replacement 对应类型，或确认复用 `webpage` | TypeScript 类型层放行 | P0-1 | 待实施 |
| P0-4 | `src/utils/breadcrumb.ts` 的 `STATIC_PAGE_LABELS` 新增 `replacement` 标签 | 面包屑与 JSON-LD 标签正确 | P0-1 | 待实施 |
| P0-5 | **供应链事实核验启动**（F1–F8） | GEO 可信度的最高风险项；数字互相矛盾会同时伤害 SEO 与 AI 引用 | 业务方提供证明 | 待人工 |

> **顺序约束**：P0-1 ~ P0-4 必须与 `/replacement/` 页面创建在**同一变更批次**内完成，否则 build 失败。**不得先建页面后补白名单。**

### P1 — Replacement 上线（Hub + 询盘入口）

| # | 事项 | 依赖 | 状态 |
|---|---|---|---|
| P1-1 | 创建 `/replacement/`（PROPOSED P1） | P0-1 ~ P0-4 全部完成 | 待实施 |
| P1-2 | `_custom-page.ts` 的 `RFQ_PRODUCT_TYPES` 增加 `Replacement` 选项 | 无（不改字段契约） | 待实施 |
| P1-3 | `/custom/` 增加第 3 条 engagement path → `/replacement/` | P1-1 | 待实施 |
| P1-4 | 5 个 `/products/<type>/` 的 `CategoryOemCta` 增加指向 `/replacement/` 的链接与分工说明 | P1-1 | 待实施 |
| P1-5 | `/custom/reverse-engineering/oem-replacement-knives/` 增加回指 `/replacement/` 的链接 | P1-1 | 待实施 |
| P1-6 | 首页增加 Replacement 首屏入口与 CTA | P1-1 | 待实施 |
| P1-7 | Header 主导航 + mega menu 增加 Replacement | P1-1, P0-4 | 待实施 |
| P1-8 | Footer 增加 Replacement 链接 | P1-1 | 待实施 |
| P1-9 | `public/llms.txt` 增加 Replacement Site Structure 段 | P1-1 | 待实施 |
| P1-10 | 35 个 SKU 页增加「Replacement / OEM 对照」区块（识别该刀所需关键尺寸 + 如何提供信息） | P1-1；兼容性表述受 F15–F19 约束 | 待实施 |

### P2 — 消歧与定位收敛（先 REVISE，不做 301）

| # | 事项 | 说明 | 状态 |
|---|---|---|---|
| P2-1 | 首页 `REVISE`：**按方案 A 拆分 Title 与 H1 的词族**（Title = 品牌 + 泛品类词，H1 = 品牌 + 品类 + 双主题分流），并让出 `custom` 修饰词 | 不改 URL；需同步改内链锚文本（见 §9.3） | 待实施（依赖 A9） |
| P2-1b | `/custom/` 的 Title 承接独占 custom 词族，与首页 Title 覆盖不同词族 | 不改 URL、不改 H1；改动面 1 处 | 待实施（依赖 A9） |
| P2-1c | 全站 Title/H1 同义重复逐页排查（首页为唯一已确认项，其余待检） | 见 §10.1「Title/H1 冗余检测」 | 待实施 |
| P2-2 | `/solutions/` `REVISE`：降级为「行业 + 应用目录页」，H1 与首段不再与 `/applications/` 争同一意图 | **不做 301** | 待实施 |
| P2-3 | `/services/` `REVISE`：与 `/custom/` 的边界写清 | **不做 301** | 待实施 |
| P2-4 | 3 对 Industry/Application 重叠页首段改写（plastics / converting / metalworking） | 逐对消歧 | 待实施 |
| P2-5 | `/contact/` 的 `productType` 改为受控下拉 + 「其他」自由输入（**同 name，不改契约**） | 与 `worker/index.ts` 契约一致 | 待实施 |
| P2-6 | `/blog/engineering/` 归类决策与执行（注册为第 10 主题 or 归并到已有主题） | 解决 H1 显示为原始 slug 的缺陷 | 待人工决策 |

### P3 — 条件项（须先有证据）

| # | 事项 | 前置条件 | 状态 |
|---|---|---|---|
| P3-1 | 创建 `/replacement/oem-replacement-blades/`（PROPOSED P2） | **GSC 证据显示存在独立搜索需求** + 机器族兼容范围对照表（F18） | 阻塞中 |
| P3-2 | 创建 `/replacement/alternative-machine-blades/`（PROPOSED P3） | **GSC 证据 + 业务提供兼容性证明** | 阻塞中 |
| P3-3 | `/solutions/` 或 `/services/` 的 `MERGE` / `REDIRECT` | GSC 数据核对 + 业务损失评估 + 锚点迁移完成 | 阻塞中 |
| P3-4 | `/industries/<x>/` 与 `/applications/<line>/` 的合并 | 逐对 GSC 数据 + 业务评估 | 阻塞中 |
| P3-5 | 新增任何 `/replacement/<product-type>/` 平行页 | **默认禁止**；仅在证明存在独立搜索需求时单独立项 | 禁止 |
| P3-6 | `public/llms/` 下的 Replacement 知识节点文件 | P1-1 完成 + 业务提供可引用的技术事实 | 待定 |

---

## 12. 待人工确认清单

> 以下每一项都**无法由本次审计自行决定**，必须由业务方或数据提供方回答。

### 12.1 决策项

| # | 问题 | 影响 | 选项 |
|---|---|---|---|
| A1 | 成立年份究竟是 1998 还是 2008？ | 决定 F1–F3 全部表述 | 以营业执照为准，统一全站 |
| A2 | ISO 9001 的发证年份与版本（2001？2003？ISO 9001:2015？） | 决定 F2 表述 | 以证书原件为准 |
| A3 | `/replacement/` 的 Schema 实体类型选择 | 决定 P0-3 | ① 允许 `Product` + `Service` + `Offer`（最完整）② 仅 `Service` + `Article`（保守）③ 仅 `Article`（最保守，但 GEO 抽取能力弱） |
| A4 | `/services/` 的最终处置 | 决定 P2-3 与 P3-3 | ① `KEEP` + 限定为"设备与工艺" ② `MERGE` 进 `/custom/`（保留 URL 做薄页） ③ `REDIRECT` 到 `/custom/` |
| A5 | `/solutions/` 的最终处置 | 决定 P2-2 与 P3-3 | ① 保留为目录页（推荐） ② `MERGE` 进 `/applications/` ③ `REDIRECT` 到 `/applications/` |
| A6 | Industry 与 Application 三对重叠页的处置 | 决定 P2-4 与 P3-4 | ① 双方保留 + 首段改写（推荐） ② 行业页 `MERGE` 进应用页 ③ 应用页 `MERGE` 进行业页 |
| A7 | `/blog/engineering/` 的归类 | 决定 P2-6 | ① 注册为第 10 个主题 ② 文章迁入 `selection-guide` ③ 文章迁入 `material-comparison` |
| A8 | MOQ 政策是否真的是"无最小起订量"？ | 决定 F13 | 商务书面确认 |
| **A9** | **首页与 `/custom/` 的词族归属取哪个方案？** | 决定 §6.1 独占词族表、§7.1 首页规格、§7.2 Custom 规格，以及 G1 / G6 的消歧方式 | **方案 A（推荐，已在本文档按 A 落笔）**：首页主攻 `machine knife manufacturer` 并让出 `custom` 修饰词，`/custom/` 独占 `custom industrial blades`——只需改 1 页 + 1 处 Title。**方案 B**：首页扛 `custom industrial blades` 大词，`/custom/` 窄化为 `custom blade engineering`——需重整 Custom 集群 17 页的词族定位与内链锚文本，改动面与风险显著更大。**若选 B，本文档 §6.1 / §6.2 / §7.1 / §7.2 需回退重写** |

### 12.2 数据提供项

| # | 需要的证据 | 用途 | 现状 |
|---|---|---|---|
| D1 | **GSC「查询 → 页面」映射导出**（至少 16 个月） | 验证 §6 全部关键词推断、**验证 A9 消歧方案是否成立**、决定 P3-1/P3-2/P3-3/P3-4 | **不可用** —— 本文档所有关键词映射均停留在"意图推断"层级 |
| D2 | GSC 页面级展示与点击数据（按 URL 分组） | 判断 `/solutions/`、`/services/` 的实际价值 | **不可用** |
| D3 | 产能数据（年产能、F6/F7 口径统一） | 替换首页与 `/products/` 的现有数字 | **不可用** |
| D4 | 实际可售 SKU 清单（对照 F8 的 600+） | 决定 F8 是否属重大失实 | **不可用** |
| D5 | 库存 / 现货数据源 | Replacement 页的"可得性"表述 | **不可用** |
| D6 | 交期与报价时效统计 | 替换 F9 / F10 / F11 | **不可用** |
| D7 | 机器型号 → 零件号 → 可供刀型 对照表 | Replacement 页的兼容性表述边界（F18） | **不可用** |
| D8 | 客户案例的授权文件 | `/blog/case-studies/` 与任何具名引用 | **不可用** |
| D9 | ISO 9001 证书原件、EN 10204 3.1 证书样张 | `/quality/` 与两簇的共同背书 | **不可用** |

### 12.3 本文档的已知局限

1. **无搜索表现数据**。所有关键词映射、意图判定、优先级排序均为**基于站点自身结构的推断**，不含任何 GSC / GA4 / 排名工具输入。**§6.1 的独占词族表是"消歧后的目标状态"这一结构假设，不是排名预测**——消歧后能否提升表现，取决于实际 SERP 构成，必须用 GSC 验证（§12.2 D1/D2 仍不可用）。
2. **无外部分析**。未做竞品分析、未做 SERP 特征分析、未做 AI 引擎抓取实测。
3. **未执行任何改动**。文档生成期间未修改任何源码、配置、路由、页面、组件、数据文件或既有文档；未运行 build / lint / 全站验证。
4. **产品页与博客页为簇级归并**。35 个 SKU 与 117 篇文章共享簇内建议与依据，簇内差异（尤其是 SKU 的机器兼容性与文章的具名案例）需在执行阶段逐条复核。
5. **事实核验结果未知**。§8 中 23 项全部处于 `UNVERIFIED` / `NEEDS HUMAN` 状态，核验结论将直接改变页面内容规格。

---

## 附录 A：本次审计已读取的文件

**路由与页面**（`src/pages/**`，31 个物理文件全量枚举）
`index.astro`、`about.astro`、`contact.astro`、`quality.astro`、`services.astro`、`solutions.astro`、`404.astro`、`products/index.astro`、`products/[...slug].astro`、`custom/index.astro`、`custom/[subtopic]/index.astro`、`custom/[subtopic]/[leaf].astro`、`industries/index.astro`、`industries/printing-packaging.astro`、`industries/paper-tissue.astro`、`industries/food-processing.astro`、`industries/plastics-recycling.astro`、`industries/converting.astro`、`industries/metalworking.astro`、`applications/index.astro`、`applications/[line]/index.astro`、`applications/[line]/[solution].astro`、`blog/index.astro`、`blog/[category]/index.astro`、`blog/[category]/[slug].astro`、`[...blog]/[tag]/[...page].astro`、`lp/quote.astro`、`admin/images.astro`、`privacy.md`、`terms.md`、`rss.xml.ts`

**数据层**
`src/data/_custom-cluster.ts`、`_custom-page.ts`、`_custom-mega-menu.ts`、`_products-overview.ts`、`_applications-cluster.ts`、`topics.ts`、`product/*.md`（35）、`post/*.md`（117）、`facts/slitting-blade-film.yaml`

**布局与组件**
`src/layouts/Layout.astro`、`PageLayout.astro`、`CustomHubLayout`、`CustomSubtopicLayout`、`CustomEngineeringSpecLayout`、`src/components/common/Metadata.astro`、`src/components/widgets/Header.astro`、`CategoryOemCta.astro`、`CustomRfqWorkbench.astro`、`PrecisionCta.astro`、`Hero.astro`、`Features.astro`

**配置与工具**
`astro.config.ts`、`src/config.yaml`、`src/navigation.ts`、`src/lib/schema.ts`、`src/utils/permalinks.ts`、`src/utils/products.ts`、`src/utils/redirects.ts`、`src/utils/breadcrumb.ts`、`src/utils/blog.ts`、`public/robots.txt`、`public/llms.txt`、`scripts/og-image-generator.mjs`

**参考文档（只读，未修改）**
`docs/applications-architecture-blueprint.md`、`docs/category-pages-blueprint.md`、`docs/image-catalog.md`、`docs/product-nav-mega-menu-redesign.md`、`docs/product-nav-two-dimension-plan.md`、`docs/query-acquisition.md`、`docs/TCO商业模式文案重塑-实施记录.md`

## 附录 B：操作建议汇总统计

| 操作 | 数量 | 涉及范围 |
|---|---|---|
| `KEEP` | 约 220 个 URL | Custom 簇 17、Industries 7、Applications 13、Products 分类页 5 + SKU 35、SUPPORT 8、Blog 分类页 9 + 文章 117 |
| `REVISE`（可叠加在 KEEP 项上） | 42 个 URL + 2 个聚合页 | 首页（Title/H1 词族拆分）、`/custom/`（Title 独占词族）、`/solutions/`、`/services/`、5 个分类页、`oem-replacement-knives`、35 个 SKU（补 Replacement 区块） |
| `REVIEW` | 7 | `/solutions/`、`/services/`、3 对 Industry/Application 重叠页、`/blog/engineering/`、机器兼容性表述 |
| `REDIRECT`（已实施） | 11 条显式 + 自动枚举 | 博客分页迁移 + `/blog/topics/` + `/products/custom/` + 重复 SKU + 逐篇博客路径迁移 |
| `NOINDEX`（现状） | 3 类 | `/lp/quote/`、`/admin/images/`、`/tag/*` |
| `NEW` / `PROPOSED` | **3** | `/replacement/`、`/replacement/oem-replacement-blades/`、`/replacement/alternative-machine-blades/` |

> 计数口径说明：`KEEP` 与 `REVISE` 存在重叠（REVISE 是在既有 URL 上叠加的最小改动，不改变 URL 存续）。总数为审计清单条目数，不含数据驱动的博客分页与标签页变体。

---

**文档结束。本文档为只读蓝图，全部内容待人工审核后方可进入实施。**

