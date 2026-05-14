"use client"

import { PLATFORMS, type Platform } from "@/types"

interface PlatformPickerProps {
  selected: string[]
  onChange: (platforms: string[]) => void
}

export default function PlatformPicker({ selected, onChange }: PlatformPickerProps) {
  const toggle = (p: string) => {
    if (selected.includes(p)) {
      onChange(selected.filter((s) => s !== p))
    } else {
      onChange([...selected, p])
    }
  }

  return (
    <div>
      <label className="block text-sm text-text-secondary mb-2">选择平台（可多选）</label>
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((p) => {
          const active = selected.includes(p)
          return (
            <button
              key={p}
              onClick={() => toggle(p)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                active
                  ? "border-accent bg-accent/10 text-accent shadow-[0_0_12px_rgba(99,102,241,0.3)]"
                  : "border-border text-text-secondary hover:border-text-secondary"
              }`}
            >
              {p}
            </button>
          )
        })}
      </div>
    </div>
  )
}
