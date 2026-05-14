"use client"

import { CONTENT_TYPES } from "@/types"

interface TypePickerProps {
  selected: string
  onChange: (type: string) => void
}

export default function TypePicker({ selected, onChange }: TypePickerProps) {
  return (
    <div>
      <label className="block text-sm text-text-secondary mb-2">内容类型</label>
      <div className="flex flex-wrap gap-2">
        {CONTENT_TYPES.map((t) => {
          const active = selected === t
          return (
            <button
              key={t}
              onClick={() => onChange(t)}
              className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                active
                  ? "border-accent-secondary bg-accent-secondary/10 text-accent-secondary shadow-[0_0_12px_rgba(168,85,247,0.3)]"
                  : "border-border text-text-secondary hover:border-text-secondary"
              }`}
            >
              {t}
            </button>
          )
        })}
      </div>
    </div>
  )
}
