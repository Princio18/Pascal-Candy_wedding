import { event } from './content/event.js'

// Phase 0 : page minimale pour valider le thème (palette, polices, mise en page).
// Le routeur et les vraies pages arrivent en Phase 1.
function App() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 py-16 text-center">
        <p className="mb-6 text-sm tracking-[0.25em] text-stone uppercase">
          Site en construction
        </p>

        <p className="font-script text-3xl text-palm">{event.tagline}</p>

        <h1 className="mt-3 font-serif text-5xl font-medium text-palm sm:text-7xl">
          {event.couple.displayName}
        </h1>

        <p className="mt-6 max-w-xl text-lg text-ink/80">{event.intro}</p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <span className="rounded-full bg-ink px-7 py-3 text-sm font-medium text-ivory">
            Bouton principal
          </span>
          <span className="rounded-full border border-ink px-7 py-3 text-sm font-medium text-ink">
            Bouton secondaire
          </span>
        </div>

        <div className="mt-14 flex items-center gap-3 text-sm text-stone">
          <span className="h-px w-10 bg-sand" aria-hidden="true" />
          <span className="font-serif text-2xl text-palm" aria-label="Monogramme">
            {event.couple.monogram}
          </span>
          <span className="h-px w-10 bg-sand" aria-hidden="true" />
        </div>

        <p className="mt-10 text-sm text-stone">
          {event.events[1].dateLabel} · {event.venue.name}
        </p>
      </main>
    </div>
  )
}

export default App
