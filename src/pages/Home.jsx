import { useTranslation } from 'react-i18next'
import { event } from '../content/event.js'
import { program } from '../content/program.js'
import { story } from '../content/story.js'
import Countdown from '../components/home/Countdown.jsx'
import { Badge, Button, Card, Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Home() {
  usePageTitle('')
  const { t } = useTranslation()

  const ceremony = event.events.find((e) => e.id === 'ceremony')

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ivory">
        {/* Mot décoratif en arrière-plan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-16 select-none text-center font-serif text-[5.5rem] leading-none tracking-tight text-sand/35 sm:top-10 sm:text-[9rem] lg:text-[13rem]"
        >
          mariage.
        </div>

        <Container className="relative pb-0 pt-10 sm:pt-14 lg:pt-16">
          <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            {/* Colonne texte */}
            <Reveal className="relative z-10 max-w-xl pt-4 lg:pt-10">
              <Badge>
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-meadow" aria-hidden="true" />
                {t('home.badge', { date: event.rsvpDeadlineLabel })}
              </Badge>

              <h1 className="mt-7 font-serif text-5xl font-medium leading-[0.95] tracking-tight text-palm sm:text-7xl">
                {event.couple.groom}
                <span className="mx-3 text-sand sm:mx-4">&amp;</span>
                {event.couple.bride}
              </h1>

              <p className="mt-5 font-script text-4xl text-palm/85 sm:text-5xl">{event.tagline}</p>

              <p className="mt-7 max-w-md text-lg leading-relaxed text-ink/80">{event.intro}</p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Button to="/rsvp">{t('nav.rsvpLong')}</Button>
                <Button href="#decouvrir" variant="secondary">
                  {t('home.discover')}
                </Button>
              </div>
            </Reveal>

            {/* Colonne infos + photo */}
            <div className="relative">
              <Reveal delay={0.1} className="relative z-10 mb-6 lg:ml-auto lg:max-w-md">
                <div className="rounded-2xl border border-sand/60 bg-white/55 p-6 backdrop-blur-sm sm:p-8">
                  <p className="text-xs font-medium tracking-[0.22em] text-stone uppercase">
                    {t('home.countdown')}
                  </p>
                  <div className="mt-5">
                    <Countdown />
                  </div>

                  <div className="mt-7 grid gap-4 border-t border-sand/50 pt-6 text-sm sm:grid-cols-2">
                    <div>
                      <p className="text-stone">{t('home.ceremony')}</p>
                      <p className="mt-1 font-medium text-ink">
                        {ceremony?.dateLabel}
                        <br />
                        {ceremony?.timeLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-stone">{t('home.venue')}</p>
                      <p className="mt-1 font-medium text-ink">
                        <a
                          href={event.venue.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="underline decoration-sand underline-offset-4 hover:text-palm"
                        >
                          {event.venue.name}
                        </a>
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>

              {/* Photo du couple */}
              <Reveal delay={0.15} className="relative mx-auto -mb-2 max-w-3xl lg:max-w-none">
                <div className="relative">
                  {/* halo doux derrière la photo */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-[10%] bottom-0 top-[10%] rounded-full bg-sand-light/80 blur-2xl"
                  />
                  <img
                    src="/images/hero.jpg"
                    alt="Pascal et Candy, les futurs mariés"
                    width={735}
                    height={428}
                    fetchPriority="high"
                    className="relative z-[1] mx-auto block h-[320px] w-full max-w-2xl object-cover object-center sm:h-[420px] lg:h-[500px]"
                    style={{
                      WebkitMaskImage:
                        'linear-gradient(to bottom, transparent 0%, black 12%, black 78%, transparent 100%)',
                      maskImage:
                        'linear-gradient(to bottom, transparent 0%, black 12%, black 78%, transparent 100%)',
                    }}
                    loading="eager"
                    decoding="async"
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </Container>

        {/* ligne décorative basse */}
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-sand to-transparent" />
      </section>

      {/* APERÇU HISTOIRE */}
      <section id="decouvrir" className="bg-sand-light/40 py-16 sm:py-24">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <SectionTitle
                eyebrow={t('home.storyEyebrow')}
                title={story.title}
                subtitle={story.intro}
                align="left"
              />
              <div className="mt-8">
                <Button to="/notre-histoire" variant="secondary">
                  {t('home.readStory')}
                </Button>
              </div>
            </Reveal>

            <div className="grid gap-5 sm:grid-cols-2">
              {story.milestones.slice(0, 4).map((item, index) => (
                <Reveal key={item.title} delay={index * 0.05}>
                  <div className="border-l border-sand pl-5">
                    <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">
                      {item.date}
                    </p>
                    <h3 className="mt-2 font-serif text-xl text-palm">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink/80">{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* PROGRAMME EN 3 JALONS */}
      <section className="bg-ivory py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow={t('home.programEyebrow')}
              title={t('home.programTitle')}
              subtitle={program.intro}
            />
          </Reveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {event.events.map((item, index) => (
              <Reveal key={item.id} delay={index * 0.05}>
                <Card className="h-full bg-white/50">
                  <p className="font-script text-3xl text-sand">{String(index + 1).padStart(2, '0')}</p>
                  <p className="mt-4 text-xs font-medium tracking-[0.2em] text-stone uppercase">
                    {item.dateLabel}
                  </p>
                  <h3 className="mt-3 font-serif text-2xl text-palm">{item.label}</h3>
                  <p className="mt-2 text-sm font-medium text-ink">{item.timeLabel}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/80">{item.description}</p>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 text-center">
            <Button to="/programme" variant="secondary">
              {t('home.seeProgram')}
            </Button>
          </Reveal>
        </Container>
      </section>

      {/* LIEU */}
      <section className="bg-sand-light/40 py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <SectionTitle
                eyebrow={t('home.venueEyebrow')}
                title={event.venue.name}
                subtitle={t('home.venueText')}
                align="left"
              />
              <p className="mt-6 text-base text-ink/80">
                {event.venue.address}
                <br />
                {event.venue.city}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Button href={event.venue.mapUrl} target="_blank" rel="noreferrer" variant="secondary">
                  {t('home.seeMap')}
                </Button>
                <Button to="/programme#lieu" variant="ghost">
                  {t('home.venueDetails')}
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-2xl border border-sand/60 bg-white/50">
                <div className="aspect-[4/3]">
                  <iframe
                    title={`Carte - ${event.venue.name}`}
                    src={`https://www.google.com/maps?q=${encodeURIComponent(event.venue.name)}&output=embed`}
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

      {/* APPEL À L'ACTION */}
      <section className="bg-ivory py-16 sm:py-24">
        <Container>
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="font-script text-4xl text-palm">{event.couple.monogram}</p>
              <h2 className="mt-4 font-serif text-3xl text-palm sm:text-4xl">
                {t('home.ctaTitle')}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-ink/80">
                {t('home.ctaText', { date: event.rsvpDeadlineLabel })}
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <Button to="/rsvp">{t('nav.rsvpLong')}</Button>
                <Button to="/invitation" variant="secondary">
                  {t('home.downloadInvitation')}
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
