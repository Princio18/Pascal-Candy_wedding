import { cn } from '../../lib/utils.js'

export default function Textarea({ label, error, className, id, rows = 4, ...props }) {
  const inputId = id || props.name
  return (
    <label className="flex flex-col gap-1.5 text-sm text-ink" htmlFor={inputId}>
      <span className="font-medium">{label}</span>
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'rounded-xl border border-sand bg-white/70 px-4 py-3 text-base text-ink placeholder:text-stone/70 focus:border-palm focus:outline-none',
          error && 'border-red-400',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-red-700">{error}</span> : null}
    </label>
  )
}
