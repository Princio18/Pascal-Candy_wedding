import { faq } from '../content/faq.js'
import { Container, Reveal, SectionTitle } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

export default function Infos() {
  usePageTitle('Infos pratiques')
  return (
    <section className="py-16 sm:py-24">
      <Container className="max-w-3xl">
        <Reveal>
          <SectionTitle title="Infos pratiques" subtitle="Tout ce qu’il faut savoir pour venir sereinement." />
        </Reveal>
        <div className="mt-12 space-y-4">
          {faq.map((item) => (
            <Reveal key={item.question}>
              <details className="rounded-2xl border border-sand/60 bg-white/60 p-5">
                <summary className="cursor-pointer list-none font-medium text-palm">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink/80">{item.answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}
