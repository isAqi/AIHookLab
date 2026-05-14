# AIHookLab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 AI 爆款 Hook 生成器 Web App，用户输入主题+平台+内容类型，一次生成 10 个不同风格的 hook。

**Architecture:** Next.js App Router + 单一 API Route 调用 DeepSeek API。前端状态用 React useState，历史记录存 localStorage。暗色霓虹主题，响应式布局。

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS, DeepSeek API (deepseek-v4-pro)

---

### Task 1: 项目脚手架

**Files:**
- Create: `d:\testAi\package.json`
- Create: `d:\testAi\tsconfig.json`
- Create: `d:\testAi\next.config.js`
- Create: `d:\testAi\tailwind.config.ts`
- Create: `d:\testAi\postcss.config.js`
- Create: `d:\testAi\.env.local`
- Create: `d:\testAi\app\globals.css`
- Create: `d:\testAi\app\layout.tsx`
- Create: `d:\testAi\app\page.tsx`

- [ ] **Step 1: 初始化 package.json 并安装依赖**

```bash
cd d:\testAi
npm init -y
npm install next@latest react@latest react-dom@latest
npm install -D typescript @types/react @types/react-dom tailwindcss postcss autoprefixer
```

- [ ] **Step 2: 写入 package.json scripts**

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  }
}
```

- [ ] **Step 3: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: 创建 next.config.js**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {}
module.exports = nextConfig
```

- [ ] **Step 5: 创建 tailwind.config.ts**

```ts
import type { Config } from "tailwindcss"
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0f",
        card: "#1a1a2e",
        accent: "#6366f1",
        "accent-secondary": "#a855f7",
        "text-primary": "#f1f5f9",
        "text-secondary": "#94a3b8",
        "border": "#1e293b",
      },
    },
  },
  plugins: [],
}
export default config
```

- [ ] **Step 6: 创建 postcss.config.js**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
}
```

- [ ] **Step 7: 创建 globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0a0a0f;
  color: #f1f5f9;
}
```

- [ ] **Step 8: 创建 app/layout.tsx**

```tsx
import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "AIHookLab - AI 爆款 Hook 生成器",
  description: "输入主题，选择平台，AI 一次生成 10 个爆款开头 Hook",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-bg text-text-primary antialiased">{children}</body>
    </html>
  )
}
```

- [ ] **Step 9: 创建 app/page.tsx（骨架）**

```tsx
export default function Home() {
  return (
    <main className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-12">
        AIHookLab
      </h1>
    </main>
  )
}
```

- [ ] **Step 10: 创建 .env.local**

```
DEEPSEEK_API_KEY=your_key_here
```

- [ ] **Step 11: 验证启动**

```bash
npm run dev
```

访问 http://localhost:3000，确认页面无报错，背景为暗色。

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "chore: Next.js + TypeScript + Tailwind 项目脚手架"
```

---

### Task 2: 类型定义和工具函数

**Files:**
- Create: `d:\testAi\types\index.ts`
- Create: `d:\testAi\lib\storage.ts`

- [ ] **Step 1: 创建 types/index.ts**

```ts
export interface Hook {
  id: string;
  content: string;
  style: string;
  score: number;
  reason: string;
}

export interface GenerateRequest {
  topic: string;
  platforms: string[];
  contentType: string;
}

export interface GenerateResponse {
  hooks: Hook[];
  generatedAt: string;
}

export interface HistoryItem {
  id: string;
  topic: string;
  platforms: string[];
  contentType: string;
  hooks: Hook[];
  createdAt: string;
}

export type Platform = "小红书" | "抖音" | "B站" | "YouTube" | "X";
export type ContentType = "视频" | "图文" | "产品广告" | "教程" | "观点帖";

export const PLATFORMS: Platform[] = ["小红书", "抖音", "B站", "YouTube", "X"];
export const CONTENT_TYPES: ContentType[] = ["视频", "图文", "产品广告", "教程", "观点帖"];
```

- [ ] **Step 2: 创建 lib/storage.ts**

```ts
import type { HistoryItem } from "@/types"

const HISTORY_KEY = "aihooklab_history"
const FAVORITES_KEY = "aihooklab_favorites"
const MAX_HISTORY = 50

export function getHistory(): HistoryItem[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addHistory(item: HistoryItem): void {
  const history = getHistory()
  history.unshift(item)
  if (history.length > MAX_HISTORY) history.length = MAX_HISTORY
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}

export function removeHistory(id: string): void {
  const history = getHistory().filter((h) => h.id !== id)
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY)
}

export function getFavorites(): string[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(FAVORITES_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function toggleFavorite(hookId: string): boolean {
  const favorites = getFavorites()
  const idx = favorites.indexOf(hookId)
  if (idx > -1) {
    favorites.splice(idx, 1)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    return false
  } else {
    favorites.push(hookId)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    return true
  }
}

export function isFavorite(hookId: string): boolean {
  return getFavorites().includes(hookId)
}
```

- [ ] **Step 3: 验证 types 编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add types/ lib/
git commit -m "feat: 添加类型定义和 localStorage 工具函数"
```

---

### Task 3: DeepSeek API 调用与 Prompt 构建

**Files:**
- Create: `d:\testAi\lib\prompt.ts`
- Create: `d:\testAi\lib\deepseek.ts`

- [ ] **Step 1: 创建 lib/prompt.ts**

```ts
import type { GenerateRequest } from "@/types"

export function buildSystemPrompt(): string {
  return `你是一个顶级的短文案专家，专门为社交媒体平台创作爆款开头的 Hook。

你的任务是根据用户提供的【主题】、【目标平台】和【内容类型】，生成 10 个不同风格的 Hook。

每个 Hook 必须包含：
- content: 完整的 Hook 文案（15-50个字，抓人眼球）
- style: 风格标签（如"反常识型"、"痛点型"、"数字型"、"悬念型"等，10 条风格各不相同）
- score: 点击欲评分（1-5星，数字 1-5）
- reason: 推荐理由（一句话解释为什么这个 Hook 有效）

要求：
- 10 条 Hook 风格必须明显不同，覆盖多种写法
- 针对不同平台写出符合该平台调性的内容
- 语言口语化、有感染力
- 不要使用 markdown 格式

严格按照以下 JSON 格式返回，不要输出任何其他内容：
\`\`\`json
{
  "hooks": [
    {
      "content": "...",
      "style": "...",
      "score": 4,
      "reason": "..."
    }
  ]
}
\`\`\``
}

export function buildUserPrompt(req: GenerateRequest): string {
  const platformList = req.platforms.join("、")
  return `主题：${req.topic}
目标平台：${platformList}
内容类型：${req.contentType}

请生成 10 个不同风格的爆款 Hook。`
}
```

- [ ] **Step 2: 创建 lib/deepseek.ts**

```ts
import type { GenerateRequest, GenerateResponse, Hook } from "@/types"
import { buildSystemPrompt, buildUserPrompt } from "./prompt"

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions"

export async function generateHooks(req: GenerateRequest): Promise<GenerateResponse> {
  const apiKey = process.env.DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error("DEEPSEEK_API_KEY 未配置")
  }

  const response = await fetch(DEEPSEEK_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "deepseek-v4-pro",
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: buildUserPrompt(req) },
      ],
      max_tokens: 4096,
      temperature: 0.9,
    }),
    signal: AbortSignal.timeout(15000),
  })

  if (!response.ok) {
    const body = await response.text()
    throw new Error(`DeepSeek API 错误 (${response.status}): ${body}`)
  }

  const data = await response.json()
  const raw = data.choices?.[0]?.message?.content
  if (!raw) throw new Error("DeepSeek 返回内容为空")

  return parseHooksResponse(raw)
}

function parseHooksResponse(raw: string): GenerateResponse {
  const codeBlockMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/)
  const jsonStr = codeBlockMatch ? codeBlockMatch[1].trim() : raw.trim()

  let parsed: { hooks?: Hook[] }
  try {
    parsed = JSON.parse(jsonStr)
  } catch {
    throw new Error("AI 返回格式无法解析，请重试")
  }

  if (!parsed.hooks || !Array.isArray(parsed.hooks)) {
    throw new Error("AI 返回数据缺少 hooks 数组")
  }

  if (parsed.hooks.length !== 10) {
    throw new Error(`期望 10 条 Hook，实际返回 ${parsed.hooks.length} 条`)
  }

  const hooks: Hook[] = parsed.hooks.map((h, i) => {
    if (!h.content || !h.style || typeof h.score !== "number" || !h.reason) {
      throw new Error(`第 ${i + 1} 条 Hook 缺少必需字段`)
    }
    if (h.score < 1 || h.score > 5) {
      throw new Error(`第 ${i + 1} 条 Hook 评分超出 1-5 范围`)
    }
    return {
      id: crypto.randomUUID(),
      content: h.content,
      style: h.style,
      score: Math.round(h.score),
      reason: h.reason,
    }
  })

  return { hooks, generatedAt: new Date().toISOString() }
}
```

- [ ] **Step 3: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 4: Commit**

```bash
git add lib/
git commit -m "feat: 添加 DeepSeek API 调用和 Prompt 构建"
```

---

### Task 4: API Route

**Files:**
- Create: `d:\testAi\app\api\generate\route.ts`

- [ ] **Step 1: 创建 app/api/generate/route.ts**

```ts
import { NextResponse } from "next/server"
import { generateHooks } from "@/lib/deepseek"
import type { GenerateRequest } from "@/types"

export async function POST(request: Request) {
  try {
    const body: GenerateRequest = await request.json()

    if (!body.topic || body.topic.trim().length === 0) {
      return NextResponse.json({ error: "请输入主题" }, { status: 400 })
    }
    if (!body.platforms || body.platforms.length === 0) {
      return NextResponse.json({ error: "请至少选择一个平台" }, { status: 400 })
    }
    if (!body.contentType) {
      return NextResponse.json({ error: "请选择内容类型" }, { status: 400 })
    }

    const result = await generateHooks({
      topic: body.topic.trim(),
      platforms: body.platforms,
      contentType: body.contentType,
    })

    return NextResponse.json(result)
  } catch (error) {
    const message = error instanceof Error ? error.message : "未知错误"
    const isKeyMissing = message.includes("DEEPSEEK_API_KEY")

    return NextResponse.json(
      {
        error: isKeyMissing
          ? "DEEPSEEK_API_KEY 未配置，请在 .env.local 中设置你的 DeepSeek API Key"
          : message,
      },
      { status: isKeyMissing ? 500 : 500 }
    )
  }
}
```

- [ ] **Step 2: 验证路由编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add app/api/
git commit -m "feat: 添加 /api/generate API Route"
```

---

### Task 5: 输入组件（TopicInput, PlatformPicker, TypePicker, GenerateButton）

**Files:**
- Create: `d:\testAi\components\TopicInput.tsx`
- Create: `d:\testAi\components\PlatformPicker.tsx`
- Create: `d:\testAi\components\TypePicker.tsx`
- Create: `d:\testAi\components\GenerateButton.tsx`

- [ ] **Step 1: 创建 components/TopicInput.tsx**

```tsx
"use client"

interface TopicInputProps {
  value: string
  onChange: (value: string) => void
}

export default function TopicInput({ value, onChange }: TopicInputProps) {
  return (
    <div className="w-full">
      <label className="block text-sm text-text-secondary mb-2">输入主题</label>
      <textarea
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= 100) onChange(e.target.value)
        }}
        placeholder="例如：AI 写作工具、健身减脂、副业赚钱..."
        rows={3}
        className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text-primary placeholder-text-secondary resize-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
      />
      <p className="text-xs text-text-secondary mt-1 text-right">{value.length}/100</p>
    </div>
  )
}
```

- [ ] **Step 2: 创建 components/PlatformPicker.tsx**

```tsx
"use client"

import { PLATFORMS, type Platform } from "@/types"

interface PlatformPickerProps {
  selected: string[]
  onChange: (platforms: string[]) => void
}

export default function PlatformPicker({ selected, onChange }: PlatformPickerProps) {
  const toggle = (p: string) => {
    if (selected.includes(p)) {
      onChange(selected.filter((s) => s !== p))
    } else {
      onChange([...selected, p])
    }
  }

  return (
    <div>
      <label className="block text-sm text-text-secondary mb-2">选择平台（可多选）</label>
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => {
          const active = selected.includes(p)
          return (
            <button
              key={p}
              onClick={() => toggle(p)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                active
                  ? "border-accent bg-accent/10 text-accent shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                  : "border-border text-text-secondary hover:border-text-secondary"
              }`}
            >
              {p}
            </button>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: 创建 components/TypePicker.tsx**

```tsx
"use client"

import { CONTENT_TYPES } from "@/types"

interface TypePickerProps {
  selected: string
  onChange: (type: string) => void
}

export default function TypePicker({ selected, onChange }: TypePickerProps) {
  return (
    <div>
      <label className="block text-sm text-text-secondary mb-2">内容类型</label>
      <div className="flex flex-wrap gap-2">
        {CONTENT_TYPES.map((t) => {
          const active = selected === t
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                active
                  ? "border-accent-secondary bg-accent-secondary/10 text-accent-secondary shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                  : "border-border text-text-secondary hover:border-text-secondary"
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: 创建 components/GenerateButton.tsx**

```tsx
"use client"

interface GenerateButtonProps {
  disabled: boolean
  loading: boolean
  done: boolean
  onClick: () => void
}

export default function GenerateButton({ disabled, loading, done, onClick }: GenerateButtonProps) {
  const base = "w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300"
  const idle = "bg-gradient-to-r from-accent to-accent-secondary hover:opacity-90"
  const loadingStyle = "bg-gradient-to-r from-accent to-accent-secondary cursor-wait"
  const doneStyle = "bg-green-600"
  const disStyle = "bg-gray-700 text-gray-500 cursor-not-allowed"

  const style = disabled ? disStyle : done ? doneStyle : loading ? loadingStyle : idle

  const label = loading ? "AI 正在创作..." : done ? "已生成" : "生成 10 个 Hook"

  return (
    <button disabled={disabled || loading} onClick={onClick} className={`${base} ${style}`}>
      {loading && (
        <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 align-middle" />
      )}
      {label}
    </button>
  )
}
```

- [ ] **Step 5: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add components/
git commit -m "feat: 添加输入组件（TopicInput, PlatformPicker, TypePicker, GenerateButton）"
```

---

### Task 6: HookCard 和 HookList

**Files:**
- Create: `d:\testAi\components\HookCard.tsx`
- Create: `d:\testAi\components\HookList.tsx`

- [ ] **Step 1: 创建 components/HookCard.tsx**

```tsx
"use client"

import { useState } from "react"
import type { Hook } from "@/types"

interface HookCardProps {
  hook: Hook
  favorited: boolean
  onToggleFavorite: (id: string) => void
}

function StarRating({ score }: { score: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <svg
          key={n}
          className={`w-4 h-4 ${n <= score ? "text-amber-400" : "text-gray-600"}`}
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  )
}

const STYLE_COLORS: Record<string, string> = {
  "反常识型": "bg-red-500/20 text-red-400",
  "痛点型": "bg-orange-500/20 text-orange-400",
  "数字型": "bg-blue-500/20 text-blue-400",
  "悬念型": "bg-purple-500/20 text-purple-400",
  "对比型": "bg-green-500/20 text-green-400",
  "情绪型": "bg-pink-500/20 text-pink-400",
  "提问型": "bg-cyan-500/20 text-cyan-400",
  "夸张型": "bg-yellow-500/20 text-yellow-400",
  "利益型": "bg-emerald-500/20 text-emerald-400",
  "故事型": "bg-indigo-500/20 text-indigo-400",
}

function getStyleColor(style: string): string {
  for (const [key, val] of Object.entries(STYLE_COLORS)) {
    if (style.includes(key)) return val
  }
  return "bg-gray-500/20 text-gray-400"
}

export default function HookCard({ hook, favorited, onToggleFavorite }: HookCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(hook.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // 降级方案
      const ta = document.createElement("textarea")
      ta.value = hook.content
      document.body.appendChild(ta)
      ta.select()
      document.execCommand("copy")
      document.body.removeChild(ta)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-5 animate-fade-in">
      <p className="text-lg font-medium leading-relaxed mb-3">{hook.content}</p>

      <div className="flex items-center gap-3 mb-2">
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStyleColor(hook.style)}`}>
          {hook.style}
        </span>
        <StarRating score={hook.score} />
      </div>

      <p className="text-sm text-text-secondary mb-4">{hook.reason}</p>

      <div className="flex gap-3 pt-3 border-t border-border">
        <button
          onClick={handleCopy}
          className="flex-1 py-2 text-sm font-medium rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
        >
          {copied ? "已复制" : "复制文案"}
        </button>
        <button
          onClick={() => onToggleFavorite(hook.id)}
          className={`py-2 px-3 text-sm rounded-lg transition-colors ${
            favorited
              ? "bg-pink-500/10 text-pink-400"
              : "bg-card border border-border text-text-secondary hover:text-pink-400"
          }`}
        >
          <svg className="w-4 h-4" fill={favorited ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 创建 components/HookList.tsx**

```tsx
"use client"

import { useState, useEffect } from "react"
import type { Hook } from "@/types"
import HookCard from "./HookCard"

interface HookListProps {
  hooks: Hook[]
  favorites: string[]
  onToggleFavorite: (id: string) => void
}

export default function HookList({ hooks, favorites, onToggleFavorite }: HookListProps) {
  const [visibleCount, setVisibleCount] = useState(5)

  useEffect(() => {
    setVisibleCount(5)
    if (hooks.length > 5) {
      const timer = setTimeout(() => setVisibleCount(10), 300)
      return () => clearTimeout(timer)
    }
  }, [hooks])

  const visibleHooks = hooks.slice(0, visibleCount)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {visibleHooks.map((hook) => (
        <div key={hook.id} className="animate-fade-in">
          <HookCard
            hook={hook}
            favorited={favorites.includes(hook.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: 在 globals.css 追加动画**

```css
@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 0.4s ease-out forwards;
}
```

- [ ] **Step 4: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add components/HookCard.tsx components/HookList.tsx app/globals.css
git commit -m "feat: 添加 HookCard 和 HookList 组件"
```

---

### Task 7: Header, EmptyState, ErrorState, HistoryPanel

**Files:**
- Create: `d:\testAi\components\Header.tsx`
- Create: `d:\testAi\components\EmptyState.tsx`
- Create: `d:\testAi\components\ErrorState.tsx`
- Create: `d:\testAi\components\HistoryPanel.tsx`

- [ ] **Step 1: 创建 components/Header.tsx**

```tsx
"use client"

interface HeaderProps {
  historyCount: number
  onOpenHistory: () => void
}

export default function Header({ historyCount, onOpenHistory }: HeaderProps) {
  return (
    <header className="flex items-center justify-between py-6">
      <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
        AIHookLab
      </h1>
      <button
        onClick={onOpenHistory}
        className="px-4 py-2 text-sm font-medium rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-text-secondary transition-all"
      >
        历史记录{historyCount > 0 && ` (${historyCount})`}
      </button>
    </header>
  )
}
```

- [ ] **Step 2: 创建 components/EmptyState.tsx**

```tsx
export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <svg className="w-16 h-16 text-text-secondary/30 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
      <p className="text-text-secondary text-lg">输入主题，让 AI 帮你生成爆款开头</p>
      <p className="text-text-secondary/50 text-sm mt-1">支持小红书、抖音、B站、YouTube、X 等多平台</p>
    </div>
  )
}
```

- [ ] **Step 3: 创建 components/ErrorState.tsx**

```tsx
"use client"

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  const isKeyMissing = message.includes("DEEPSEEK_API_KEY")

  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center">
      <svg className="w-12 h-12 text-red-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      {isKeyMissing ? (
        <>
          <p className="text-red-400 font-medium mb-2">{message}</p>
          <p className="text-text-secondary text-sm">
            请在项目根目录的 <code className="bg-card px-1.5 py-0.5 rounded text-xs">.env.local</code> 文件中添加你的 DeepSeek API Key
          </p>
        </>
      ) : (
        <>
          <p className="text-red-400 font-medium mb-3">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors"
            >
              重试
            </button>
          )}
        </>
      )}
    </div>
  )
}
```

- [ ] **Step 4: 创建 components/HistoryPanel.tsx**

```tsx
"use client"

import type { HistoryItem } from "@/types"
import { removeHistory, clearHistory } from "@/lib/storage"

interface HistoryPanelProps {
  open: boolean
  items: HistoryItem[]
  onClose: () => void
  onSelect: (item: HistoryItem) => void
  onRefresh: () => void
}

export default function HistoryPanel({ open, items, onClose, onSelect, onRefresh }: HistoryPanelProps) {
  if (!open) return null

  const handleDelete = (id: string) => {
    removeHistory(id)
    onRefresh()
  }

  const handleClearAll = () => {
    clearHistory()
    onRefresh()
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-card border-l border-border z-50 overflow-y-auto md:rounded-l-2xl max-md:rounded-t-2xl max-md:top-auto max-md:h-[70vh]">
        <div className="p-5 border-b border-border flex items-center justify-between sticky top-0 bg-card z-10">
          <h2 className="text-lg font-semibold">历史记录</h2>
          <div className="flex gap-2">
            {items.length > 0 && (
              <button
                onClick={handleClearAll}
                className="text-xs text-red-400 hover:text-red-300 transition-colors"
              >
                清空全部
              </button>
            )}
            <button
              onClick={onClose}
              className="text-text-secondary hover:text-text-primary transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center text-text-secondary text-sm">暂无历史记录</div>
        ) : (
          <div className="p-3 space-y-2">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => onSelect(item)}
                className="w-full text-left p-4 rounded-xl bg-bg hover:border-accent/30 border border-border transition-all"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-sm truncate">{item.topic}</span>
                  <span className="text-xs text-text-secondary shrink-0 ml-2">
                    {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                  </span>
                </div>
                <div className="flex gap-2 text-xs text-text-secondary mb-2">
                  <span>{item.platforms.join(" / ")}</span>
                  <span>{item.contentType}</span>
                </div>
                <div className="space-y-1">
                  {item.hooks.slice(0, 2).map((h) => (
                    <p key={h.id} className="text-xs text-text-secondary/70 truncate">{h.content}</p>
                  ))}
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(item.id)
                  }}
                  className="text-xs text-text-secondary/50 hover:text-red-400 mt-2 transition-colors"
                >
                  删除
                </button>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
```

- [ ] **Step 5: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 6: Commit**

```bash
git add components/Header.tsx components/EmptyState.tsx components/ErrorState.tsx components/HistoryPanel.tsx
git commit -m "feat: 添加 Header, EmptyState, ErrorState, HistoryPanel 组件"
```

---

### Task 8: 组装首页

**Files:**
- Modify: `d:\testAi\app\page.tsx`

- [ ] **Step 1: 重写 app/page.tsx（完整主页面逻辑）**

```tsx
"use client"

import { useState, useEffect, useCallback } from "react"
import type { Hook, HistoryItem } from "@/types"
import { addHistory, getHistory, getFavorites, toggleFavorite as tf } from "@/lib/storage"
import Header from "@/components/Header"
import TopicInput from "@/components/TopicInput"
import PlatformPicker from "@/components/PlatformPicker"
import TypePicker from "@/components/TypePicker"
import GenerateButton from "@/components/GenerateButton"
import HookList from "@/components/HookList"
import EmptyState from "@/components/EmptyState"
import ErrorState from "@/components/ErrorState"
import HistoryPanel from "@/components/HistoryPanel"

export default function Home() {
  const [topic, setTopic] = useState("")
  const [platforms, setPlatforms] = useState<string[]>(["小红书"])
  const [contentType, setContentType] = useState("视频")
  const [hooks, setHooks] = useState<Hook[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [favorites, setFavorites] = useState<string[]>([])
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [showHistory, setShowHistory] = useState(false)

  useEffect(() => {
    setFavorites(getFavorites())
    setHistory(getHistory())
  }, [])

  const refreshHistory = useCallback(() => {
    setHistory(getHistory())
  }, [])

  const handleGenerate = useCallback(async () => {
    setError(null)
    setHooks(null)
    setDone(false)
    setLoading(true)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), platforms, contentType }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "请求失败")
      setHooks(data.hooks)
      setDone(true)

      const item: HistoryItem = {
        id: crypto.randomUUID(),
        topic: topic.trim(),
        platforms,
        contentType,
        hooks: data.hooks,
        createdAt: new Date().toISOString(),
      }
      addHistory(item)
      refreshHistory()
    } catch (e) {
      setError(e instanceof Error ? e.message : "未知错误")
    } finally {
      setLoading(false)
    }
  }, [topic, platforms, contentType, refreshHistory])

  const handleToggleFavorite = useCallback((id: string) => {
    tf(id)
    setFavorites(getFavorites())
  }, [])

  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setTopic(item.topic)
    setPlatforms(item.platforms)
    setContentType(item.contentType)
    setHooks(item.hooks)
    setError(null)
    setDone(true)
    setShowHistory(false)
  }, [])

  const canGenerate = topic.trim().length > 0 && platforms.length > 0

  return (
    <main className="max-w-4xl mx-auto px-4 py-4 pb-12">
      <Header historyCount={history.length} onOpenHistory={() => setShowHistory(true)} />

      <div className="space-y-5 bg-card border border-border rounded-2xl p-6 mb-8">
        <TopicInput value={topic} onChange={setTopic} />
        <PlatformPicker selected={platforms} onChange={setPlatforms} />
        <TypePicker selected={contentType} onChange={setContentType} />
        <GenerateButton
          disabled={!canGenerate}
          loading={loading}
          done={done}
          onClick={handleGenerate}
        />
      </div>

      {error && <ErrorState message={error} onRetry={handleGenerate} />}

      {!error && !loading && !hooks && <EmptyState />}

      {hooks && !error && (
        <HookList
          hooks={hooks}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}

      <HistoryPanel
        open={showHistory}
        items={history}
        onClose={() => setShowHistory(false)}
        onSelect={handleSelectHistory}
        onRefresh={refreshHistory}
      />
    </main>
  )
}
```

- [ ] **Step 2: 验证编译**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: 组装首页完成主界面逻辑"
```

---

### Task 9: 验证与检查

- [ ] **Step 1: 确认 .env.local 已配置**

检查 `.env.local` 中 `DEEPSEEK_API_KEY` 已设置为真实 key。

- [ ] **Step 2: 完整构建测试**

```bash
npm run build
```

预期：无错误，Next.js 静态页 + API Route 均构建成功。

- [ ] **Step 3: 功能验证清单**

启动 `npm run dev`，手动验证：
- [ ] 输入主题，选择平台 + 类型，点击生成
- [ ] 10 个 hook 分批出现（先 5 后 5）
- [ ] 复制按钮正常工作
- [ ] 收藏按钮切换正常
- [ ] 历史面板打开/关闭/查看/删除正常
- [ ] 响应式：手机宽度下卡片单列、面板底部弹出
- [ ] 无 API Key 时显示明确错误提示

- [ ] **Step 4: Commit final check**

```bash
git add -A
git diff --cached --name-only
git commit -m "chore: 最终验证与调整"
```

---

### Task 10: 部署到 Vercel

- [ ] **Step 1: 推送代码到 GitHub**

```bash
# 在 GitHub 创建私有仓库后
git remote add origin <your-github-repo-url>
git branch -M main
git push -u origin main
```

- [ ] **Step 2: Vercel 部署**

1. 打开 [vercel.com](https://vercel.com) 登录
2. Import Project → 选择 GitHub 仓库
3. 在 Environment Variables 中添加 `DEEPSEEK_API_KEY` = 你的 key
4. 点击 Deploy

- [ ] **Step 3: Commit (如果改了 remote)**

不需要额外 commit。
