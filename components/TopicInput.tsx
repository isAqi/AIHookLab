"use client"

interface TopicInputProps {
  value: string
  onChange: (value: string) => void
}

export default function TopicInput({ value, onChange }: TopicInputProps) {
  return (
    <div className="w-full">
      <label className="block text-sm text-text-secondary mb-2">输入主题</label>
      <textarea
        value={value}
        onChange={(e) => {
          if (e.target.value.length <= 100) onChange(e.target.value)
        }}
        placeholder="例如：AI 写作工具、健身减脂、副业赚钱..."
        rows={3}
        className="w-full bg-card border border-border rounded-xl px-4 py-3 text-text-primary placeholder-text-secondary resize-none focus:outline-none focus:ring-2 focus:ring-accent transition-all"
      />
      <p className="text-xs text-text-secondary mt-1 text-right">{value.length}/100</p>
    </div>
  )
}
