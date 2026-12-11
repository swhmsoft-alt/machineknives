# CURRENT STATE

> 单一状态快照。每轮任务开始前先读本文件，结束时更新。

## 当前阶段

**Phase：阶段 17 完成 —— `/products/` 与 `/about/` 的空白 Content 半栏改为工程蓝图工艺流程图形区块**

## 已完成（2026-12-11）

### 阶段 18：蓝图视觉增强（半调填充 + 体积感 + 品牌色点缀）

- `src/components/ui/SupplierBlueprint.astro`：钢体/刃口填充由纯渐变改为 **pattern = 渐变 + 半调网点**（`${uid}-halftone` / `-halftone-dense`，蓝色网点，径向遮罩控制受光面），新增纸张明暗洗白 `${uid}-sheet`、极弱投影 `${uid}-lift`（feDropShadow 0.20 透明度）；圆盘中心孔改为 oxide-red 关键节点（#B23A2E / #F6E7E5）。
- `src/components/ui/ProcessFlowDiagram.astro`：工位板新增半调网点层 + 板面色渐隐层（每块板自带受光方向）；PVD 涂层带与 PVD 标注改为 oxide-red；hover/focus 时工位编号牌与编号文字转为 oxide-red（CSS 选择器改为 `rect.pf-card` 以免误改屏幕层）。
- 验证：`npx astro build` 通过（✓ Completed in 21.63s）、`check-unicode` 通过、prettier 已格式化两文件、浏览器 QA 确认卡片/工位板右下网点阴影与红色涂层带可见、线稿无破图。


- 新增 `src/components/ui/ProcessGlyph.astro`：13 幅**手绘矢量工艺图标**（CAD 线框立方体 / 立铣刀 / 真空炉 / 砂轮 / PVD 涂层剖面 / CMM 探针 / 质保书 / 检验报告 / 审核 / 钢材 / 排产 / 产能 / 发运），蓝色 blueprint 线稿语言，无任何文字。
- 新增 `src/components/ui/ProcessFlowDiagram.astro`：图纸底板（网格 + 四角定位十字 + 图框标题）+ 2 列蛇形工艺链连线 + 6 个图形工位 + **底部真实刀刃剖面图**（剖面线基体 + PVD 涂层带 + BEVEL 角度标注 + 厚度尺寸线 t）。
- 新增 `src/components/widgets/ProcessFlow.astro`：左图（7 列）/ 右文案（5 列）+ 工序清单 hover/focus 联动高亮图形工位；渐进增强，无 JS 时静态可读。
- 新增 `src/data/_process-flow.ts`：节点类型（`note` 短标注 + `glyph` 图标标识）与三组流程数据。
- 替换 `/products/` 的 `capabilities` / `risk-mitigation` / `capacity` 与 `/about/` 的 `manufacturing` 四个空白 `Content` 模块；原发布文案全部保留。
- 修复首版「带框文字」实现被判定无视觉增益的问题：删除节点内长描述文字，改由图形承载视觉。
- 验证：`npx astro build` 通过（✓ Completed in 20.11s）、`check-unicode` 通过、prettier 4 文件全部 unchanged、eslint 零告警。
- 浏览器 QA（1500x1000 桌面 / 390x844 移动）：6 个工位插图完整无裁切变形、EDGE SECTION 剖面完整、移动端无横向溢出（docW=390=winW）、hover/focus 联动实测 active=1 且填充色切换为 `rgb(226,234,243)`。
- 临时脚本 `scripts/_tmp-verify-flow.mjs`、`.tmp/` 审计截图与全部日志已删除（`git status --short` 仅剩 5 个目标源文件）。

## 当前 system

`three-path`（页面结构 / 视觉组件）—— 未改 Schema、路由与 URL，仅替换既有模块的视图实现。

## 下一门禁

1. **人工裁决形状轴归属（113 条）** —— 解开后可把 `PUBLISHED_AXIS` 扩到 shape。
2. **人工确认行业轴多值裁决** —— 现为记录名关键词的保守裁决。
3. **9 条 sitemap-only 判定** —— 决定是否作"在产"声明。
4. **241 对去重裁决** —— 决定是否合并实体。
5. **后端 20 项供应商信息核实** —— 商务侧，与前端无关。

## 可修改白名单

| 路径                                                      | 说明                   |
| --------------------------------------------------------- | ---------------------- |
| `src/components/ui/ProcessGlyph.astro`                    | 阶段 17 工艺图标       |
| `src/components/ui/ProcessFlowDiagram.astro`              | 阶段 17 蓝图图纸       |
| `src/components/widgets/ProcessFlow.astro`                | 阶段 17 流程区块       |
| `src/data/_process-flow.ts`                               | 阶段 17 流程数据       |
| `src/pages/products/index.astro`                          | 仅三个 Content 模块     |
| `src/pages/about.astro`                                   | 仅 manufacturing 模块   |
| `docs/08-Kaipu产品发布执行方案.md`                        | 执行方案               |
| `src/data/supplier-aggregation/README.md`                 | 数据层说明             |

## 只读（勿改）

`src/data/supplier-aggregation/raw/`（原始记录）、`mappings/`、`deduplication/`、`reports/`、`normalized/`、`src/data/product/`、`src/data/post/`、产品路由与 `astro.config.mjs`。

## 已知既有缺陷（非本次引入，勿越界修复）

- `npm run check` 有 4 个 astro check 错误：`src/pages/blog/[category]/[slug].astro` 引用不存在的 `~/utils/seo-cta`；`worker/index.ts` 缺 `ExportedHandler` / `Fetcher` 类型；`src/pages/products/index.astro:83` 的 `existing.products.push(p)`（**已用 `git stash` 对 HEAD 版本复跑 `astro check` 确认同样报错**，非本次引入）。
- `src/pages/products/[...slug].astro` 的 Prettier 解析错误（HEAD 版本同样报错）。
- `src/pages/products/index.astro` Prettier warn。
