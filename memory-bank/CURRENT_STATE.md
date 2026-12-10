# CURRENT STATE

> 单一状态快照。每轮任务开始前先读本文件，结束时更新。

## 当前阶段

**Phase：阶段 16 完成 —— Kaipu 供应商记录经轴页聚合发布到前端（零新增产品 URL）**

## 已完成（2026-12-10）

- 新增 `scripts/supplier-aggregation/publish-axis-catalogue.mjs`：从 `raw/` + `mappings/` + `reports/` 生成前端安全目录 `src/data/_supplier-catalogue.json`（幂等、Prettier 格式化）。
- 新增 `src/data/_supplier-catalogue.ts` 类型化读取层。
- 修改 `src/pages/products/[...slug].astro`（axis 分支）：新增 "Blade types in production for this category" 区块。
- 新增 `docs/08-Kaipu产品发布执行方案.md`；更新 `src/data/supplier-aggregation/README.md`。
- 发布结果（2026-12-10 复核后）：9 个行业轴页面，**102 条唯一记录 / 109 次轴归属 / 40 个刀型条目**；形状轴整体 withheld（withheld 理由由源数据动态计算）。
- 本轮收紧的判定规则：
  - 行业归属**只用**分类页证据 + 产品名；**描述不作为行业证据**（营销文案并列多种材料）。
  - 排除非刀类（machine/die/mould/equipment 等）与家用/DIY 消费级记录。
  - 标签折叠行业页自身领域词（如 `Punching Blades` 与 `Punching Metal Blades` 合并）。
  - `published_records` 与 `axis_placements` 分开统计，避免跨行业重复计数。
- 验证：`npm run build` 通过（`✓ Completed in 27.20s`，575 个产物文件）、`check-unicode` 通过、新增文件 eslint + prettier 通过。
- 泄漏扫描（575 个 dist 文件）：`kaipu` / `nbxc` / `kai-pu` / `cape machinery` / `henglida` **0 命中**；`maanshan` 命中全部来自既有 `about` / `blog` 页（我方自厂所在地），`industrial-knife` 命中为既有 `/tag/industrial-knife/` 标签页，均非本次引入。
- 页面渲染核对：9 个行业轴全部命中目录区块且标签数量、类型数、记录数与产物一致；5 个形状轴页均**不**命中。

## 当前 system

`three-path`（页面结构 / 路由 / 内链 / Schema）—— 本次未改 Schema 与路由，仅在既有轴页内追加区块。

## 下一门禁

1. **人工裁决形状轴归属（113 条）** —— 解开后可把 `PUBLISHED_AXIS` 扩到 shape，形状轴页面即可同步显示在产刀型。
2. **人工确认行业轴多值裁决** —— 现为记录名关键词的保守裁决；描述关键词回退方案已撤回，不得复活。
3. **9 条 sitemap-only 判定** —— 决定是否作"在产"声明。
4. **241 对去重裁决** —— 决定是否合并实体（当前一律不合并，已发布集合内精确同名重复为 0）。
5. **后端 20 项供应商信息核实** —— 商务侧，与前端无关。
6. **清理 `.tmp/` 临时脚本与日志** —— 已完成（整个 `.tmp/` 目录已删除）。

## 可修改白名单

| 路径                                                      | 说明             |
| --------------------------------------------------------- | ---------------- |
| `scripts/supplier-aggregation/publish-axis-catalogue.mjs` | 阶段 16 生成器   |
| `src/data/_supplier-catalogue.json`                       | 生成物，勿手改   |
| `src/data/_supplier-catalogue.ts`                         | 类型化读取层     |
| `src/pages/products/[...slug].astro`                      | 仅 axis 分支区块 |
| `docs/08-Kaipu产品发布执行方案.md`                        | 执行方案         |
| `src/data/supplier-aggregation/README.md`                 | 数据层说明       |

## 只读（勿改）

`src/data/supplier-aggregation/raw/`（原始记录）、`mappings/`、`deduplication/`、`reports/`、`normalized/`、`src/data/product/`、`src/data/post/`、产品路由与 `astro.config.mjs`。

## 已知既有缺陷（非本次引入，勿越界修复）

- `npm run check` 有 3 个 astro check 错误：`src/pages/blog/[category]/[slug].astro` 引用不存在的 `~/utils/seo-cta`；`worker/index.ts` 缺 `ExportedHandler` / `Fetcher` 类型。
- `src/pages/products/[...slug].astro` 的 Prettier 解析错误（HEAD 版本同样报错）。
- `src/pages/products/index.astro` Prettier warn。
