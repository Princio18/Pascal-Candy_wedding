import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils.js'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-sm font-medium transition-all duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-palm disabled:cursor-not-allowed disabled:opacity-50'

const variants = {
  primary: 'bg-ink text-ivory hover:-translate-y-0.5 hover:shadow-md',
  secondary: 'border border-ink text-ink hover:-translate-y-0.5 hover:bg-ink/5',
  ghost: 'text-palm hover:bg-sand-light',
}

// Bouton polymorphe : rendu en <Link> (to), <a> (href) ou <button>.
export default function Button({
  variant = 'primary',
  to,
  href,
  className,
  children,
  type = 'button',
  ...props
}) {
  const classes = cn(base, variants[variant], className)

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }
  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
