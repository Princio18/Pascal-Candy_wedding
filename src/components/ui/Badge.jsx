import { cn } from '../../lib/utils.js'

export default function Badge({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border border-sand bg-sand-light/60 px-4 py-1.5 text-xs font-medium tracking-wide text-ink',
        className,
      )}
    >
      {children}
    </span>
  )
}
