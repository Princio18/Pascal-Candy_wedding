import { cn } from '../../lib/utils.js'

// Centre le contenu et limite la largeur.
export default function Container({ as: Tag = 'div', className, children }) {
  return <Tag className={cn('mx-auto w-full max-w-6xl px-6', className)}>{children}</Tag>
}
