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
