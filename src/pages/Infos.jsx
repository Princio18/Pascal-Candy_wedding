import { event } from '../content/event.js'
import { faq } from '../content/faq.js'
import { infos } from '../content/infos.js'
import { Button, Card, Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Infos() {
  usePageTitle('Infos pratiques')
  const giftUrl = infos.gifts.url || event.giftUrl

  return (
    <div className="bg-ivory">
      <section className="py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle title={infos.title} subtitle={infos.intro} />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Reveal>
              <Card className="h-full">
                <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">À prévoir</p>
                <h3 className="mt-3 font-serif text-2xl text-palm">{infos.dressCode.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink/80">{infos.dressCode.text}</p>
              </Card>
            </Reveal>
            <Reveal delay={0.05}>
              <Card className="h-full">
                <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">Accès</p>
                <h3 className="mt-3 font-serif text-2xl text-palm">{infos.transport.title}</h3>
                <p className="mt-4 text-sm leading-relaxed text-ink/80">{infos.transport.text}</p>
                <div className="mt-5">
                  <Button
                    href={event.venue.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    variant="secondary"
                    className="px-5 py-2.5 text-xs"
                  >
                    Itinéraire vers le lieu
                  </Button>
                </div>
              </Card>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="bg-sand-light/40 py-16 sm:py-24">
        <Container className="max-w-3xl">
          <Reveal>
            <SectionTitle eyebrow="FAQ" title="Questions fréquentes" align="left" />
          </Reveal>
          <div className="mt-10 space-y-4">
            {faq.map((item) => (
              <Reveal key={item.question}>
                <details className="group rounded-2xl border border-sand/60 bg-white/60 p-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-palm">
                    <span>{item.question}</span>
                    <span className="text-sand transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{item.answer}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Cadeaux / cagnotte */}
      <section className="py-16 sm:py-24">
        <Container className="max-w-3xl">
          <Reveal>
            <Card className="text-center">
              <p className="font-script text-3xl text-sand">Un petit mot</p>
              <h2 className="mt-3 font-serif text-3xl text-palm">{infos.gifts.title}</h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-ink/80">
                {infos.gifts.text}
              </p>
              <div className="mt-8">
                {giftUrl ? (
                  <Button href={giftUrl} target="_blank" rel="noreferrer">
                    {infos.gifts.cta}
                  </Button>
                ) : (
                  <p className="text-sm text-stone">
                    Le lien de la cagnotte sera communiqué prochainement.
                  </p>
                )}
              </div>
            </Card>
          </Reveal>
        </Container>
      </section>

      {/* Contact */}
      <section className="border-t border-sand/40 bg-sand-light/30 py-14">
        <Container className="max-w-3xl text-center">
          <Reveal>
            <h2 className="font-serif text-2xl text-palm">{infos.contact.title}</h2>
            <p className="mt-3 text-sm text-ink/80">{infos.contact.text}</p>
            <div className="mt-5 flex flex-col items-center gap-2 text-sm">
              <a className="text-palm underline decoration-sand underline-offset-4" href={`mailto:${event.contact.email}`}>
                {event.contact.email}
              </a>
              <a className="text-palm underline decoration-sand underline-offset-4" href={`tel:${event.contact.phone.replace(/\s/g, '')}`}>
                {event.contact.phone}
              </a>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
