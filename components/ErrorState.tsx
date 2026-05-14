"use client"

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  const isKeyMissing = message.includes("DEEPSEEK_API_KEY")

  return (
    <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 text-center">
      <svg className="w-12 h-12 text-red-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      {isKeyMissing ? (
        <>
          <p className="text-red-400 font-medium mb-2">{message}</p>
          <p className="text-text-secondary text-sm">
            请在项目根目录的 <code className="bg-card px-1.5 py-0.5 rounded text-xs">.env.local</code> 文件中添加你的 DeepSeek API Key
          </p>
        </>
      ) : (
        <>
          <p className="text-red-400 font-medium mb-3">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 transition-colors"
            >
              重试
            </button>
          )}
        </>
      )}
    </div>
  )
}
