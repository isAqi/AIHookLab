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
