# /applications/ — 三维买家选型架构方案文档

> 状态：已实施（金丝雀首版）
> 实施日期：2026-12-03
> 负责人：Custom Machine Knives Engineering

---

## 1. 为什么需要 /applications/

站点此前已有三条完整的内容轴，但都不是采购工程师真正使用的搜索轴：

| 现有轴                 | 路由                         | 视角                     | 缺口                                    |
| ---------------------- | ---------------------------- | ------------------------ | --------------------------------------- |
| 刀型（Catalogue）      | `/products/<category>/…`     | 工厂视角：这是什么刀     | 买家的问题不是"我要圆刀"                |
| 工程能力（Capability） | `/custom/<subtopic>/<leaf>/` | 工程视角：我能做什么     | 不回答"我这台机器该用哪把"              |
| 行业板块（Sector）     | `/industries/<sector>/`      | 市场视角：我属于哪个行业 | 一个行业内常有 5–8 条产线，材质差异巨大 |

真实的采购查询是三维的：

```
应用（哪条产线） × 材料（切什么） × 机器（装在哪台设备上）
```

例：「我在造粒机上切 30% 玻纤尼龙，转子刀一直崩刃」——这句话同时锁定产线（造粒）、材料（玻纤尼龙）和机器（造粒机转子/定子）。三条现有轴都无法表达这个意图。

`/applications/` 补齐的正是这条三维轴。

---

## 2. 信息架构（IA）

```
/applications/                                            ← Hub：按产线选
└── /applications/<line>/                                 ← 产线页：产线选择逻辑
    └── /applications/<line>/<solution>/                  ← 三维规格页：应用×材料×机器
```

### 2.1 三层职责

**Hub 层（`/applications/`）**

- 列出全部已发布产线
- 说明"按产线选"的选择路径
- 交叉链接到 `/products/`（按刀型）与 `/custom/`（按工程能力）
- 每个产线卡显示已发布规格数量

**Line 层（`/applications/<line>/`）**

- 陈述该产线的工艺机理（如"冲击剪切而非切削"）
- 列出该产线的关键参数条
- 列出挂在该产线下的全部三维规格页
- 该产线专属 FAQ

**Solution 层（`/applications/<line>/<solution>/`）**

- 锁定三维组合，H1 即完整搜索意图
- 直接答案框（Direct Answer Box）先行给结论
- 机器与规格适配表
- 材料与涂层匹配表
- 该产线专属失效模式（2–3 条）+ 对策 + 数值目标
- 量化案例证据
- 机理说明
- 相关规格页内链
- FAQ → RFQ → CTA

### 2.2 为什么是平级新路由，而不是扩展 /industries/

`/industries/` 下的页面全部是**手写静态文件**（如 `src/pages/industries/plastics-recycling.astro`），没有 `getStaticPaths`，也没有集中数据模型。若把三维页挂到 `/industries/` 之下：

1. 需要把 6 个静态页改造成动态路由 —— 超出本次范围，且会动到已发布的 SEO 落地页 URL；
2. 行业轴（market）与产线轴（process）语义不同，买家心智里"Plastics Recycling 行业"和"造粒产线"不是同一个选择入口。

因此采用**平级新增**方案：`/applications/` 与 `/industries/` 并列，形成"按行业 / 按产线"的双入口，两者通过内链互导。

---

---

## 3. 目录与文件清单

### 3.1 新增文件（8）

| 文件                                             | 职责                                                  |
| ------------------------------------------------ | ----------------------------------------------------- |
| `docs/applications-architecture-blueprint.md`    | 本文档                                                |
| `src/data/_applications-cluster.ts`              | 数据模型层：Hub / Line / Solution 三种记录 + 类型定义 |
| `src/layouts/ApplicationsHubLayout.astro`        | Hub 布局（Hero → Features → FAQs → RFQ → CTA）        |
| `src/layouts/ApplicationsLineLayout.astro`       | 产线布局（Hero → 机理 → 规格列表 → FAQs → RFQ → CTA） |
| `src/layouts/ApplicationsSolutionLayout.astro`   | 三维规格布局（11 个模块，见 §6）                      |
| `src/pages/applications/index.astro`             | Hub 路由（薄壳）                                      |
| `src/pages/applications/[line]/index.astro`      | 产线路由（薄壳，`getStaticPaths`）                    |
| `src/pages/applications/[line]/[solution].astro` | 三维规格路由（薄壳，`getStaticPaths`）                |

### 3.2 修改文件（4）

| 文件                              | 修改点                                                           |
| --------------------------------- | ---------------------------------------------------------------- |
| `src/navigation.ts`               | Header 新增 "Applications" 下拉；Footer 新增 "Applications" 分组 |
| `src/lib/schema.ts`               | `SCHEMA_PERMISSIONS` 注册 `/applications/`（与审计脚本同步）     |
| `scripts/audit-schema-strict.mjs` | 同步 `SCHEMA_PERMISSIONS` 白名单                                 |
| `src/utils/breadcrumb.ts`         | 新增 `APPLICATION_LABELS` + `applications` 静态标签              |

### 3.3 明确不改动的文件

- `/products/` 全部页面与 `src/utils/products.ts`
- `/custom/` 全部页面、`_custom-cluster.ts`、`_custom-page.ts`
- `/industries/` 全部页面
- `worker/index.ts`、`src/components/ui/Form.astro`、`src/pages/contact.astro`（D1 契约）
- `astro.config.ts`、`package.json`、依赖

---

## 4. 数据模型

数据集中在 `src/data/_applications-cluster.ts`，视图层零硬编码文案。

### 4.1 核心类型

```ts
interface ApplicationSpec {
  label: string;
  value: string;
} // 数值条
interface ApplicationFaq {
  title: string;
  description: string;
}
interface ApplicationTable {
  caption: string;
  headers: string[];
  rows: string[][];
}
interface ApplicationSection {
  title: string;
  description: string;
}
interface ApplicationLink {
  text: string;
  href: string;
  description: string;
}
interface ApplicationFailure {
  failure;
  rootCause;
  solution;
  specs;
}
interface ApplicationCase {
  code;
  pain;
  solution;
  result;
}
```

### 4.2 三个内容记录

- `APPLICATIONS_HUB` —— Hub 元数据
- `APPLICATION_LINES: ApplicationLine[]` —— 产线记录
- `APPLICATION_SOLUTIONS: ApplicationSolution[]` —— 三维规格记录

### 4.3 扩展方式（新增一个三维页）

1. 在 `APPLICATION_SOLUTIONS` 追加一条记录（`line` 指向已有产线）；
2. 路由文件无需改动（`getStaticPaths` 自动收录）；
3. 导航无需改动（Header 下拉按产线聚合）；
4. 若新增**产线**，还需在 `APPLICATION_LINES` 追加一条，并在 `src/utils/breadcrumb.ts` 的 `APPLICATION_LABELS` 补一条短标签。

---

---

## 5. 数据来源与诚实性约束

金丝雀页（`glass-filled-nylon-rotor-knives`）的全部工程数字均来自仓库内**已发布**内容，无一处新造：

| 数据                                                | 来源                                                               |
| --------------------------------------------------- | ------------------------------------------------------------------ |
| 3/5 刀开口/闭口转子、定子配合                       | `src/pages/industries/plastics-recycling.astro`                    |
| 转子-定子间隙 0.1–0.3 mm                            | `src/data/product/granulator-rotor-knife-200x40.md`                |
| D2 / DC53 / M2 硬度区间                             | `src/data/_custom-cluster.ts`                                      |
| TiN / TiCN / CrN PVD 涂层                           | `src/data/_custom-cluster.ts`                                      |
| 真空淬火 + −196 °C 深冷处理                         | `src/data/_custom-cluster.ts`                                      |
| 强化微刃（micro-hone）                              | `src/data/_custom-cluster.ts`                                      |
| 30% GF 尼龙 16 h → 42 h 案例                        | `src/data/_custom-page.ts`（APPLICATION_CASES）                    |
| 公差 ±0.01 / ±0.02 mm、平面度 ±0.02 mm、Ra ≤ 0.4 µm | `src/pages/industries/plastics-recycling.astro` + 产品 frontmatter |
| Rapid / Cumberland / Herbold 机型族                 | 产品 frontmatter `oemRef`                                          |
| 4 次重磨                                            | `src/pages/industries/plastics-recycling.astro`                    |

### 5.1 `[MISSING SPEC]` 标记

原 `/industries/plastics-recycling/` 源文件中「定子/转子后角」一行的数字已因历史编码故障丢失（`2°—°` 形态）。本方案**不猜测**该数值，在规格表中以

```
[MISSING SPEC: rotor and bed knife clearance angles — the source record lost
these digits to an encoding fault; confirm with engineering]
```

显式标记，并列入下方"需人工确认"清单。

---

## 6. 金丝雀页模块 → 组件 → 数据 → 资产对照表

| #   | 模块                     | 组件                           | 交互逻辑                              | 数据来源                 | 图片                          |
| --- | ------------------------ | ------------------------------ | ------------------------------------- | ------------------------ | ----------------------------- |
| 1   | Hero                     | `Hero.astro`                   | CTA 锚点 `#rfq-workbench`；4 项数值条 | `solution.specs`         | `granulator-rotor-knife.webp` |
| 2   | Direct Answer            | 原生 `<section>` + 卡片        | 无                                    | `solution.answer`        | —                             |
| 3   | Machine & Spec Fit       | `CustomEngineeringTable.astro` | 横向滚动表（移动端）                  | `solution.machineFit`    | —                             |
| 4   | Material & Coating Match | `CustomEngineeringTable.astro` | 同上                                  | `solution.materialMatch` | —                             |
| 5   | Failure Diagnosis        | 原生网格卡片                   | 2 列 / 移动端 1 列                    | `solution.failures`      | —                             |
| 6   | Documented Outcome       | 原生 `<dl>` 三栏               | 无                                    | `solution.evidenceCase`  | —                             |
| 7   | Mechanism                | 原生 12 栏网格（6+6）          | 无                                    | `solution.sections`      | —                             |
| 8   | Related                  | 原生链接卡片                   | hover 边框高亮                        | `solution.related`       | —                             |
| 9   | FAQ                      | `FAQs.astro`                   | 手风琴（组件内建）                    | `solution.faqs`          | —                             |
| 10  | RFQ                      | `CustomRfqWorkbench.astro`     | `interest` 预填 `requirements`        | `solution.interest`      | —                             |
| 11  | CTA                      | `PrecisionCta.astro`           | 双按钮                                | 静态                     | —                             |

**图片资产策略**：复用 `public/images/industries/` 下已发布的工程图（SVG+WebP 双格式），不新增图片文件，符合"严禁废图"与"图片与业务强绑定"要求。

---

## 7. RFQ 与 D1 契约

- 复用 `CustomRfqWorkbench.astro`，**不新增任何表单字段**。
- `interest` 参数仅作为上下文标签展示，并由组件预填到既有的自由文本 `requirements` 字段。
- `fullName / company / email / phone / productType / quantity / materialSpec / requirements / disclaimer` 字段名与 `worker/index.ts` 完全一致。
- D1 `inquiries` 表 11 列结构不变。

---

---

## 8. SEO / Schema

- 路由：`/applications/`（Hub）、`/applications/<line>/`、`/applications/<line>/<solution>/`，统一带尾斜杠（`SITE.trailingSlash`）。
- JSON-LD：`WebPage` + `Article` + `FAQPage` + `ItemList`（Hub/Line 页）。**不含** `Product` / `Offer` / `Service` —— 这些页是选型内容页，不销售目录 SKU。
- `SCHEMA_PERMISSIONS` 已在 `src/lib/schema.ts` 与 `scripts/audit-schema-strict.mjs` **双处同步注册** `/applications/`（两文件注释明确要求同步）。
- `dateModified` 统一取 `APPLICATIONS_LAST_REVIEWED`。
- Breadcrumb：Hub/Line/Solution 三级，标签由 `src/utils/breadcrumb.ts` 的 `APPLICATION_LABELS` 提供。
- Sitemap：`@astrojs/sitemap` 自动收录全部静态路由，无需手动登记（`astro.config.ts` 的 filter 只排除 noindex 前缀）。

---

## 9. 验证清单

| 检查               | 命令                                                                                                | 期望                                  |
| ------------------ | --------------------------------------------------------------------------------------------------- | ------------------------------------- |
| Unicode            | `node scripts/check-unicode.mjs`                                                                    | `✓ Unicode check passed`              |
| 构建               | `npm run build`                                                                                     | 成功；含 `audit-schema-strict` 零错误 |
| 类型 + Lint + 格式 | `npm run check`                                                                                     | 通过                                  |
| 路由产物           | `dist/applications/index.html`                                                                      | 存在                                  |
| 产线路由           | `dist/applications/plastics-granulating-and-shredding/index.html`                                   | 存在                                  |
| 金丝雀路由         | `dist/applications/plastics-granulating-and-shredding/glass-filled-nylon-rotor-knives/index.html`   | 存在                                  |
| 第二产线路由       | `dist/applications/printing-and-packaging-converting/index.html`                                    | 存在                                  |
| 第二产线规格路由   | `dist/applications/printing-and-packaging-converting/film-and-foil-slitter-knives/index.html`       | 存在                                  |
| 第三产线路由       | `dist/applications/paper-and-tissue-converting/index.html`                                          | 存在                                  |
| 第三产线规格路由   | `dist/applications/paper-and-tissue-converting/tissue-bed-knife-micro-hone/index.html`              | 存在                                  |
| 第四产线路由       | `dist/applications/food-processing-and-hygienic/index.html`                                         | 存在                                  |
| 第四产线规格路由   | `dist/applications/food-processing-and-hygienic/stainless-serrated-blades-wet-duty/index.html`      | 存在                                  |
| 第五产线路由       | `dist/applications/metalworking-plate-shearing/index.html`                                          | 存在                                  |
| 第五产线规格路由   | `dist/applications/metalworking-plate-shearing/plate-shear-blades-guillotine-swing-beam/index.html` | 存在                                  |
| 第六产线路由       | `dist/applications/converting-trim-and-score/index.html`                                            | 存在                                  |
| 第六产线规格路由   | `dist/applications/converting-trim-and-score/trim-and-score-blades-pouch-lines/index.html`          | 存在                                  |
| Sitemap            | `dist/sitemap-0.xml`                                                                                | 含 13 条 `/applications/` URL         |

---

## 10. 后续扩展路线

按当前架构，新增一条产线的成本 = 1 条 `ApplicationLine` + N 条 `ApplicationSolution` + 1 条 breadcrumb 短标签。

候选产线（按搜索价值排序）：

1. 印刷与包装（分切 / 模切） —— ✅ 已实施（见 §10.1）
2. 造纸与生活用纸（压切 / 刮刀）
3. 食品加工（切片 / 剔骨）
4. 金属加工（剪板 / 飞剪）
5. 转换加工（修边 / 切角）

每个新产线必须先有可引用的**已发布工程数据**才建页，禁止为了凑数量而写无来源的规格。

### 10.1 已实施产线索引

| 产线                             | slug                                 | 三维规格页                                 | 状态   |
| -------------------------------- | ------------------------------------ | ------------------------------------------ | ------ |
| Plastics Granulating & Shredding | `plastics-granulating-and-shredding` | `glass-filled-nylon-rotor-knives`          | 已上线 |
| Printing & Packaging Converting  | `printing-and-packaging-converting`  | `film-and-foil-slitter-knives`             | 已上线 |
| Paper & Tissue Converting        | `paper-and-tissue-converting`        | `tissue-bed-knife-micro-hone`              | 已上线 |
| Food Processing & Hygienic       | `food-processing-and-hygienic`       | `stainless-serrated-blades-wet-duty`       | 已上线 |
| Metalworking Plate Shearing      | `metalworking-plate-shearing`        | `plate-shear-blades-guillotine-swing-beam` | 已上线 |
| Converting Trim & Score          | `converting-trim-and-score`          | `trim-and-score-blades-pouch-lines`        | 已上线 |

### 10.1.1 第二轮扩展的数据来源

新增的四条产线同样只引用仓库内已发布内容，无一处新造：

| 数据                                                             | 来源                                                                                           |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 15 µm micro-hone、18° clearance、11 → 34 天（1,200 m/min 4-ply） | `src/data/product/bed-knife-tissue.md`                                                         |
| 1,000 mm 床刀、平面度/平行度 ≤ 0.005 mm、HRC 60                  | `src/data/product/straight-blade-bed-knife-1000mm.md`                                          |
| 600–2,400 m/min、20°–24° 剪切角、13–30 gsm、8–14 / 14–22 周      | `src/pages/industries/paper-tissue.astro`                                                      |
| 420 / 440C HRC 52±2、TPI ± 0.05 mm、根部 hone 0.05–0.10 mm       | `src/data/product/serrated-blade-stainless-420-6tpi.md`                                        |
| 1.4116 / 1.4034、CIP 2–3 次/班、Ra ≤ 0.4 µm、ISO 9001:2015 §8.5  | `src/pages/industries/food-processing.astro`                                                   |
| Scallop gullet 0.8–1.5 mm、quad-cutter 12 TPI 行对齐 ± 0.1 mm    | `src/data/product/serrated-blade-scallop-6tpi.md`、`serrated-blade-quad-cutter-12tpi.md`       |
| 板厚 12 mm 低碳钢、间隙 5–10 %、斜角 1°–3° / 1°–2°、4 次重磨     | `src/pages/industries/metalworking.astro`                                                      |
| H13 HRC 55–57、2° 斜角、可逆四刃、平整度 ≤ 0.02 mm               | `src/data/product/shear-blade-600x120-swing-beam.md`、`shear-blade-1000x200-reversible.md`     |
| D2 HRC 56–58、1.5° honed bevel、Ra ≤ 0.2 µm                      | `src/data/product/shear-blade-stainless-420x80-fine.md`                                        |
| 压线深度 0.05–0.50 mm ± 0.01 mm、角度 30°–60°、TIR ≤ 0.01 mm     | `src/pages/industries/converting.astro`                                                        |
| 底刀座面 Ra ≤ 0.2 µm、匹配组、Ø 250 mm 标准坯                    | `src/data/product/circular-blade-bottom-anvil-kampf.md`、`straight-blade-converting-300x80.md` |

**仍然回避的数值**：`src/pages/industries/printing-packaging.astro` 与 `converting.astro` 中的「micro-hone 25–15 µm」下限大于上限，本轮所有页面均未引用该数值；造纸与转换页只引用有明确来源的 15 µm（`bed-knife-tissue.md`）与 5–15 µm（`slitter-blade.md`）。

### 10.2 图片归属规则（第二轮扩展时补齐的架构缺口）

首版实现中，`ApplicationsLineLayout.astro` 与 `ApplicationsSolutionLayout.astro` 把 hero 图与 JSON-LD `image` **硬编码**为 plastics-recycling 的图。扩展到第二条产线后这会造成"印刷分切页配造粒机图"的废图。

第二轮已修正：数据模型新增

```ts
export interface ApplicationImage {
  src: string;
  alt: string;
}
```

`ApplicationLine` 与 `ApplicationSolution` 各持有一个 `image` 字段，两个布局改为从数据读取 hero 图、OpenGraph 图与 JSON-LD `image`。**后续新增产线必须为该产线指定自己的图片路径**，否则会退回硬编码行为。图片一律复用 `/public/images/industries/<sector>/` 下已发布的资产，不新增图片文件。

---

## 11. 需人工确认

1. **转子/定子后角数值缺失**：源文件编码故障导致数字丢失，当前以 `[MISSING SPEC]` 标记上线。需工程侧确认实际角度区间后回填。
2. **后续产线排期**：§10 的 5 条候选产线需产品侧确认优先级与可提供的工程数据来源。
3. **源文件 micro-hone 区间数值自相矛盾**：`src/pages/industries/printing-packaging.astro` 与 `src/pages/industries/converting.astro` 中「micro-hone 25–15 µm」的下限大于上限，疑为历史编码/笔误。本轮**未引用**该数值，印刷与包装产线页只引用 `src/data/product/slitter-blade.md` 的「micro-hone 5–15 µm specified per application」。需工程侧确认原始区间后回填源文件。
4. **`APPLICATIONS_LAST_REVIEWED`**：当前仍为 `2026-12-03`（首版日期）。本轮新增了产线与规格页但未刷新该常量，以免影响金丝雀页的 `dateModified`。是否刷新为发布日请确认。
