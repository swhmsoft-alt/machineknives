# 分类页工程化改造开发文档（Blueprint）

- 状态：已批准 / 已实施（P0–P5 完成，待最终验收）
- 编写日期：2026-12-02
- 实施日期：2026-12-02
- 适用路由：/products/circular/、/products/serrated/、/products/granulator/、/products/straight/、/products/shear/
- 参照母版：/custom/（CustomHubLayout.astro + src/data/_custom-page.ts + src/data/_custom-cluster.ts）

---

## 0. 纠偏：代码现状与提案假设的差异

| 提案假设                                                                     | 代码实际情况                                                                                                                                                                        | 影响                                                                         |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| 存在 `[category].astro`，改它即可                                            | **不存在**。分类页与产品详情页同在 `src/pages/products/[...slug].astro`，通过 `getStaticPaths()` 注入的 `props.kind === 'category' \| 'product'` 分支渲染                           | 改造点是 `[...slug].astro` 的 category 分支（L340–436），不是新建文件        |
| 分类卡片只有 Material / Hardness 两个字段                                    | 属实，但 schema 层已有 `coating`、`applications`、`subcategories` 未在卡片上展示                                                                                                    | 卡片升级可先展示已有字段，OEM Ref / Stock / Lead Time 需**新增 schema 字段** |
| 圆刀页有两条重复的 Ø250 测试数据                                             | 属实：`src/data/product/circular-blade-slitting-250mm.md` 与 `src/data/product/slitter-blade.md` 标题均为 Ø250；前者带 `[MISSING SPEC]` TODO 尾巴                                   | 删除其一                                                                     |
| 站点已有 Coating Comparison / Material Comparison / Material Grade Converter | 属实：`src/data/topics.ts` 定义了这些 slug，`topicHref()` 可直接引用                                                                                                                | 内链无需新建页面                                                             |
| 分类页底部要嵌入带 Print-to-Part / Reverse-Engineering 切换的表单            | **组件已存在且已具备该切换**：`src/components/widgets/CustomRfqWorkbench.astro`，`productType` radio 来自 `RFQ_PRODUCT_TYPES`，并支持 `interest` prop 把上下文预填进 `requirements` | **零新建成本**，复用即满足需求，不破坏 Worker 字段契约                       |
| 需要为圆刀页单独抽 2 条失效诊断                                              | `FAILURE_MATRIX` 在 `src/data/_custom-page.ts`（4 条全量），`FailureMatrix.astro` 硬编码该常量                                                                                      | 给组件加 `rows` prop 即可取子集，/custom/ 行为零变化                         |

### 现存产品清单（改造前基线）

| 文件                                                  | 分类       | 状态                                    |
| ----------------------------------------------------- | ---------- | --------------------------------------- |
| `src/data/product/circular-blade-slitting-250mm.md`   | circular   | 重复项，含 `[MISSING SPEC]` TODO → 删除 |
| `src/data/product/slitter-blade.md`                   | circular   | 保留为 Ø250 主款（内容最完整）          |
| `src/data/product/bed-knife-tissue.md`                | straight   | 保留                                    |
| `src/data/product/serrated-blade-teeth-per-inch.md`   | serrated   | 保留                                    |
| `src/data/product/granulator-rotor-knife-200x40.md`   | granulator | 保留（清理 `[MISSING SPEC]` 占位）      |
| `src/data/product/shear-blade-guillotine-300x60.md`   | shear      | 保留（清理 `≥?` 占位）                  |
| `src/data/product/custom-blade-reverse-engineered.md` | custom     | 不在 5 个分类内，**不动**               |

改造后实际结果（脚本核验 `src/data/product/*.md` 的 frontmatter `category`）：circular 9 + serrated 9 + granulator 6 + straight 6 + shear 4 = **34 个条目**（不含 custom 分类的 `custom-blade-reverse-engineered.md`）；其中新增 28 个 .md、修改 6 个、删除 1 个重复项。

---

## 1. 目标：分类页 6 段式结构

| #   | 段                                          | 来源                                       | 现状         | 动作                                                              |
| --- | ------------------------------------------- | ------------------------------------------ | ------------ | ----------------------------------------------------------------- |
| 1   | Hero + 硬指标条                             | `Hero.astro`                               | 仅标题+描述  | 追加 3 条硬指标（公差 / 跳动 / 交期）                             |
| 2   | Standard SKUs 卡片区                        | `categoryDirectProducts`                   | 2 张重复卡   | 清理重复 → 6–9 张；增加 OEM Ref / Application / Stock / Lead Time |
| 3   | Technical Specification & Capability Matrix | **新增** `CategorySpecMatrix.astro`        | 无           | 几何型态表 × 适用基材 + 精度控制标准                              |
| 4   | 分类专属失效诊断块                          | **新增** `CategoryFailureDiagnostic.astro` | 无           | 每分类 2 条痛点（失效 → 根因 → 处方 → 内链工具）                  |
| 5   | 双路径 Custom Geometry & Grade 横幅         | **新增** `CategoryOemCta.astro`            | 泛泛文案     | Path 1 OEM 平替 / Path 2 来样 1:1 逆向测绘                        |
| 6   | 轻量 RFQ 表单                               | **复用** `CustomRfqWorkbench.astro`        | 只有跳转按钮 | 内嵌表单，`interest` 预填当前分类                                 |

---

## 2. 架构与文件清单

### 2.1 新建文件

| 文件                                                     | 职责                                                            |
| -------------------------------------------------------- | --------------------------------------------------------------- |
| `src/data/_category-engineering.ts`                      | 分类工程内容模型（纯数据，data→view 分离）                      |
| `src/components/widgets/CategorySpecMatrix.astro`        | 段 3：规格矩阵（真实 HTML table + `<caption class="sr-only">`） |
| `src/components/widgets/CategoryFailureDiagnostic.astro` | 段 4：分类失效诊断表 + 博客工具内链                             |
| `src/components/widgets/CategoryOemCta.astro`            | 段 5：双路径横幅，内部复用 `PrecisionCta.astro`                 |
| `src/components/widgets/CategorySkuCards.astro`          | 段 2：SKU 卡片网格                                              |

### 2.2 修改文件

| 文件                                 | 修改点                                                                                               |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `src/content.config.ts`              | product schema 新增 4 个可选字段（oemRef / applicationNote / availability / leadTime）               |
| `src/pages/products/[...slug].astro` | category 分支重排为 6 段；product 分支**不动**                                                       |
| `src/utils/redirects.ts`             | 补 301：`/products/circular/circular-blade-slitting-250mm/` → `/products/circular/slitter-blade/`    |
| `src/data/product/*.md`              | 删除 1 个重复项；新增 28 个 .md、修改 6 个（合计 34 条）；清理 `[MISSING SPEC]` / `≥?` / TODO 占位符 |

> 注：`FailureMatrix.astro` 未改动 —— 分类页的失效诊断由新增的
> `CategoryFailureDiagnostic.astro` 独立承载（数据来自 `_category-engineering.ts`），
> 因此 `/custom/` 的既有矩阵行为完全不变。

### 2.3 不动的文件（硬边界）

- `src/data/_custom-page.ts`、`src/data/_custom-cluster.ts`、`src/layouts/CustomHubLayout.astro`：只读。
- `worker/index.ts`、`src/components/ui/Form.astro`、`src/pages/contact.astro`、`wrangler.toml`：绝对不动。
- `src/config.yaml`、`astro.config.ts`、`package.json`：只读。

---

## 3. 数据契约

### 3.1 product schema 新增字段（`src/content.config.ts`）

```ts
{
  /** OEM 机型 / 原厂料号平替引用。 */
  oemRef: z.string().optional(),
  /** 主应用一句话。 */
  applicationNote: z.string().optional(),
  /** 供货状态，用于卡片现货标签。 */
  availability: z.enum(['In Stock', '2-3 Weeks', '4-6 Weeks', 'Made to Order']).optional(),
  /** 交期补充说明。 */
  leadTime: z.string().optional(),
}
```

全部 optional，现有文件零改动即可通过 schema。`excerpt` 在 product schema 里是 optional，但 frontmatter lint 要求 80–160 字符且建议带 CTA 动词。

### 3.2 `src/data/_category-engineering.ts` 数据结构

`CategoryEngineering` = `{ key, rfqInterest, heroSpecs, geometryProfiles, precisionTargets, diagnoses, oemMachineLines }`，导出 `CATEGORY_ENGINEERING: Record<Level1CategoryKey, CategoryEngineering>`。

### 3.3 内链目标（已存在）

`coatings-comparison`、`material-comparison`、`material-grade-converter`、`materials-encyclopedia`、`troubleshooting`、`selection-guide` —— 全部用 `topicHref()` 引用。

---

## 4. 各分类内容要点

- **circular（8）**：Ø100×20×1.0 薄膜、Ø150×25.4×1.5 纸张/胶带、Ø250×50×2.0 重型分切、Ø300×60×3.0 瓦楞；OEM 平替 Tidland / Dienes、Kampf / Atlas 下刀、Bielomatik 中心刀。诊断：粘刀熔边（Ra ≤ 0.1 µm + PTFE/DLC）、玻纤崩刃（DC53 深冷 / 超细晶粒硬质合金）。精度：外径 ± 0.01 mm、跳动 ≤ 0.003 mm、Ra ≤ 0.1 µm。
- **serrated（8）**：Ishida / Multivac / Ulma / Bosch 平替；TPI 6–32，齿型 V / Hook / Scallop。诊断：齿根崩齿、拉丝毛边。
- **granulator（5）**：Rapid / Cumberland / Herbold 动刀 + 定刀组合；四刃可翻转刃口、动定刀间隙 0.1–0.3 mm。诊断：玻纤崩刃、异物冲击断刀。
- **straight（4）**：横切刀 / 修边直刀；长刀平面度 ≤ 0.005 mm；含 1200 m/min 组织纸床刀 15 µm 微刃磨 + 18° 后角实证。诊断：跑偏震颤、卷边毛刺。
- **shear（3）**：300×60 / 600×120 / 1000×200；1.5°/2°/3° 刃口角；大型机床 + 热处理实力。诊断：刃口崩裂、整体断裂。

---

## 5. 实施顺序

| 阶段 | 内容                                                                   |
| ---- | ---------------------------------------------------------------------- |
| P0   | 删除重复产品；扩展 schema；新建 `_category-engineering.ts`             |
| P1   | 新建 4 个 widget，接入 `[...slug].astro` category 分支                 |
| P2   | 接入 `CustomRfqWorkbench`                                              |
| P3   | 扩到 5 个分类数据                                                      |
| P4   | 补齐 21 个产品 .md 条目（每批 ≤ 4 个文件）                             |
| P5   | `npm run build` + `npm run check` 全绿；`npm run check:unicode` 必须 ✓ |

---

## 6. 样式与工程红线

- 背景：全站唯一 `bg-page`；卡片 `border border-slate-200 dark:border-slate-700` + `shadow`；禁止 `bg-slate-*` / `bg-gray-*` / `bg-blue-*` 作底色。
- 表格用真实 `<table>` + `<caption class="sr-only">` + `scope`，参数列 `font-mono`。
- 12 列栅格 `lg:col-span-7` / `lg:col-span-5`。
- 每页仅 1 个 `<h1>`。
- UTF-8：只用 editor 工具或 Node `fs.writeFileSync(..., 'utf8')`；写完跑 `node scripts/check-unicode.mjs`。
- 禁止全局字符串替换；先读、定位唯一上下文、再定点替换。

---

## 7. 风险

| #   | 风险                                                | 处理                                                          |
| --- | --------------------------------------------------- | ------------------------------------------------------------- |
| R1  | OEM 原厂 Part Number 无公开权威来源                 | 只写机型系列名 + 通用规格，**不编造具体料号**                 |
| R2  | 现货状态属运营事实                                  | 统一 `availability: '2-3 Weeks'`；"In Stock" 待人工确认后再用 |
| R3  | 硬指标属典型能力值                                  | 产品页保留"最终以工程报价确认为准"免责句                      |
| R4  | 表单 id 固定 `custom-rfq-form`                      | 分类页每页仅渲染一次，无冲突                                  |
| R5  | 新增条目触发 llms/okf 构建脚本                      | P5 构建时验证                                                 |
| R6  | 删除重复项造成死链                                  | 同步在 `src/utils/redirects.ts` 补 301                        |
| R7  | frontmatter lint 要求 title + 24 字符后落在 [50,60] | 新产品 title 原始长度 26–36 字符                              |

---

## 8. 需人工确认的遗留项

1. `oemRef` 是否允许出现真实原厂 Part Number（无依据时只写机型系列名）。
2. "In Stock" 对应的真实安全库存 Ø/厚度清单。
3. 新产品条目正文深度（全量版 vs 三段式精简版）——本次执行采用**中等深度**：Overview + 规格表 + 应用/OEM + 工程注，不写 FAQ。
