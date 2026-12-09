# B2B Foreign Trade Website Structured Data (JSON-LD) Rules

## 1. 核心原则与红线 (Core Principles & Strict Prohibitions)
- **严禁滥用 `Product` 类型**：本项目为 B2B 外贸站，采用 RFQ（询盘报价）模式，页面无公开标价与在线结账功能。**默认禁止**在产品详情页使用 `@type: "Product"`，以免触发 Google Search Console (GSC) 缺失 `offers`/`price` 的报错。
- **严禁伪造数据 (No Fake Data)**：严格遵守 Google 结构化数据政策。绝不允许为了消除验证报错而在 JSON-LD 中编造假价格（如 `"price": "0"` 或 `"1"`）、假库存（`InStock`）或页面上不存在的虚假评分（`aggregateRating`）。
- **所见即所得 (Content Parity)**：JSON-LD 中的所有文本、参数、问答和图片 URL 必须与当前 Astro 页面渲染的可见 DOM 内容 100% 一致。
- **使用 `@graph` 实体关联**：所有页面的 JSON-LD 必须采用单一 `<script type="application/ld+json">` 块输出，并使用 `@context: "https://schema.org"` 与 `@graph` 数组将页面核心实体、面包屑（`BreadcrumbList`）及企业主体（`Organization`）通过 `@id` 相互关联。

## 2. 页面类型与 Schema 映射表 (Page-to-Schema Mapping)
Cline 在创建或修改 Astro 页面时，必须严格根据页面路由与业务属性选择对应的 Schema 类型：

| 页面类型 (Astro 路由示例) | 强制使用的 `@type` | 禁止使用的类型 | 核心要求与说明 |
| :--- | :--- | :--- | :--- |
| **全局 / 首页** (`src/pages/index.astro`) | `Organization` + `WebSite` | `LocalBusiness` (除非有线下零售门店) | 声明外贸企业实体、Logo、联系方式（`ContactPoint`）、社媒/B2B平台主页（`sameAs`）及站内搜索（`SearchAction`）。 |
| **B2B 产品详情页** (`src/pages/products/[slug].astro`) | `Service` 或 `TechArticle` (二选一，见下方规则) | `Product` (除非该页面明确有公开单价与 Buy 按钮) | 重点描述产品技术规格（`additionalProperty`）、材质、认证、应用场景与 OEM/ODM 制造能力。 |
| **产品分类页 / 目录页** (`src/pages/products/index.astro`) | `CollectionPage` + `ItemList` | `Product` | 仅列出当前页展示的产品名称、缩略图与详情页链接，严禁把列表页标记为单个商品。 |
| **行业解决方案 / OEM 定制页** (`src/pages/solutions/[slug].astro`) | `Service` | `Product` | 明确服务类型（`serviceType`）、目标市场（`areaServed`）及服务提供方（关联全局 `Organization` 的 `@id`）。 |
| **关于我们 / 工厂实力页** (`src/pages/about.astro`) | `AboutPage` + `Organization` | — | 补充工厂认证、生产能力描述（`knowsAbout`）与成立年份（`foundingDate`）。 |
| **技术博客 / 行业资讯 / 案例** (`src/pages/blog/[slug].astro`) | `Article` 或 `TechArticle` | — | 必须包含 `headline`、`datePublished`、`dateModified`、`author`（关联企业或专家）与 `publisher`。 |
| **常见问题模块** (任意页面包含可见 FAQ 时) | `FAQPage` | — | 仅当页面上实际渲染了对应的问答文本时才可附加到 `@graph` 中。 |

## 3. B2B 产品详情页的替代策略 (Product Page Alternative Strategy)
由于外贸产品无价格，Cline 在处理 `[slug].astro` 产品页时需遵循以下选型逻辑：
1. **标准工业品 / 零部件 / 机械设备**：优先使用 `TechArticle`（侧重技术参数与选型指南）或 `Thing` / `IndividualProduct`（**仅限**不含 `offers` 字段，且需配合 `additionalProperty` 结构化输出尺寸、材质、标准等规格表）。*注：为彻底规避 GSC 富结果报错，推荐统一使用 `Service`（将产品作为“制造与供应服务”输出）或 `TechArticle`。*
2. **高度定制化产品 (OEM/ODM)**：强制使用 `Service`，将 `name` 设为产品/定制项目名称，`provider` 指向全局 `Organization` `@id`。
3. **技术参数输出规范**：页面上的规格参数表（Specifications）应映射为 `additionalProperty` 数组（包含 `@type: "PropertyValue"`, `name`, `value`），方便 AI 搜索引擎（ChatGPT/Perplexity/Google AI Overview）提取结构化参数。

## 4. Astro 架构与组件实现规范 (Astro Implementation Rules)
- **统一组件封装**：必须创建并复用 `src/components/seo/SchemaOrg.astro` 组件，禁止在各个 `.astro` 页面中手动拼接原始 `<script>` 字符串。
- **使用 `set:html` 安全注入**：在 `SchemaOrg.astro` 中，必须通过 `<script type="application/ld+json" set:html={JSON.stringify(schema)} />` 渲染，防止 Astro 默认转义引号导致 JSON 语法错误，并自动过滤 `undefined` 字段。
- **全局 `@id` 常量管理**：在 `src/consts/site.ts` 中定义全站唯一的 `@id` 锚点，确保跨页面实体引用一致：
  - 企业主体：`https://example.com`
  - 网站主体：`https://example.com`
- **多语言与 URL 规范**：所有 `url`、`image`、`@id` 必须使用 `Astro.site` 生成完整的绝对路径（Absolute URL），若启用了 Astro i18n，需确保 `inLanguage` 字段与当前页面语言（如 `en`, `es`, `de`）严格匹配。
- **自动化面包屑**：所有非首页页面必须通过组件自动根据路由层级生成 `BreadcrumbList` 并并入 `@graph`。

## 5. Cline 生成代码前的自检清单 (Pre-Generation Checklist)
每次生成或修改涉及 SEO/Schema 的代码时，Cline 必须确认：
1. 是否误用了 `Product` 类型且包含虚构的 `offers`？ -> **必须移除**。
2. 所有图片 URL 是否为包含域名的绝对路径？ -> **必须转换**。
3. 是否通过 `JSON.stringify` 输出且无多余的 `null` 或空字符串字段？ -> **必须清理**。
4. 是否保留了 `BreadcrumbList` 与全局 `Organization` 的 `@id` 关联？ -> **必须关联**。
