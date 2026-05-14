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
