import { event } from '../content/event.js'
import { program } from '../content/program.js'
import { downloadIcs } from '../lib/calendar.js'
import { Button, Card, Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

function mapLinks() {
  const q = encodeURIComponent(event.venue.mapQuery || event.venue.name)
  return {
    google: `https://www.google.com/maps/search/?api=1&query=${q}`,
    waze: `https://waze.com/ul?q=${q}&navigate=yes`,
  }
}

export default function Program() {
  usePageTitle('Programme & lieu')
  const links = mapLinks()

  return (
    <div className="bg-ivory">
      {/* Programme */}
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle title={program.title} subtitle={program.intro} />
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {event.events.map((item) => (
              <Reveal key={item.id}>
                <Card className="flex h-full flex-col">
                  <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">
                    {item.dateLabel}
                  </p>
                  <h3 className="mt-3 font-serif text-2xl text-palm">{item.label}</h3>
                  <p className="mt-2 text-sm font-medium text-ink">{item.timeLabel}</p>
                  <p className="mt-1 text-sm text-stone">{event.venue.name}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink/80">{item.description}</p>

                  <div className="mt-6 flex flex-wrap gap-3 pt-2">
                    <Button
                      variant="secondary"
                      className="px-4 py-2 text-xs"
                      href={links.google}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Itinéraire
                    </Button>
                    <Button
                      variant="ghost"
                      className="px-3 py-2 text-xs"
                      href={links.waze}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Waze
                    </Button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadIcs({
                          title: `${item.label} — ${event.couple.displayName}`,
                          date: item.date,
                          time: item.time,
                          durationHours: 4,
                          location: `${event.venue.name}, ${event.venue.address}`,
                          description: item.description,
                        })
                      }
                      className="inline-flex items-center rounded-full px-3 py-2 text-xs font-medium text-palm underline decoration-sand underline-offset-4 hover:bg-sand-light/60"
                    >
                      Ajouter au calendrier (.ics)
                    </button>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Lieu */}
      <section id="lieu" className="scroll-mt-24 bg-sand-light/40 py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <SectionTitle
                eyebrow={program.venueTitle}
                title={event.venue.name}
                subtitle={program.venueText}
                align="left"
              />
              <p className="mt-6 text-base text-ink/80">
                {event.venue.address}
                <br />
                {event.venue.city}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button href={links.google} target="_blank" rel="noreferrer" variant="secondary">
                  Ouvrir dans Google Maps
                </Button>
                <Button href={links.waze} target="_blank" rel="noreferrer" variant="ghost">
                  Ouvrir dans Waze
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-2xl border border-sand/60 bg-white/50">
                <div className="aspect-[4/3]">
                  <iframe
                    title={`Carte - ${event.venue.name}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(event.venue.mapQuery || event.venue.name)}&output=embed`}
                    className="h-full w-full"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Hébergements */}
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle
              title={program.accommodationsTitle}
              subtitle={program.accommodationsIntro}
            />
          </Reveal>
          <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
            {program.accommodations.map((place) => (
              <Reveal key={place.name}>
                <Card>
                  <h3 className="font-serif text-xl text-palm">{place.name}</h3>
                  <p className="mt-2 text-sm font-medium text-ink">{place.distance}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink/80">{place.note}</p>
                  {place.url ? (
                    <a
                      href={place.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-block text-sm text-palm underline decoration-sand underline-offset-4"
                    >
                      Voir sur la carte
                    </a>
                  ) : null}
                </Card>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </div>
  )
}
