"use client"

interface GenerateButtonProps {
  disabled: boolean
  loading: boolean
  done: boolean
  onClick: () => void
}

export default function GenerateButton({ disabled, loading, done, onClick }: GenerateButtonProps) {
  const base = "w-full py-3 px-6 rounded-xl font-semibold text-white transition-all duration-300"
  const idle = "bg-gradient-to-r from-accent to-accent-secondary hover:opacity-90"
  const loadingStyle = "bg-gradient-to-r from-accent to-accent-secondary cursor-wait"
  const doneStyle = "bg-green-600"
  const disStyle = "bg-gray-700 text-gray-500 cursor-not-allowed"

  const style = disabled ? disStyle : done ? doneStyle : loading ? loadingStyle : idle

  const label = loading ? "AI 正在创作..." : done ? "已生成" : "生成 10 个 Hook"

  return (
    <button disabled={disabled || loading} onClick={onClick} className={`${base} ${style}`}>
      {loading && (
        <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 align-middle" />
      )}
      {label}
    </button>
  )
}
