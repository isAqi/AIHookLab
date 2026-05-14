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
