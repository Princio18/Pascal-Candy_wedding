import { cn } from '../../lib/utils.js'

export default function SectionTitle({ eyebrow, title, subtitle, align = 'center', className }) {
  const alignClass = align === 'left' ? 'text-left items-start' : 'text-center items-center'
  return (
    <div className={cn('flex flex-col gap-3', alignClass, className)}>
      {eyebrow ? (
        <p className="text-xs font-medium tracking-[0.25em] text-stone uppercase">{eyebrow}</p>
      ) : null}
      <h2 className="font-serif text-3xl text-palm sm:text-4xl">{title}</h2>
      {subtitle ? <p className="max-w-2xl text-base text-ink/80">{subtitle}</p> : null}
    </div>
  )
}
