# 严格的 URL 与路径控制协议 / Strict URL & Path Control Protocol

## -1. SESSION BOOTSTRAP — 无条件首动作 / UNCONDITIONAL FIRST ACTION

> **优先级高于本文件其余全部条款。** 触发时机：**会话的第一条用户消息**（任何内容）。
> 完整流程见 `.clinerules/workflows/newtask.md`。

**必须先做：**
1. 读 `memory-bank/CURRENT_STATE.md`（唯一状态快照，≤2KB）。**不要**一上来读 `activeContext.md` 全文。
2. 判定任务所属 system（四选一，不可空缺）：`three-path`（页面结构/路由/内链/Schema）· `content-quality`（**仅** blog 正文）· `media`（媒体生成）· `infra`（构建工具链）。
3. 输出「会话上下文摘要」：当前 Phase / 当前 system / 下一门禁 / 可动白名单。
4. 写会话态：`node scripts/check-session-context.mjs --write --system "<sys>" --phase "<phase>" --next-gate "<gate>"`

**硬约束：**
- 摘要未输出前，**禁止**写代码 / 改文件 / 跑构建。
- **`content-quality` 是 blog 正文专用系统。** 绝不可用它决定 URL、路由、内链或 Schema；`three-path` 也绝不可用来裁决 blog 正文质量。跨系统混用是本项目已发生过的真实事故。
- 改完代码跑 `node scripts/check-system-belonging.mjs --ci` 确认无跨系统串改。

---

## 0. HIGHEST PRIORITY: STOP IMMEDIATELY UPON TASK COMPLETION
- **Strict Task Scoping**: Process ONLY the explicit task or question requested by the user. Do NOT autonomously expand scope, perform unsolicited refactoring, optimize secondary code, alter configurations, install packages, or create git commits/pushes.
- **Completion Criteria & Immediate Halt**: You MUST immediately cease all tool calls, command executions, and further reasoning, and output the "Completion Checklist" when ANY of the following conditions are met:
  1. The user's specific query has been directly answered.
  2. Requested code changes are made AND necessary build/lint validations pass.
  3. A blocker is encountered requiring human decisions or missing inputs.
  4. The same issue fails after 3 consecutive attempts (3-Strike Lock).
  5. You are uncertain whether the task is complete (treat as "Pending Confirmation" and STOP immediately).
- **Post-Tool Self-Inspection**: After every command, file read/write, or search, ask yourself: *Is the request already satisfied? Do I have sufficient info to deliver?* If YES, STOP IMMEDIATELY. Never run extra tools under the pretext of "double-checking."
- **Human Authorization Required**: Never enter a new iteration without explicit user confirmation (e.g., "proceed", "fix this").
- **Mandatory Final Output**: Upon halting, output ONLY the following structured format:

## 🚨 核心红线 / Critical Red Lines
* **[中文]** 严禁在未经过用户明确调研和授权的情况下，自主设计、伪造、修改或调用任何网站/项目内的 URL 或文件路径。
* **[EN]** It is ABSOLUTELY FORBIDDEN to design, fabricate, modify, or invoke any website/project URL or file path without explicit prior research and user authorization.

## 1. 行为准则 / Behavioral Rules
* **[中文] 禁止捏造链接**：绝对禁止猜测、随意制定新的 URL 路由或更改现有 URL。
* **[EN] No Link Fabrication**: Never guess, arbitrarily create new URL routes, or alter existing URLs.
* **[中文] 重点防御内链**：禁止在项目内部链接（Internal Links）或页面跳转中伪造任何不存在的 URL 或路径。
* **[EN] Strict Internal Link Protection**: Do not fabricate non-existent URLs/paths in internal links or page redirections.

## 2. 强制执行机制 / Mandatory Enforcement Mechanism
* **[中文] 前置确认机制**：在需要新增或修改任何 URL/路径之前，必须向用户展示计划方案，并获得明确的同意后方可写入代码。
* **[EN] Pre-Approval Mechanism**: Before adding or modifying any URL/path, you MUST present the proposed schema to the user and obtain explicit approval before writing code.
* **[中文] 现有路由优先**：必须优先调研、检索和复用项目中已有的路由表或现有的目录结构。
* **[EN] Existing Route Priority**: You must prioritize researching, indexing, and reusing established route tables or existing directory structures in the project.

## Terminal Environment Rules:
1. The current active terminal is PowerShell on Windows. Use PowerShell-compatible syntax (semicolons `;` instead of `&&`, `Select-String` instead of `grep`, `Get-Content` instead of `cat`).
2. For long-running builds, detach via `Start-Process npx.cmd astro build -RedirectStandardOutput build.log` to avoid 60s shell-integration timeout.
3. ALWAYS quote paths containing square brackets (e.g., `'src/pages/[...slug].astro'`) — PowerShell treats `[...]` as glob.

## Rule: Technical CAD Blueprint SVG Visual & Architecture Standard

1. Visual Default & Aesthetic
When creating new diagrams, process flows, technical illustrations, or structural UI graphics, **default to a "Technical CAD Blueprint" vector SVG style** instead of raster images or generic flat icons:
- **Linework**: Crisp hairline strokes (`1px`–`1.5px`), technical drafting aesthetics, dashed dimension lines (`stroke-dasharray`), centerlines, crosshair alignment marks (`+`), and subtle engineering grid backgrounds.
- **Color Tokens**: Strictly bind to existing CSS variables / Tailwind theme colors (e.g., `currentColor`, `var(--aw-color-primary)`, subtle slate/gray borders) so light/dark modes remain consistent.

2. Typography & Font Boundary (CRITICAL)
To maintain visual unity with the site's self-hosted **Inter** font (`var(--font-inter)`) while respecting real-world ISO/ASME engineering drafting conventions, follow this strict boundary:

- **Inline UI & Diagram Components (`*.astro` components)**:
  - **MUST** inherit the site font: `font-family="var(--font-inter), sans-serif"`. **Never** hardcode `ui-monospace` or `monospace`.
  - Preserve the "technical blueprint" feel by applying uppercase labels (`text-transform: uppercase`), tight-to-wide tracking (`letter-spacing="0.06em"` to `"0.1em"`), and tabular numerals (`font-variant-numeric: tabular-nums`) for specifications/tolerances.
- **Standalone Product Blueprint Assets (`public/images/products/axis-*-blueprint.svg`)**:
  - **DO NOT** convert these to inline SVGs, **DO NOT** embed base64 fonts, and **DO NOT** modify `src/pages/products/[...slug].astro` to change how they render.
  - Keep them loaded via standard `<img>` tags with descriptive `alt` attributes for SEO, preserving their standalone monospace CAD dimension styling.

3. Scope of Execution
- Apply the Inter font migration **only** to existing inline SVG components (`BladeBlueprint.astro`, `SupplierBlueprint.astro`, `ProcessFlowDiagram.astro`, `ProcessGlyph.astro`, etc.).
- Apply the full Technical CAD Blueprint standard to **all newly created** diagrams and visual components going forward.

## 视觉与体验设计原则 (UI & UX Design Principles)


 - 1. 内容与业务底线

• 零内容篡改：任何视觉优化都必须 100% 保留现有的文案、数据指标与路由链接，不得为了排版美观而删减技术细节或 SEO/GEO 文本。
• 工程总包调性：整体视觉必须克制、冷静、精准，体现技术图纸与工业规格书的秩序感，避免夸张营销风或花哨装饰。

 - 2. 长页面与多模块降噪原则

• 控制阅读行宽与呼吸感：避免大段文字横向铺满整个屏幕，严格控制单行阅读宽度，拉大模块与段落之间的留白间距，消除“文字墙”的压迫感。
• 建立模块节奏起伏：长页面相邻模块之间必须通过背景明暗对比或视觉重量变化建立清晰的边界，避免所有模块平铺直叙导致视觉疲劳。
• 高密度信息折叠化：遇到多条目的长列表（如众多型号、繁杂参数或长篇问答），优先采用分类切换或折叠展开的方式收拢首屏高度，让用户按需查阅，而不是一股脑摊开。
• 文字密集区采用双栏分流：对于说明性文字较多的板块，避免单栏从头排到尾，优先采用“左侧标题引导 + 右侧结构化条目”的视觉分流，减轻阅读负担。

 - 3. 卡片与网格秩序原则

• 强制基线对齐：同一排并列的指标、数字或短语，必须控制字号比例以确保单行完整显示，杜绝因个别词换行导致的上下错位。
• 统一的工业网格语言：多卡片并列模块应保持统一的细线边框、左对齐排版与编号秩序，呈现精密规格铭牌的一致性。
• 限制单卡信息层级：每个独立卡片或网格单元内部最多保留 3 个视觉层级（编号/微标 + 核心标题 + 精简说明），杜绝元素堆砌。