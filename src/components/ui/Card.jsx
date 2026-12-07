import { cn } from '../../lib/utils.js'

export default function Card({ as: Tag = 'div', className, children }) {
  return (
    <Tag className={cn('rounded-2xl border border-sand/60 bg-white/60 p-6 sm:p-8', className)}>
      {children}
    </Tag>
  )
}
