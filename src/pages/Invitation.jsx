import { Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Invitation() {
  usePageTitle('Mon invitation')
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <Reveal>
          <SectionTitle
            title="Mon invitation"
            subtitle="Retrouvez et téléchargez votre invitation personnalisée. (Disponible à la phase 5.)"
          />
        </Reveal>
      </Container>
    </section>
  )
}
