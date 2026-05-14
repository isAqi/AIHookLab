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
