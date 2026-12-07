import { event } from '../content/event.js'
import { Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Rsvp() {
  usePageTitle('Confirmer ma présence')
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <Reveal>
          <SectionTitle
            title="Confirmer ma présence"
            subtitle={`Merci de répondre avant le ${event.rsvpDeadlineLabel}. Le formulaire sera disponible à la phase 4.`}
          />
        </Reveal>
      </Container>
    </section>
  )
}
