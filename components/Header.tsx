"use client"

interface HeaderProps {
  historyCount: number
  onOpenHistory: () => void
}

export default function Header({ historyCount, onOpenHistory }: HeaderProps) {
  return (
    <header className="flex items-center justify-between py-6">
      <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-accent-secondary bg-clip-text text-transparent">
        AIHookLab
      </h1>
      <button
        onClick={onOpenHistory}
        className="px-4 py-2 text-sm font-medium rounded-lg border border-border text-text-secondary hover:text-text-primary hover:border-text-secondary transition-all"
      >
        历史记录{historyCount > 0 && ` (${historyCount})`}
      </button>
    </header>
  )
}
