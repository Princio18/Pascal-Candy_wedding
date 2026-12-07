import { cn } from '../../lib/utils.js'

export default function Select({ label, error, className, id, children, ...props }) {
  const inputId = id || props.name
  return (
    <label className="flex flex-col gap-1.5 text-sm text-ink" htmlFor={inputId}>
      <span className="font-medium">{label}</span>
      <select
        id={inputId}
        className={cn(
          'rounded-xl border border-sand bg-white/70 px-4 py-3 text-base text-ink focus:border-palm focus:outline-none',
          error && 'border-red-400',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="text-xs text-red-700">{error}</span> : null}
    </label>
  )
}
