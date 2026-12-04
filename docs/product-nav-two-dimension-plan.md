# 产品导航「按形状 + 按细分应用」双维架构改造计划

- 状态：已批准（2026-12-05），执行中
- 范围：**仅顶部导航 Products 下拉菜单**（页脚保持不变）
- 约束：**只构建文本**，不新建任何页面 / 路由 / URL；已有分类的既有 URL 全部保留

---

## 0. 现状（已核实）

| 位置 | 现状 |
| --- | --- |
| `src/navigation.ts` L10–23 | `Products` 一级链接 + 5 条扁平子链接：circular / straight / serrated / shear / granulator |
| `src/components/widgets/Header.astro` L204–218 | `dropdown-menu` 仅支持单层 `links` 数组，逐条渲染 `<a>` |
| `src/utils/products.ts` | `LEVEL1_CATEGORIES` = circular / straight / serrated / shear / granulator / custom；`buildCategoryHref()` |
| `src/data/product/*.md` | 35 个条目，归属上述 6 个 level-1 分类 |

参考实现：`Custom Engineering` 的 `mega` 宽屏面板（`src/data/_custom-mega-menu.ts` + Header L142–201），但 Products 需要的是**两列分组**，不是 hub+卡片。

---

## 1. 目标信息架构

```
Products ▼
├─ Blades By Shape
│  ├─ Circular Blades and Knives            → /products/circular/   (已有，保留)
│  ├─ Straight Blades and Flat Knives        → /products/straight/   (已有，保留)
│  ├─ Pointed Tip Blades                     → 纯文本
│  ├─ Razor Blades                           → 纯文本
│  ├─ Saw Knives and Saw Blades              → 纯文本
│  ├─ Toothed Blades and Serrated Blades     → /products/serrated/   (已有，保留)
│  ├─ Carbide Knives                         → 纯文本
│  └─ Granulator Blades and Rotors           → /products/granulator/ (已有，保留，追加于组末)
└─ Blades By Industry
   ├─ Packaging Blades                             → 纯文本
   ├─ Paper Cutting Blades                         → 纯文本
   ├─ Food Processing Blades                       → 纯文本
   ├─ Rubber and Tire Blades                       → 纯文本
   ├─ Textile Blades and Non-woven Cutting Knives  → 纯文本
   ├─ Meat and Poultry Processing Blades           → 纯文本
   ├─ Plastic Cutting Blades                       → 纯文本
   ├─ Metal Shear Knives, Metalworking Blades      → /products/shear/   (已有，保留)
   ├─ Leather Cutting Knives and Blades            → 纯文本
   ├─ Divide Machine Blade                         → 纯文本
   ├─ Machine Blade for Cutting Carton             → 纯文本
   ├─ Cardboard Cutting Blades                     → 纯文本
   └─ Split Cutting Blade for Lithium Electrode Slice → 纯文本
```

**纯文本项渲染规则**：输出 `<span>`（非 `<a>`），使用 `text-muted` 视觉降级，**不使用 `href="#"`**，不产生空锚点，不进入 `nav a[href]` 的 active-link 计算。

---

## 2. 文件清单

| 文件 | 动作 | 职责 |
| --- | --- | --- |
| `docs/product-nav-two-dimension-plan.md` | 新建 | 本计划 |
| `src/data/_product-nav.ts` | 新建 | 双维分组数据模型（纯数据，data→view 分离） |
| `src/components/widgets/Header.astro` | 修改 | `MenuLink.groups` 支持 + 桌面双列面板 / 移动端纵向分组渲染 + 面板样式 |
| `src/navigation.ts` | 修改 | Products 项改为 `groups: PRODUCT_NAV_GROUPS`；原有 5 条分类链接按上表并入分组 |

### 2.1 数据模型（`src/data/_product-nav.ts`）

```ts
export interface ProductNavEntry { text: string; href?: string; }
export interface ProductNavGroup { label: string; entries: ProductNavEntry[]; }
export const PRODUCT_NAV_GROUPS: ProductNavGroup[];
```

已有分类的 href 一律通过 `buildCategoryHref(slug)` 生成，不硬编码路径。

---

## 3. 渲染规格

- **桌面（≥768px）**：锚定式面板，左对齐，宽 ≥ 34rem，双列网格；每列顶部为组标题（小字、大写、字距加宽、`text-muted`），条目纵向排列。
- **移动端（<768px）**：沿用抽屉内纵向列表，按组堆叠，组标题保留；纯文本项同样不可点。
- **交互**：面板由 `.dropdown:hover / :focus-within` 打开（与既有下拉一致），键盘可达；点击条目后菜单收起。
- **背景纪律**：面板背景使用 `var(--aw-color-bg-page)`（等价 `bg-page`），不使用 `bg-slate-*` / `bg-gray-*` 等自定义底色；边界用 `--aw-color-rule` 细线 + 阴影。
- **暗色模式**：沿用 `var(--aw-color-*)` token，自动适配。

---

## 4. 明确不做

- 不新建任何页面、路由、redirect
- 不改 `src/data/product/*.md`、`src/utils/products.ts` 分类体系
- 不改页脚 Products 栏（保持扁平 5 条）
- 不改 `src/assets/styles/tailwind.css` 主题 token

---

## 5. 验收标准

1. `npm run build` 通过
2. `npm run check`（astro check + ESLint + Prettier + unicode lint）通过
3. 目视：桌面双列展开、移动端纵向、深色模式、hover 高亮、纯文本项不可点
4. `Products` 一级链接仍指向 `/products/`，5 个已有分类 URL 未变
