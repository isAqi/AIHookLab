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
