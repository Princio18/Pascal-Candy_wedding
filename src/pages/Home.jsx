import { event } from '../content/event.js'
import { Button, Container, Reveal } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Home() {
  usePageTitle('')
  return (
    <section className="bg-ivory">
      <Container className="py-20 sm:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-medium tracking-[0.25em] text-stone uppercase">
            {event.couple.hashtag}
          </p>
          <p className="mt-6 font-script text-3xl text-palm">{event.tagline}</p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-palm sm:text-7xl">
            {event.couple.displayName}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink/80">{event.intro}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button to="/rsvp">Confirmer ma présence</Button>
            <Button to="/notre-histoire" variant="secondary">
              Découvrir le site
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
