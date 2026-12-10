# 08 · Kaipu 产品发布执行方案（轴页聚合，零新增 URL）

> 状态：**已实施**
> 实施日期：2026-12-10
> 数据源：`src/data/supplier-aggregation/`（Kaipu 130 条 + Henglida 20 条系列记录）

---

## 1. 目标

把已抓取的 Kaipu 供应商记录安全地发布到前端，**不新增任何产品 URL**，不发布供应商身份信息，不编造规格。

## 2. 为什么不做 130 个产品详情页

实测 Kaipu 130 条记录的字段覆盖：

| 字段                                           | 覆盖                                          |
| ---------------------------------------------- | --------------------------------------------- |
| 名称 / MOQ / 描述 / 图片 URL                   | 130 / 130                                     |
| 型号                                           | 128 / 130                                     |
| `source_specifications`                        | 2 / 130（且仅含 `Model No.` 与 `Brand` 两项） |
| 材质 / 尺寸 / 厚度 / 硬度 / 应用 / 外径 / 内径 | **0 / 130**                                   |

结论：**没有任何一条记录带技术规格**。为 130 条记录各建一个详情页，会产出 130 个薄内容页 + 大量重复内容，并迫使前端"填充"规格——这违反项目红线（禁止编造规格、禁止发布来源信息、禁止薄内容）。

因此采用 **方案 A：在现有 21 个 By Shape / By Industry 轴页聚合展示**。

## 3. 落地产物

| 文件                                                      | 作用                                                        |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| `scripts/supplier-aggregation/publish-axis-catalogue.mjs` | 阶段 16 生成器（幂等）                                      |
| `src/data/_supplier-catalogue.json`                       | 前端安全产物（生成物，勿手改）                              |
| `src/data/_supplier-catalogue.ts`                         | 类型化读取层                                                |
| `src/pages/products/[...slug].astro`                      | 轴页新增 "Blade types in production for this category" 区块 |

生成器调用方式：

```bash
node scripts/supplier-aggregation/publish-axis-catalogue.mjs
```

- 幂等：输入不变则输出**字节级一致**（`generated_at` 取自源数据时间戳，非时钟）。
- 输出用仓库 Prettier 配置格式化，`npm run check:prettier` 通过。
- 不修改 `raw/`，不改产品路由。

## 4. 发布规则（硬性）

### 4.1 只发布行业轴

- **行业轴发布**：分类归属来自供应商自己的分类页（fact）。
- **形状轴不发布**：形状轴由产品名关键词推断，实测存在错分（"Food Packaging Blade" 被归入 circular 桶），发布即等于在页面上写错话。形状轴整体列入产物 `withheld` 字段。

形状轴的 withheld 理由由生成器**现场实测**并写入产物，不写死：

| 实测项                                       | 结果 |
| -------------------------------------------- | ---- |
| 130 条记录中，产品名出现形状词的数量         | 2    |
| 其中只点名一个形状的数量                     | 2    |
| 且自身描述中没有第二个形状词（无歧义）的数量 | 0    |

即：没有任何一条记录可以在不猜测的前提下确定形状归属。理由文本随数据变化，不会与事实脱节。

### 4.2 多值行业按记录名裁决

Kaipu 6 个分类中有 4 个映射到多个行业轴。若不处理，同一批记录会原样出现在两个行业页上（例如 food-processing 与 packaging 列表完全相同）。

规则：

- 分类**只对应一个**行业 → 直接发布（直接证据）。
- 分类**对应多个**行业 → 记录名本身必须点名该行业（如 `rubber|tire` → Rubber & Tire，`plastic` → Plastic Cutting），否则该记录在此页不发布。
- 判定只看 `source_product_name`，**不看分类串**——分类串本身就同时含多个行业词，会导致每条记录都命中全部候选。
- **不使用 `source_description` 作为归属证据**：实测描述是供应商营销文案，同一段文字里会同时列举多种材料（如 "plastic-paper composites, fiber-glass bioplastic mixes, or metal-reinforced recycled polymers"），关键词命中不等于该记录只服务该行业。

每条已发布记录的判定来源写入产物 `evidence` 字段（`category` / `name` / `name-both`），前端不展示。

### 4.3 排除项

| 排除                                         | 数量 | 原因                                         |
| -------------------------------------------- | ---- | -------------------------------------------- |
| `sitemap_only_possible_historical`           | 9    | 详情页存在但不在当前分类列表，不能断言"在产" |
| 非刀类记录（泵、密封件、垫片、轮子）         | 4    | 非切削刀具                                   |
| 非刀类记录（机器、模具、模具、设备）         | 5    | 弯折模 / 成型机不是刀具                      |
| 家用 / DIY 记录（household、home、creative） | 6    | B2B 工业目录不列消费品                       |
| 多值分类中记录名未点名任何行业的记录         | 4    | 见 4.2                                       |

排除数量逐页记录在产物 `excluded` 字段（`sitemapOnly` / `notABlade` / `consumerOnly` / `otherIndustry`），前端不展示。

### 4.4 永不发布的字段

供应商名称、品牌、型号、MOQ、来源 URL、来源图片、供应商描述文案、机器品牌名。全部留在 `supplier-aggregation/` 后端。

### 4.5 标签派生规则

标签全部由 `source_product_name` 派生，**不新增词汇**：

1. 去除营销形容词（`reliable` / `high quality` / `advanced` / `industrial` / …）与无类型义的填充词（`everyday` / `creative` / `projects` / …）。
2. 领域名词保留（rubber、recycling、paper、shearing、roll、foil…），刀具名词统一后置并归一（blade/knife/cutter → 同一族；saw、slitter、shear 独立成族）。
3. 归并键 = 主题词集合 + 刀具族，轻量词干化（rewinder/rewinding/rewind 同键），使 "Paper Rewinder Blade" 与 "Rewinder Paper Blade" 合并为一条。
4. 键内**折叠该页自己的行业词**：metalworking 页的 "Punching Blades" 与 "Punching Metal Blades" 是同一类型（"metal" 只是重复行业），折叠后合并为一条；发布措辞仍取自来源名称，不受影响。
5. 发布时取出现次数最多的表面形式，长度相同时取较短者。

### 4.6 去重

241 对去重候选全部为 `needs_review` / `similar_product`（confidence ≤ 0.5），**没有一条 `exact_match_candidate`**。已发布集合内精确同名重复为 0。因此**不做任何合并**：没有同一性证据时合并等于编造。产物 `policy.deduplication` 字段写明该决定。

## 5. 前端呈现

轴页（`src/pages/products/[...slug].astro`，axis 分支）新增区块：

> **Blade types in production for this category**
> N blade types are in production for this category, drawn from the M production records we hold for it. Every type below comes from a production record — send a drawing or a worn blade and we quote the matching geometry.

- 仅在该轴有已发布记录时渲染；无记录则整块不出现。
- 卡片样式沿用页面既有 `border border-slate-200 dark:border-slate-700 + shadow-sm`，未新增背景色。
- 未新增图片、未新增 CTA、未改变页面 URL。

### 各轴已发布结果

| 轴               | 在产刀型数 | 记录数 |
| ---------------- | ---------- | ------ |
| metalworking     | 9          | 30     |
| paper-cutting    | 8          | 21     |
| rubber-tire      | 5          | 12     |
| wood-garden      | 5          | 14     |
| food-processing  | 3          | 10     |
| leather-cutting  | 3          | 8      |
| plastic-cutting  | 3          | 4      |
| textile-nonwoven | 3          | 6      |
| packaging        | 1          | 4      |

合计：**102 条唯一记录**被发布到至少一个行业轴（各轴 `recordCount` 相加为 109，差额 7 条为跨轴重复归属），覆盖 **40 个刀型条目**。原始 130 条中，9 条 sitemap-only、9 条非刀类、6 条家用记录、4 条未点名行业的记录未发布。

产物 `summary` 字段同时给出 `published_records`（唯一记录）、`axis_placements`（轴归属次数）与 `source_records`（源记录总数），前端与文档均不再把"轴归属次数"说成"记录数"。

## 6. 验证

| 检查                                                              | 结果                                                                                                                    |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                                                   | 通过，550 页                                                                                                            |
| `node scripts/check-unicode.mjs`                                  | 通过，无乱码                                                                                                            |
| `npx eslint`（新增 2 文件）                                       | 通过                                                                                                                    |
| `npx prettier --check`（新增 3 文件）                             | 通过                                                                                                                    |
| 产物泄漏扫描（`kaipu` / `maanshan` / `nbxc` / `kai-pu` / `cape`） | `kaipu` / `nbxc` / `cape` **0 命中**；`maanshan` 命中全部来自既有 `about` 与 `blog` 页（我方自厂所在地），非本次引入    |
| 前端区块渲染                                                      | `dist/products/paper-cutting/`、`dist/products/metalworking/` 命中；`dist/products/circular/`（形状轴）不命中，符合预期 |

`npm run check` 存在 3 个**既有** astro check 错误（`src/utils/seo-cta` 缺失、`worker/index.ts` 类型）与 `[...slug].astro` 的**既有** Prettier 解析错误（HEAD 版本同样报错），与本次改动无关，未越界修复。

## 7. 遗留人工项

| 项                | 数量   | 说明                                     |
| ----------------- | ------ | ---------------------------------------- |
| 形状轴归属        | 113 条 | 形状为关键词推断，错分未解决；未发布     |
| 行业轴多值裁决    | 115 条 | 已用记录名关键词做保守裁决，仍需人工确认 |
| sitemap-only 判定 | 9 条   | 暂排除，未作"在产"声明                   |
| 去重裁决          | 241 对 | 未合并、未删除原始记录                   |
| 供应商信息核实    | 20 项  | 后端商务核实                             |

## 8. 明确未做

- 未创建任何新的产品 URL 或路由。
- 未把 Kaipu 记录转成 `src/data/product/` 内容文件。
- 未发布型号、品牌、MOQ、来源 URL、来源图片、供应商描述。
- 未编造任何规格值；轴页规格区仍只显示记录上真实存在的值，缺失时保持 per-drawing 话术。
- 未裁决去重候选。
