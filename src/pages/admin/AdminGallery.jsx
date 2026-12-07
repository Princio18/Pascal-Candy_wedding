import { Card } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function AdminGallery() {
  usePageTitle('Admin — Galerie')
  return (
    <Card>
      <h2 className="font-serif text-2xl text-palm">Galerie (administration)</h2>
      <p className="mt-3 text-sm leading-relaxed text-ink/80">
        La gestion de la galerie (dépôt photos, albums, code d’accès, ouverture/fermeture, statistiques)
        sera activée à la Phase 7.
      </p>
    </Card>
  )
}
