# 交接文档：首页三路 Router / Replacement 落地页 / RFQ intent 全链路

> 交接时间：2026-12-05
> 依据文档：`docs/01-网站战略方向.md` §9、`docs/02-首页实施方案.md`、`docs/03-合规词替换清单.md`
> 状态：**代码侧全部完成并通过本地构建；远程 D1 迁移 + 部署验证未执行（需人工登录 Wrangler）**

---

## 1. 已完成（代码 + 本地验证）

### 1.1 首页三路 Router
| 文件 | 内容 |
|---|---|
| `src/data/_home-router.ts` | 新增。Router 数据源：三入口（图纸 / 磨损样件 / 仅有机型）+ 每条的 CTA 文案、目标 URL、`intent` 值 |
| `src/components/widgets/IntentRouter.astro` | 新增。渲染三卡 Router，数据全部从 `_home-router.ts` 注入 |
| `src/data/_positioning.ts` | 更新。定位表述保持 **Engineering-Led Supply Chain** |
| `src/pages/index.astro` | 接入 `IntentRouter`，Hero CTA 相应调整 |

三条路径的语义边界（已在页面文案中固定，勿改）：
- **图纸** → `intent=custom`
- **磨损样件** → `intent=reverse-engineering`
- **仅有机型** → `intent=replacement`（不承诺通用适配）

### 1.2 Replacement 落地页
| 文件 | 内容 |
|---|---|
| `src/data/_replacement-cluster.ts` | 新增。Replacement 页面全部文案/条款数据 |
| `src/pages/replacement/index.astro` | 新增 `/replacement/` 页面 |

页面结构：兼容性依据 → 允许偏差 → 首件确认 → 责任边界 → FAQ → CTA。
**核心合规点**：Replacement 兼容性只能通过「图纸 / OEM 件号+版本 / 实物样件」确认；仅有机型不能承诺通用适配。

### 1.3 RFQ `intent` 全链路
| 文件 | 变更 |
|---|---|
| `src/pages/contact.astro` | 新增隐藏字段 `intent` |
| `src/components/widgets/Contact.astro` | 传递 `intent` 到表单 |
| `src/components/ui/Form.astro` | 客户端读取查询参数 `?intent=*`，白名单校验后写入隐藏字段 |
| `worker/index.ts` | 读取 `formData.get('intent')`，白名单 `['custom','reverse-engineering','replacement','unknown']`，非白名单归一化为 `unknown`；INSERT 由 11 列扩到 12 列 |
| `migrations/0001_add_intent_to_inquiries.sql` | 新增。`ALTER TABLE inquiries ADD COLUMN intent TEXT DEFAULT 'unknown';`（追加在末尾，原 11 列序号不变） |
| `wrangler.toml` | 仅新增 `migrations_dir = "migrations"` + 一行注释 |

### 1.4 导航
`src/navigation.ts` 的 `headerData` / `footerData` 已加入 Replacement 入口（`docs/01` §149 要求同步）。

---

## 2. 本地验证结果（已通过）

| 检查 | 命令 | 结果 |
|---|---|---|
| 构建 | `npm run build` | ✅ 成功。产物含 `/replacement/index.html`（见 `.tmp-build.txt`） |
| Unicode | `node scripts/check-unicode.mjs` | ✅ `Unicode check passed — no mojibake detected in src/{data,pages}/**` |
| Frontmatter | `node scripts/check-frontmatter-lint.mjs` | ✅ `Frontmatter lint passed (with warnings)` — 150 条 warning 全部是既有的博客标题长度/CTA 动词问题，与本次改动无关 |
| ESLint | `npm run lint` | ✅ 无新增问题 |
| Prettier | `npm run lint` | ✅ 通过（`wrangler.toml` / `.sql` 无 parser 属预期，Prettier 不解析这两类文件） |
| Astro check | `npm run check:astro` | ⚠️ 3 项错误，判定为**既有问题**，与本次改动文件无交集 |

构建期唯一告警：`[astro-icon] Failed to load icons from "src/icons"` — 既有环境问题，非本次引入。

---

## 3. 待完成（阻塞：需要人工登录 Wrangler）

`npx wrangler` 会要求交互式下载 `wrangler@4.171.0`（本地 `node_modules` 无 wrangler），非交互环境会 EPIPE 失败。

### 步骤 1：确认认证
```bash
npx --yes wrangler@4.171.0 whoami
```
若未登录：`npx --yes wrangler@4.171.0 login`

### 步骤 2：备份远程表结构（先做！）
```bash
npx --yes wrangler@4.171.0 d1 execute inquiry-db --remote --command "PRAGMA table_info(inquiries)"
```
把输出存档，作为回滚依据。

### 步骤 3：应用迁移
```bash
npx --yes wrangler@4.171.0 d1 migrations apply inquiry-db --remote
```

### 步骤 4：验证 12 列
```bash
npx --yes wrangler@4.171.0 d1 execute inquiry-db --remote --command "PRAGMA table_info(inquiries)"
```
确认：
- 列数为 12
- 第 12 列为 `intent`，`dflt_value` 为 `'unknown'`
- 前 11 列顺序与 `worker/index.ts` 的 `bind()` 顺序一致

### 步骤 5：部署 + 在线验证
```bash
npm run deploy:verify
```
期望：`GET https://custommachineknives.com/api/inquiry` → HTTP 200 + `{"success":true,"message":"inquiry API is working"}`

⚠️ **AGENTS.md 硬约束**：如果返回 404，说明 `wrangler.toml` 的 `routes` 块被丢掉，必须恢复
```toml
routes = [{ pattern = "custommachineknives.com/api/*", zone_name = "custommachineknives.com" }]
```
并重新部署。当前 `wrangler.toml` 的 `routes` 块**未改动**，但需部署后实测确认。

### 步骤 6：功能自测
- 首页 `/` → 三卡 Router 渲染正常，每张卡链接带 `?intent=`
- `/replacement/` → 内容完整
- `/contact?intent=replacement` → 隐藏字段 `intent` 值为 `replacement`
- `/contact?intent=garbage` → 归一化为 `unknown`
- `/contact`（无参数） → `unknown`

---

## 4. 变更文件清单

**新增**
```
migrations/0001_add_intent_to_inquiries.sql
src/components/widgets/IntentRouter.astro
src/data/_home-router.ts
src/data/_positioning.ts
src/data/_replacement-cluster.ts
src/pages/replacement/index.astro
docs/06-首页Router落地交接.md   (本文件)
```

**修改**
```
src/components/ui/Form.astro
src/components/widgets/Contact.astro
src/navigation.ts
src/pages/contact.astro
src/pages/index.astro
src/types.d.ts
worker/index.ts
wrangler.toml        # 仅新增 migrations_dir
audit-results/og-image-generation-manifest.json   # 构建自动产物
```

---

## 5. 注意事项

1. **不要动** `src/pages/contact.astro` 中既有 input 的 `name` 与顺序、`src/components/ui/Form.astro` 的 fetch 契约、`worker/index.ts` 的 `bind()` 列顺序、`wrangler.toml` 的 `routes` / `[[d1_databases]]` 块。这是 `AGENTS.md` 定义的硬契约。
2. `functions/` 目录必须保持不存在。
3. `intent` 是**加法**字段，默认 `unknown`，便于统计询盘来源，不影响既有询盘。
4. 文案合规：全程保持 **Engineering-Led Supply Chain** 定位，不暗示自有重资产工厂、OEM 授权、现货库存。
5. Windows 写文件一律走 Cline `editor` 工具或 `node fs.writeFileSync(..., 'utf8')`，禁止 PowerShell 重定向。
