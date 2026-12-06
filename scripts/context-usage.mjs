#!/usr/bin/env node
/**
 * scripts/context-usage.mjs — 会话上下文占用估算器（阈值单一来源）
 *
 * 为 `.clinerules/workflows/newtask.md`（/newtask.md）提供机器可读的
 * 上下文占用判定：usedTokens / contextWindow / percent / trigger。
 *
 * 数据来源（优先级从高到低）
 *   1. 主源：Cline 真实会话历史 —— ~/.cline/data/sessions/<id>/<id>.messages.json
 *      中最后一条 assistant 消息的 metrics.inputTokens（权威值）。
 *   2. 辅源：agent 自记台账 `.clinerules/state/context-ledger.jsonl`
 *      每行一条 JSON：{ ts, kind, latin, cjk, other }，kind ∈ user | assistant | tool | system。
 *   3. 均不可用时 source = "unknown"，usedTokens = null —— **不得**用 0 冒充安全。
 *
 * 设计约束
 *   - 不读取 Cline 内部 SQLite 状态，避免扩展升级即失效。
 *   - 台账缺失或损坏时降级，绝不虚报占用。
 *
 * 用法
 *   node scripts/context-usage.mjs                          # 输出占用报告 JSON
 *   node scripts/context-usage.mjs --reset                  # 归档台账并新建空台账
 *   node scripts/context-usage.mjs --append tool --file a.ts   # 按文件内容精确登记
 *   node scripts/context-usage.mjs --append assistant --chars 1200 --cjk 300
 */

import {
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  mkdirSync,
  appendFileSync,
  readdirSync,
  statSync,
} from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/* ------------------------------------------------------------------ *
 * 阈值与换算常量 —— 全项目唯一来源
 * 规则文件 / AGENTS.md 只描述语义，禁止硬编码以下数字
 * ------------------------------------------------------------------ */

/** 触发交接的 Context 占用百分比（%） */
export const TRIGGER_PERCENT = 80;

/** 名义上下文上限（字节）—— 用户口径 200KB 上限的语义锚点 */
export const NOMINAL_CONTEXT_BYTES = 200_000;

/** 上下文窗口回退值（tokens） */
export const DEFAULT_CONTEXT_WINDOW = 200_000;

/** 字符 → token 换算系数（按字符类别分别加权） */
export const CHARS_PER_TOKEN = {
  latin: 4.0, // ASCII 文本：英文约 0.75 word/token
  cjk: 1.6, // 中日韩字符：1 字约 0.6 token
  other: 3.0, // 其余（符号、emoji 等）
};

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEDGER_DIR = join(ROOT, '.clinerules', 'state');
const LEDGER_FILE = join(LEDGER_DIR, 'context-ledger.jsonl');
const ARCHIVE_DIR = join(LEDGER_DIR, 'archive');

/* ------------------------------------------------------------------ *
 * 字符分类
 * ------------------------------------------------------------------ */

/**
 * 把文本按 latin / cjk / other 三类计数。
 * @param {string} text
 */
export function classify(text) {
  let latin = 0;
  let cjk = 0;
  let other = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    if (code <= 0x7f) latin += 1;
    else if (
      (code >= 0x3000 && code <= 0x9fff) || // CJK 统一表意 + 标点
      (code >= 0xac00 && code <= 0xd7af) || // 谚文
      (code >= 0xf900 && code <= 0xfaff) || // CJK 兼容表意
      (code >= 0xff00 && code <= 0xffef) // 全角形式
    )
      cjk += 1;
    else other += 1;
  }
  return { latin, cjk, other };
}

/* ------------------------------------------------------------------ *
 * 台账读写
 * ------------------------------------------------------------------ */

function emptyCounts() {
  return { latin: 0, cjk: 0, other: 0, entries: 0, ok: true };
}

/**
 * 读取台账并累加字符数。
 * @returns {{latin:number,cjk:number,other:number,entries:number,ok:boolean}}
 */
export function readLedger() {
  if (!existsSync(LEDGER_FILE)) return { ...emptyCounts(), ok: false };

  let raw;
  try {
    raw = readFileSync(LEDGER_FILE, 'utf8');
  } catch {
    return { ...emptyCounts(), ok: false };
  }

  const acc = emptyCounts();
  for (const line of raw.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let rec;
    try {
      rec = JSON.parse(trimmed);
    } catch {
      continue; // 单行损坏不致命，跳过并继续
    }
    acc.latin += Number.isFinite(rec.latin) ? rec.latin : 0;
    acc.cjk += Number.isFinite(rec.cjk) ? rec.cjk : 0;
    acc.other += Number.isFinite(rec.other) ? rec.other : 0;
    acc.entries += 1;
  }
  return acc;
}

/**
 * 追加一条台账记录。
 * @param {{kind:string, latin?:number, cjk?:number, other?:number, chars?:number, file?:string}} entry
 */
export function appendLedger(entry) {
  if (!existsSync(LEDGER_DIR)) mkdirSync(LEDGER_DIR, { recursive: true });

  let { latin = 0, cjk = 0, other = 0 } = entry;
  if (entry.file) {
    const abs = resolve(ROOT, entry.file);
    if (!existsSync(abs)) throw new Error(`file not found: ${entry.file}`);
    const counts = classify(readFileSync(abs, 'utf8'));
    latin = counts.latin;
    cjk = counts.cjk;
    other = counts.other;
  } else if (Number.isFinite(entry.chars)) {
    // 仅给出总字符数时，按混合文本估算分类（70% 拉丁 / 30% CJK）
    latin = Math.round(entry.chars * 0.7);
    cjk = Math.round(entry.chars * 0.3);
    other = 0;
  }

  const rec = {
    ts: new Date().toISOString(),
    kind: entry.kind || 'unknown',
    latin,
    cjk,
    other,
  };
  appendFileSync(LEDGER_FILE, JSON.stringify(rec) + '\n', 'utf8');
  return rec;
}

/** 归档当前台账并新建空台账（/newtask 交接完成后调用） */
export function resetLedger() {
  if (!existsSync(LEDGER_DIR)) mkdirSync(LEDGER_DIR, { recursive: true });
  if (existsSync(LEDGER_FILE)) {
    if (!existsSync(ARCHIVE_DIR)) mkdirSync(ARCHIVE_DIR, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    renameSync(LEDGER_FILE, join(ARCHIVE_DIR, `context-ledger.${stamp}.jsonl`));
  }
  writeFileSync(LEDGER_FILE, '', 'utf8');
  return { archived: true, ledger: LEDGER_FILE };
}


/* ------------------------------------------------------------------ *
 * 上下文窗口解析
 * ------------------------------------------------------------------ */

/** 从 VS Code user settings 读取 cline.contextWindow */
function contextWindowFromVsCodeSettings() {
  const settingsPath = process.env.APPDATA
    ? join(process.env.APPDATA, 'Code', 'User', 'settings.json')
    : null;
  if (!settingsPath || !existsSync(settingsPath)) return null;
  try {
    const txt = readFileSync(settingsPath, 'utf8');
    // settings.json 可能含注释，用宽松正则提取键值
    const m = txt.match(/"cline\.contextWindow"\s*:\s*(\d+)/);
    if (m) return Number(m[1]);
  } catch {
    /* 忽略：读取失败则回退 */
  }
  return null;
}

/** 从 Cline 模型缓存读取 contextWindow（取第一个带该字段的模型） */
function contextWindowFromModelCache() {
  if (!process.env.APPDATA) return null;
  const cache = join(
    process.env.APPDATA,
    'Code',
    'User',
    'globalStorage',
    'saoudrizwan.claude-dev',
    'cache',
    'cline_models.json'
  );
  if (!existsSync(cache)) return null;
  try {
    const data = JSON.parse(readFileSync(cache, 'utf8'));
    const list = Array.isArray(data) ? data : (data?.models ?? data?.data ?? []);
    for (const model of list) {
      const w = Number(model?.contextWindow ?? model?.context_window ?? model?.contextLength);
      if (Number.isFinite(w) && w > 0) return w;
    }
  } catch {
    /* 忽略 */
  }
  return null;
}

/* ------------------------------------------------------------------ *
 * 计算
 * ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ *
 * 主源：Cline 真实会话历史
 *
 * Cline 把每个会话的完整消息（含每条 assistant 消息的 token metrics）
 * 落盘在 ~/.cline/data/sessions/<sessionId>/<sessionId>.messages.json。
 * 其中 assistant 消息的 metrics.inputTokens 就是**下一次请求实际会携带的
 * 上下文 token 数** —— 这是唯一权威值，优于任何字符数估算。
 *
 * 探测策略：
 *   1. 在会话目录中找出 workspace_root 与本仓库匹配的会话；
 *   2. 同目录下多个会话时，取 messages 文件 mtime 最新的一个；
 *   3. 读取最后一条带 metrics 的 assistant 消息，取 inputTokens。
 * ------------------------------------------------------------------ */

/** 规范化路径用于比较（大小写、斜杠、尾缀统一） */
function normalizePath(p) {
  return String(p || '')
    .replace(/\\/g, '/')
    .replace(/\/+$/, '')
    .toLowerCase();
}

/** 候选会话根目录：优先新版 CLI/扩展布局，其次 VS Code globalStorage */
function sessionRoots() {
  const roots = [];
  const home = process.env.USERPROFILE || process.env.HOME;
  if (home) roots.push(join(home, '.cline', 'data', 'sessions'));
  if (process.env.APPDATA) {
    roots.push(
      join(process.env.APPDATA, 'Code', 'User', 'globalStorage', 'saoudrizwan.claude-dev', 'sessions')
    );
  }
  return roots;
}

/**
 * 读取真实会话上下文占用。
 * @param {string} workspaceRoot 本仓库根目录
 * @returns {{usedTokens:number|null, sessionId:string|null, source:'cline-session-history'|'not-found'}}
 */
export function readSessionHistory(workspaceRoot) {
  const target = normalizePath(workspaceRoot);

  for (const root of sessionRoots()) {
    if (!existsSync(root)) continue;
    let entries;
    try {
      entries = readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }

    let best = null;
    for (const dirent of entries) {
      if (!dirent.isDirectory()) continue;
      const sessionDir = join(root, dirent.name);
      const metaPath = join(sessionDir, `${dirent.name}.json`);
      const msgsPath = join(sessionDir, `${dirent.name}.messages.json`);
      if (!existsSync(metaPath) || !existsSync(msgsPath)) continue;

      let cwd;
      try {
        const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        cwd = meta.workspace_root || meta.cwd || '';
      } catch {
        continue;
      }
      if (!cwd || normalizePath(cwd) !== target) continue;

      let mtime;
      try {
        mtime = statSync(msgsPath).mtimeMs;
      } catch {
        continue;
      }
      if (!best || mtime > best.mtime) best = { mtime, msgsPath, sessionId: dirent.name };
    }

    if (!best) continue;

    let messages;
    try {
      const data = JSON.parse(readFileSync(best.msgsPath, 'utf8'));
      messages = Array.isArray(data) ? data : (data.messages ?? []);
    } catch {
      continue;
    }

    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const m = messages[i];
      const mt = m?.metrics;
      if (m?.role === 'assistant' && mt && Number.isFinite(mt.inputTokens)) {
        const out = Number.isFinite(mt.outputTokens) ? mt.outputTokens : 0;
        return {
          usedTokens: Math.round(mt.inputTokens + out),
          sessionId: best.sessionId,
          source: 'cline-session-history',
        };
      }
    }
  }

  return { usedTokens: null, sessionId: null, source: 'not-found' };
}

/**
 * @param {{latin:number,cjk:number,other:number,entries:number,ok:boolean}} ledger
 */
export function computeUsage(ledger, workspaceRoot = ROOT) {
  const { window, source: windowSource } = resolveContextWindow();

  const history = readSessionHistory(workspaceRoot);

  const ledgerTokens =
    ledger.latin / CHARS_PER_TOKEN.latin +
    ledger.cjk / CHARS_PER_TOKEN.cjk +
    ledger.other / CHARS_PER_TOKEN.other;

  // 优先级：真实会话历史 > 自记台账 > 未知（绝不用 0 冒充安全）
  let usedTokens = null;
  let source = 'unknown';
  let reliable = false;
  if (history.usedTokens !== null) {
    usedTokens = history.usedTokens;
    source = history.source;
    reliable = true;
  } else if (ledger.ok && ledger.entries > 0) {
    usedTokens = Math.round(ledgerTokens);
    source = 'ledger';
    reliable = true;
  }

  const percent = usedTokens !== null && window > 0 ? (usedTokens / window) * 100 : null;

  return {
    usedTokens: usedTokens === null ? null : Math.round(usedTokens),
    contextWindow: window,
    percent: percent === null ? null : Number(percent.toFixed(2)),
    // 只有拿到可信占用时才允许判定触发
    trigger: reliable && percent !== null && percent >= TRIGGER_PERCENT,
    reliable,
    source,
    sessionId: history.sessionId,
    windowSource,
    entries: ledger.entries,
    latin: ledger.latin,
    cjk: ledger.cjk,
    other: ledger.other,
    triggerPercent: TRIGGER_PERCENT,
    nominalBytes: NOMINAL_CONTEXT_BYTES,
  };
}

/* ------------------------------------------------------------------ *
 * CLI
 * ------------------------------------------------------------------ */

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        out[key] = next;
        i += 1;
      } else {
        out[key] = true;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.reset) {
    const r = resetLedger();
    process.stdout.write(JSON.stringify({ reset: true, ...r }, null, 2) + '\n');
    return;
  }

  if (args.append) {
    const rec = appendLedger({
      kind: String(args.append),
      file: typeof args.file === 'string' ? args.file : undefined,
      chars: typeof args.chars === 'string' ? Number(args.chars) : undefined,
    });
    process.stdout.write(JSON.stringify({ appended: rec }, null, 2) + '\n');
    return;
  }

  const usage = computeUsage(readLedger());
  process.stdout.write(JSON.stringify(usage, null, 2) + '\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}


/** 解析上下文窗口：VS Code settings → 模型缓存 → 默认值 */
export function resolveContextWindow() {
  const fromSettings = contextWindowFromVsCodeSettings();
  if (fromSettings) return { window: fromSettings, source: 'vscode-settings' };
  const fromCache = contextWindowFromModelCache();
  if (fromCache) return { window: fromCache, source: 'cline-model-cache' };
  return { window: DEFAULT_CONTEXT_WINDOW, source: 'default' };
}
