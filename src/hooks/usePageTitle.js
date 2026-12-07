import { useEffect } from 'react'
import { event } from '../content/event.js'

// Met à jour le titre de l'onglet à chaque page.
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title
      ? `${title} — ${event.couple.displayName}`
      : `${event.couple.displayName} — Notre mariage`
  }, [title])
}
