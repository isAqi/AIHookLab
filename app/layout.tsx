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
