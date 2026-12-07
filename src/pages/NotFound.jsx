import { Button, Container } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function NotFound() {
  usePageTitle('Page introuvable')
  return (
    <section className="py-20 sm:py-28">
      <Container className="max-w-2xl text-center">
        <p className="font-script text-4xl text-palm">Oups…</p>
        <h1 className="mt-4 font-serif text-5xl text-palm">Page introuvable</h1>
        <p className="mt-5 text-base text-ink/80">
          Cette page n’existe pas ou a été déplacée.
        </p>
        <div className="mt-10 flex justify-center">
          <Button to="/">Retour à l’accueil</Button>
        </div>
      </Container>
    </section>
  )
}
