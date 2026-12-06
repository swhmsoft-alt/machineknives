---
description: 上下文占用触发交接 —— 写交接文档并切换到全新任务
---

# /newtask — 上下文交接工作流

当会话上下文占用达到阈值时执行本工作流：把当前任务的完整状态落盘成一份交接
文档，然后开启一个干净的新任务继续，避免上下文超限导致的截断与信息丢失。

本文件是 Cline 工作流，调用方式为 `/newtask.md`（Cline 的内置 `/newtask`
命令依然独立存在，两者并存，不冲突）。

## 1. 何时触发

满足以下任一条件即执行：

1. **自动触发**：`node scripts/context-usage.mjs` 输出的 `trigger` 字段为 `true`。
2. **人工触发**：用户在 Cline 状态栏看到 Context 占用逼近上限，或直接要求
   “交接 / 收尾 / 开新任务”。
3. **告警触发**：Cline 自身发出上下文告警。

> **人工触发时必须无条件执行完整流程**（Step 1 → Step 5），禁止因为“占用看起来
> 还很低”而跳过 Step 3 写文档。触发方式只影响“为什么做”，不影响“做什么”。

> 判定阈值、token 换算系数、上下文窗口解析逻辑**全部只写在
> `scripts/context-usage.mjs` 顶部常量区**。本文件与 `AGENTS.md` 只描述语义，
> 禁止硬编码百分比或字节数，避免三处漂移。

## 2. 执行步骤

### Step 1 — 停止扩张，立刻收敛

停止一切工具调用。不要再读文件、不要再改代码。当前任务必须停在一个
**可交接的状态**：要么已完成并通过验证，要么已明确卡在某一步。

### Step 2 — 取实测占用

```bash
node scripts/context-usage.mjs
```

把输出的 `usedTokens` / `contextWindow` / `percent` / `source` 原样记入交接
文档。

**来源语义（由脚本给出，禁止自行改写）**：

| source | 含义 | 交接文档如何表述 |
| --- | --- | --- |
| `cline-session-history` | 权威值，来自 Cline 真实会话历史的 token metrics | 直接引用数值 |
| `ledger` | 估算值，来自 agent 自记台账 | 必须注明「台账估算，非实测」 |
| `unknown` | 两个来源都不可用（`usedTokens` 为 `null`） | 必须注明「占用未知，未能实测」，**不得**写成 0% 或「占用很低」 |

> `reliable: false` 时不得声称会话安全。

### Step 3 — 写交接文档（不可跳过）

- 路径：`docs/handoff/YYYY-MM-DD-<主题简述>.md`
- 目录不存在则先创建（`docs/handoff/`）。
- **必须用 Cline `editor` 工具或 Node `fs.writeFileSync(..., 'utf8')` 写入**，
  严禁 PowerShell `>` / `Out-File` / `Set-Content`（zh-CN Windows 会把 UTF-8
  静默降级为 GBK）。UTF-8 无 BOM。
- 固定小节，一节都不能少：

```markdown
# 交接：<主题>

- 交接时间：<ISO 时间>
- Context 占用：<usedTokens> / <contextWindow> tokens（<percent>%），来源：<source>

## 1. 当前目标
<本任务要达成什么，一句话>

## 2. 已完成项
- [x] <具体做了什么，落到文件/函数级别>

## 3. 未完成项与下一步
- [ ] <下一步做什么> ← 下一步起点
- [ ] <其余待办>

## 4. 修改文件清单
| 文件 | 改动 | 状态 |
| --- | --- | --- |
| `path/to/file.ts` | <改了什么> | 已验证 / 未验证 |

## 5. 关键决策与约束
- <决策 A 及其理由>
- <踩过的坑 / 必须遵守的约束>

## 6. 验证状态
- `npm run build`：通过 / 未运行 / 失败（原因）
- `npm run check`：通过 / 未运行 / 失败（原因）
- `node scripts/check-unicode.mjs`：通过 / 未运行 / 失败（原因）

## 7. 新任务首条消息模板
<见下方模板，原样复制给新任务>
```

### Step 3.5 — 产物校验（强制，不通过不得进入 Step 4）

写入后立刻确认交接文档**真实存在于磁盘**：

```bash
node -e "const fs=require('fs');const p='docs/handoff/<文件名>.md';console.log(fs.existsSync(p), fs.statSync(p).size)"
```

- 文件不存在或 size 为 0 → 写入失败，**重写一次**；仍失败则停止并在对话中报告失败原因。
- 文件存在 → 继续 Step 4。
- 禁止在未落盘的情况下宣称「交接已完成」。

### Step 4 — 输出交接摘要

在对话中输出：交接文档路径 + 关键结论（目标 / 已完成 / 下一步 / 验证状态）
+ 第 7 节的新任务首条消息模板。

### Step 5 — 归档台账并提示开新任务

```bash
node scripts/context-usage.mjs --reset
```

然后明确提示用户：**执行内置 `/newtask` 开启新任务**，并把第 7 节模板作为
新任务的第一条消息发送。

## 3. 新任务首条消息模板

```
继续 machineknives 项目的工作。先读取交接文档 <交接文档路径>，
以它为唯一事实来源恢复上下文。不要重读整个 docs/ 目录，不要重复
已完成的工作，直接从「未完成项与下一步」的第一条继续。
```

## 4. 红线

- 不得把未完成的工作写成已完成；未验证的必须标「未验证」。
- `[MISSING SPECIFICATION]` / `[MISSING SPEC: ...]` 标记必须**原样搬运**到
  交接文档，并在「需要人工确认」中列出。
- 不得在交接文档里编造构建/测试结果——只写实际跑过的命令与真实输出结论。
- 不得为了交接而扩大改动范围；交接文档只描述现状，不做重构。
- 交接完成后必须执行 `--reset` 归档台账，让新任务从零开始计量。

## 5. 命令执行失败时的降级规则

在 Windows + Cline 环境下，终端输出**可能无法被 shell 集成捕获**（命令返回
「Command completion could not be observed」）。此时：

1. **同一命令最多重试 1 次**。第二次仍失败即停止重试。
2. 改用「重定向到临时文件 + 定向读取」的降级路径：
   ```bash
   node some-script.mjs > .tmp_out.txt 2>&1
   ```
   然后用 read_files 读取 `.tmp_out.txt`。
3. 若需要结构化输出，**写一个临时 .mjs 脚本**执行探测，把结果 `console.log`
   到 stdout 再重定向进临时文件，然后读文件。禁止在 shell 里拼复杂管道。
4. **禁止把探查当成交付**。连续两次工具失败后必须收缩范围、回到主任务，
   不得用探查结果代替实际产物。
5. 探查用的临时文件（`.tmp_*`）在任务结束前清理。

## 6. 交接完成的判定标准

只有同时满足以下三条，才算「交接完成」：

- [ ] `docs/handoff/` 下存在本次会话新建的交接文档（Step 3.5 校验通过）
- [ ] 交接文档含全部 7 个固定小节，且占用数据来自脚本实际输出
- [ ] `node scripts/context-usage.mjs --reset` 已执行，台账已归档
