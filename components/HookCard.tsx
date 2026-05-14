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
