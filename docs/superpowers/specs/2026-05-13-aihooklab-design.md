# AIHookLab 产品与技术方案

## 项目概述

AIHookLab 是一个 AI 文案生成 Web App。用户输入主题，选择平台和内容类型，AI 一次性生成 10 个不同风格的爆款开头 hook。每个 hook 包含文案、风格标签、点击欲评分（星级）、推荐理由。

## 技术选型

| 项 | 选择 |
|---|---|
| 框架 | Next.js (App Router) + TypeScript |
| 样式 | Tailwind CSS |
| AI API | DeepSeek API, 模型 deepseek-v4-pro |
| 状态管理 | React useState + useCallback |
| 持久化 | localStorage（历史记录 + 收藏） |
| 部署 | Vercel |

## 功能清单

### 核心
- 输入主题关键词
- 选择平台（多选）：小红书、抖音、B站、YouTube、X
- 选择内容类型（单选）：视频、图文、产品广告、教程、观点帖
- 调用 AI 生成 10 个不同风格的 hook
- 分批渲染：前 5 条先出现，300ms 后后 5 条出现

### 结果交互
- 每条 hook 可复制（Clipboard API）
- 每条 hook 可收藏（心形 toggle）
- 查看历史记录（最近 50 条，localStorage）

### 错误处理
- 无 API key 时显示明确错误提示
- API 调用失败时显示具体错误信息

### UI/UX
- 暗色主题，青紫渐变霓虹风格
- 桌面端 2 列网格，移动端单列
- 卡片 fade-in 入场动画

## 项目结构

```
aihooklab/
├── .env.local
├── .gitignore
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── api/
│   │   └── generate/
│   │       └── route.ts
│   └── globals.css
├── components/
│   ├── Header.tsx
│   ├── TopicInput.tsx
│   ├── PlatformPicker.tsx
│   ├── TypePicker.tsx
│   ├── GenerateButton.tsx
│   ├── HookCard.tsx
│   ├── HookList.tsx
│   ├── EmptyState.tsx
│   ├── ErrorState.tsx
│   └── HistoryPanel.tsx
├── lib/
│   ├── deepseek.ts
│   ├── prompt.ts
│   └── storage.ts
└── types/
    └── index.ts
```

## API 设计

### POST /api/generate

Request:
```json
{
  "topic": "string",
  "platforms": ["小红书", "抖音"],
  "contentType": "视频"
}
```

Response (200):
```json
{
  "hooks": [
    {
      "id": "uuid",
      "content": "hook 文案",
      "style": "反常识型",
      "score": 4,
      "reason": "打破了用户的常规认知，制造好奇心缺口"
    }
  ],
  "generatedAt": "2026-05-13T..."
}
```

Response (error):
```json
{
  "error": "具体错误描述"
}
```

### Prompt 策略

System Prompt: 定义角色为顶级短文案专家，要求输出 { hooks: [...] } 格式的严格 JSON，包裹在 markdown code block 中（实测比裸 JSON 稳定）。

User Prompt: 拼接主题、平台列表、内容类型，要求生成 10 条风格各异、不重复的 hook。每条含 content/style/score(1-5)/reason 四个字段。

API Route 解析步骤:
1. 正则提取 code block 中的 JSON
2. JSON.parse
3. 校验数组长度为 10，每个元素含必需字段
4. 失败则返回 500

### 安全检查

- DEEPSEEK_API_KEY 仅通过 server-side process.env 读取
- 前端不包含任何 API key 引用
- .env.local 已加入 .gitignore

## 组件设计

### Header
- 左侧 Logo "AIHookLab"（霓虹渐变文字）
- 右侧「历史记录」按钮，点击打开 HistoryPanel

### TopicInput
- 大号 textarea，带 placeholder 示例
- 字数统计（最多 100 字）
- 暗色底 + 霓虹色 focus ring

### PlatformPicker
- 5 个圆角标签按钮水平排列
- 多选，选中态：霓虹渐变边框 + 浅色背景
- 至少选一个，否则 GenerateButton 置灰

### TypePicker
- 5 个选项横向排列，radio-style
- 默认选中"视频"

### GenerateButton
- 全宽按钮，渐变背景
- 三种状态：idle（"生成 10 个 Hook"）、loading（spinner + "AI 正在创作..."）、done（闪一下绿色）
- 未填主题时置灰

### HookCard
- 卡片内容（从上到下）：
  - hook 文案：text-lg font-medium
  - 风格标签：inline tag，随机颜色背景
  - 星级：5 颗星 SVG
  - 推荐理由：text-sm text-gray-400
- 底部：复制按钮 + 收藏按钮
- 复制后按钮文字变为"已复制" 2 秒后恢复
- 收藏按钮心形 SVG toggle

### HookList
- 桌面：grid-cols-2，移动端：grid-cols-1
- 接收 hooks 数组，先渲染前 5 个，setTimeout 300ms 后渲染后 5 个
- 每个卡片 fade-in 动画

### EmptyState
- 居中大图标 + 引导文字"输入主题，让 AI 帮你生成爆款开头"
- 未生成时显示

### ErrorState
- 两种模式：
  1. 无 API key："请配置 DEEPSEEK_API_KEY" + 配置指引
  2. 调用失败：显示具体错误信息 + 重试按钮

### HistoryPanel
- 右侧滑入抽屉（桌面）/ 底部弹出 sheet（移动端）
- 列表显示最近 50 条记录
- 每条显示：日期、主题、平台、预览前 2 个 hook
- 点击可展开查看全部 10 个
- 支持删除单条 / 清空全部

## 数据流

```
[用户输入] → [前端校验] → [POST /api/generate]
  → [prompt.ts 构建 Prompt] → [deepseek.ts 调用 API]
  → [解析 JSON] → [返回 hooks[]]
  → [HookList 分批渲染] → [用户交互: 复制/收藏]
  → [storage.ts 写入 localStorage]
```

## 状态设计

```ts
// 生成相关
const [topic, setTopic] = useState("");
const [platforms, setPlatforms] = useState<string[]>([]);
const [contentType, setContentType] = useState("视频");
const [hooks, setHooks] = useState<Hook[] | null>(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);

// 历史相关
const [history, setHistory] = useState<HistoryItem[]>([]);
const [showHistory, setShowHistory] = useState(false);
const [favorites, setFavorites] = useState<Set<string>>(new Set());
```

## 类型定义

```ts
interface Hook {
  id: string;
  content: string;
  style: string;
  score: number;   // 1-5
  reason: string;
}

interface GenerateRequest {
  topic: string;
  platforms: string[];
  contentType: string;
}

interface GenerateResponse {
  hooks: Hook[];
  generatedAt: string;
}

interface HistoryItem {
  id: string;
  topic: string;
  platforms: string[];
  contentType: string;
  hooks: Hook[];
  createdAt: string;
}
```

## 依赖包

```
next
react
react-dom
typescript
tailwindcss
postcss
autoprefixer
@types/react
@types/react-dom
```

不引入任何额外依赖。Clipboard API 用原生 `navigator.clipboard`。

## 部署方案

- 平台：Vercel（免费版）
- 环境变量：在 Vercel Dashboard 设置 DEEPSEEK_API_KEY
- 构建命令：`next build`
- 域名：Vercel 自动分配 `<project>.vercel.app`

## 非功能需求

- 无登录、无数据库、无第三方分析
- 桌面 + 移动端响应式
- API 调用超时 15 秒
- localStorage 存储量 < 5MB
