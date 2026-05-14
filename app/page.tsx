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
