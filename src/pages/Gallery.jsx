import { Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Gallery() {
  usePageTitle('Galerie')
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <Reveal>
          <SectionTitle
            title="Galerie privée"
            subtitle="La galerie photo sera disponible après le mariage, sur accès par code. (Phase 7.)"
          />
        </Reveal>
      </Container>
    </section>
  )
}
