import { event } from '../content/event.js'
import { program } from '../content/program.js'
import { Card, Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Program() {
  usePageTitle('Programme & lieu')
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionTitle title={program.title} subtitle={program.intro} />
        </Reveal>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {event.events.map((item) => (
            <Reveal key={item.id}>
              <Card>
                <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">
                  {item.dateLabel}
                </p>
                <h3 className="mt-3 font-serif text-2xl text-palm">{item.label}</h3>
                <p className="mt-2 text-sm font-medium text-ink">{item.timeLabel}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{item.description}</p>
              </Card>
            </Reveal>
          ))}
        </div>

        <div id="lieu" className="mt-20">
          <Reveal>
            <SectionTitle
              eyebrow="Le lieu"
              title={event.venue.name}
              subtitle={`${event.venue.address} — ${event.venue.city}`}
            />
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
