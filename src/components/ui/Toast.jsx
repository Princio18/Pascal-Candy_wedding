import { cn } from '../../lib/utils.js'

export default function Toast({ message, tone = 'info' }) {
  if (!message) return null
  const toneClass =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : 'border-sand bg-sand-light/80 text-ink'

  return (
    <p
      role="status"
      aria-live="polite"
      className={cn('rounded-xl border px-4 py-3 text-sm', toneClass)}
    >
      {message}
    </p>
  )
}
