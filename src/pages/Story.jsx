import { story } from '../content/story.js'
import { Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Story() {
  usePageTitle('Notre histoire')
  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <SectionTitle title={story.title} subtitle={story.intro} />
        </Reveal>
        <div className="mx-auto mt-14 max-w-3xl space-y-10">
          {story.milestones.map((item) => (
            <Reveal key={item.title}>
              <article className="border-l border-sand pl-6">
                <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">
                  {item.date}
                </p>
                <h3 className="mt-2 font-serif text-2xl text-palm">{item.title}</h3>
                <p className="mt-3 text-base text-ink/80">{item.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-14 text-center font-script text-3xl text-palm">{story.note}</p>
      </Container>
    </section>
  )
}
