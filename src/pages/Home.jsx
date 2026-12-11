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
        {/* Mot d?coratif en arri?re-plan */}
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
              {/* Photo du couple */}
              <Reveal delay={0.1} className="relative mx-auto -mb-2 max-w-3xl lg:max-w-none">
                <div className="relative">
                  {/* halo doux derri?re la photo */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-[10%] bottom-0 top-[10%] rounded-full bg-sand-light/80 blur-2xl"
                  />
                  <img
                    src="/images/hero.jpg"
                    alt="Pascal et Candy, les futurs mari?s"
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

              <Reveal delay={0.15} className="relative z-10 mx-auto mt-[30px] mb-6 max-w-md">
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
            </div>
          </div>
        </Container>

        {/* ligne d?corative basse */}
        <div aria-hidden="true" className="h-px w-full bg-gradient-to-r from-transparent via-sand to-transparent" />
      </section>

      {/* APER?U HISTOIRE */}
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

      {/* APER?U PROGRAMME */}
      <section className="bg-ivory py-16 sm:py-24">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow={t('home.programEyebrow')}
              title={t('home.programTitle')}
              subtitle={t('home.programSubtitle')}
            />
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {program.slice(0, 3).map((step, index) => (
              <Reveal key={step.id} delay={index * 0.06}>
                <Card className="h-full">
                  <p className="font-serif text-3xl text-sand">{step.time}</p>
                  <h3 className="mt-4 font-serif text-2xl text-palm">{step.title}</h3>
                  <p className="mt-1 text-sm font-medium text-stone">{step.place}</p>
                  <p className="mt-4 text-sm leading-relaxed text-ink/80">{step.description}</p>
                </Card>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 text-center">
            <Button to="/programme" variant="secondary">
              {t('home.viewProgram')}
            </Button>
          </Reveal>
        </Container>
      </section>

      {/* LIEU + CARTE */}
      <section className="border-y border-sand/50 bg-cream py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <SectionTitle
                eyebrow={t('home.venueEyebrow')}
                title={event.venue.name}
                subtitle={t('home.venueSubtitle', {
                  time: ceremony?.timeLabel?.toLowerCase(),
                  name: event.venue.name,
                  address: event.venue.address,
                  city: event.venue.city,
                })}
                align="left"
              />
              <div className="mt-8 flex flex-wrap gap-4">
                <Button href={event.venue.mapUrl} variant="secondary">
                  {t('home.openMap')}
                </Button>
                <Button to="/infos" variant="ghost">
                  {t('home.practicalInfo')}
                </Button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-2xl border border-sand/70 bg-ivory shadow-soft">
                <iframe
                  title={t('home.venueMap')}
                  src={event.venue.mapEmbedUrl}
                  className="h-80 w-full sm:h-[420px]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* BANDEAU RSVP */}
      <section className="bg-palm py-16 text-ivory sm:py-20">
        <Container className="text-center">
          <Reveal>
            <p className="font-script text-4xl text-sand-light sm:text-5xl">{t('home.rsvpEyebrow')}</p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
              {t('home.rsvpTitle')}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ivory/80">
              {t('home.rsvpSubtitle', { date: event.rsvpDeadlineLabel })}
            </p>
            <div className="mt-9">
              <Button to="/rsvp" className="!bg-sand !text-palm hover:!bg-ivory hover:!text-palm">
                {t('nav.rsvpLong')}
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
