import { useEffect, useState } from 'react'
import { pdf } from '@react-pdf/renderer'
import QRCode from 'qrcode'
import { event } from '../content/event.js'
import { invitationContent } from '../content/invitation.js'
import { displayGuestName, incrementInvitationDownload, isSupabaseConfigured, searchGuests } from '../lib/guests.js'
import InvitationPdf from '../lib/pdf/InvitationPdf.jsx'
import { Button, Card, Container, Input, Reveal, SectionTitle, Toast } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'

function siteUrl() {
  return import.meta.env.VITE_SITE_URL || window.location.origin
}

export default function Invitation() {
  usePageTitle('Mon invitation')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState(null)
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')

  // Génère le QR code (une seule fois) vers l'URL du site.
  useEffect(() => {
    QRCode.toDataURL(siteUrl(), { width: 192, margin: 1, color: { dark: '#1B2A24', light: '#FAF7F2' } })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''))
  }, [])

  // Recherche côté serveur avec un petit délai pour éviter un appel à chaque frappe.
  useEffect(() => {
    if (!isSupabaseConfigured) return
    const q = query.trim()
    if (q.length < 2) return undefined
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const data = await searchGuests(q)
        setResults(data)
        setSearched(true)
      } catch {
        setResults([])
        setSearched(true)
      } finally {
        setLoading(false)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [query])

  const selectedName = selected ? displayGuestName(selected) : ''
  const demoName = query.trim().slice(0, 60)
  const previewName = isSupabaseConfigured ? selectedName : demoName
  const previewSeats = selected?.seats || 1

  async function makePdfBlob(name, seats) {
    const doc = <InvitationPdf guestName={name} seats={seats} qrDataUrl={qrDataUrl} />
    return pdf(doc).toBlob()
  }

  async function handleDownload() {
    if (!previewName) return
    setError('')
    setGenerating(true)
    try {
      const blob = await makePdfBlob(previewName, previewSeats)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `invitation-${previewName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      // Compteur par invité (non bloquant).
      if (selected?.id) incrementInvitationDownload(selected.id)
    } catch {
      setError("Impossible de générer le PDF. Merci de réessayer.")
    } finally {
      setGenerating(false)
    }
  }

  async function handlePrint() {
    if (!previewName) return
    setError('')
    setGenerating(true)
    try {
      const blob = await makePdfBlob(previewName, previewSeats)
      const url = URL.createObjectURL(blob)
      const iframe = document.createElement('iframe')
      iframe.style.position = 'fixed'
      iframe.style.right = '0'
      iframe.style.bottom = '0'
      iframe.style.width = '0'
      iframe.style.height = '0'
      iframe.style.border = '0'
      iframe.src = url
      iframe.onload = () => {
        iframe.contentWindow?.focus()
        iframe.contentWindow?.print()
        setTimeout(() => {
          iframe.remove()
          URL.revokeObjectURL(url)
        }, 1000)
      }
      document.body.appendChild(iframe)
    } catch {
      setError("Impossible d'ouvrir l'aperçu d'impression.")
    } finally {
      setGenerating(false)
    }
  }

  function onSelectGuest(guest) {
    setSelected(guest)
    setQuery(displayGuestName(guest))
    setResults([])
    setSearched(false)
  }

  function onQueryChange(value) {
    setQuery(value)
    // Si l'utilisateur modifie le texte, on désélectionne l'invité choisi.
    if (selected && value !== displayGuestName(selected)) setSelected(null)
    // Réinitialise les résultats quand la saisie est trop courte.
    if (value.trim().length < 2) {
      setResults([])
      setSearched(false)
    }
  }

  return (
    <div className="bg-ivory">
      <section className="py-16 sm:py-24">
        <Container className="max-w-5xl">
          <Reveal>
            <SectionTitle title={invitationContent.title} subtitle={invitationContent.intro} />
          </Reveal>

          <div className="mt-12 grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            {/* Colonne recherche */}
            <Reveal>
              <Card>
                {!isSupabaseConfigured ? (
                  <div className="mb-6">
                    <Toast tone="error" message={invitationContent.notConfigured} />
                    <p className="mt-3 text-sm text-ink/80">
                      Mode démo : saisissez un nom ci-dessous pour générer un aperçu d’invitation.
                    </p>
                  </div>
                ) : null}

                <div className="space-y-4">
                  <Input
                    label={invitationContent.searchLabel}
                    placeholder={invitationContent.searchPlaceholder}
                    value={query}
                    onChange={(e) => onQueryChange(e.target.value)}
                    autoComplete="off"
                    maxLength={60}
                  />
                  <p className="text-xs text-stone">{invitationContent.searchHelp}</p>
                </div>

                {loading ? <p className="mt-4 text-sm text-stone">{invitationContent.searching}</p> : null}

                {isSupabaseConfigured && searched && results.length === 0 && query.trim().length >= 2 ? (
                  <div className="mt-5 rounded-xl border border-sand/60 bg-sand-light/30 p-4">
                    <p className="text-sm text-ink">{invitationContent.noResult}</p>
                    <a
                      href={`mailto:${event.contact.email}`}
                      className="mt-2 inline-block text-sm text-palm underline decoration-sand underline-offset-4"
                    >
                      {invitationContent.contactCta}
                    </a>
                  </div>
                ) : null}

                {results.length > 0 ? (
                  <div className="mt-5">
                    <p className="mb-2 text-xs font-medium tracking-[0.16em] text-stone uppercase">
                      {invitationContent.selectPrompt}
                    </p>
                    <ul className="space-y-2">
                      {results.map((g) => (
                        <li key={g.id}>
                          <button
                            type="button"
                            onClick={() => onSelectGuest(g)}
                            className="flex w-full items-center justify-between rounded-xl border border-sand/60 bg-white/50 px-4 py-3 text-left text-sm text-ink transition-colors hover:bg-sand-light/60"
                          >
                            <span className="font-medium text-palm">{displayGuestName(g)}</span>
                            <span className="text-xs text-stone">
                              {g.seats} {invitationContent.card.placesLabel}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                <div className="mt-8 flex flex-wrap gap-3">
                  <Button type="button" onClick={handleDownload} disabled={!previewName || generating}>
                    {generating ? invitationContent.generating : invitationContent.download}
                  </Button>
                  <Button type="button" variant="secondary" onClick={handlePrint} disabled={!previewName || generating}>
                    {invitationContent.print}
                  </Button>
                </div>
                {error ? <div className="mt-4"><Toast tone="error" message={error} /></div> : null}
              </Card>
            </Reveal>

            {/* Colonne aperçu */}
            <Reveal delay={0.05}>
              <div>
                <p className="mb-4 text-xs font-medium tracking-[0.2em] text-stone uppercase">
                  {invitationContent.previewTitle}
                </p>
                <InvitationPreview guestName={previewName} seats={previewSeats} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </div>
  )
}

function InvitationPreview({ guestName, seats }) {
  const name = guestName || invitationContent.demoName
  const nameSize =
    name.length > 42 ? 'text-xl sm:text-2xl' : name.length > 28 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'

  return (
    <div className="rounded-2xl border border-sand/60 bg-ivory p-5 shadow-sm sm:p-7">
      <div className="border border-sand/70 px-5 py-8 text-center sm:px-8 sm:py-10">
        <p className="font-serif text-lg tracking-[0.2em] text-palm">{event.couple.monogram}</p>
        <div className="mx-auto mt-4 h-px w-10 bg-sand" aria-hidden="true" />
        <p className="mt-5 text-[10px] tracking-[0.25em] text-stone uppercase">
          {invitationContent.card.headline}
        </p>
        <h2 className="mt-4 font-serif text-3xl text-palm sm:text-4xl">
          {event.couple.groom} <span className="text-sand">&amp;</span> {event.couple.bride}
        </h2>

        <div className="mx-auto mt-6 h-px w-10 bg-sand" aria-hidden="true" />
        <p className={`mt-6 font-serif text-palm ${nameSize}`}>{name}</p>
        <p className="mt-2 text-xs text-stone">
          {seats} {invitationContent.card.placesLabel}
        </p>
        <div className="mx-auto mt-6 h-px w-10 bg-sand" aria-hidden="true" />

        <p className="mx-auto mt-6 max-w-sm text-sm leading-relaxed text-ink/80">
          {invitationContent.card.welcome}
        </p>

        <div className="mx-auto mt-8 max-w-md space-y-3 text-left">
          {event.events.map((ev) => (
            <div key={ev.id} className="flex items-baseline justify-between gap-4 border-b border-sand/40 pb-2 text-xs sm:text-sm">
              <span className="font-medium text-ink">{ev.label}</span>
              <span className="shrink-0 text-right text-ink/80">
                {ev.dateLabel} · {ev.timeLabel}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-7 text-sm text-ink/85">
          <p className="font-medium text-palm">{event.venue.name}</p>
          <p className="mt-1 text-xs text-stone">{event.venue.address}</p>
        </div>

        <p className="mt-6 text-xs text-ink/75">
          {invitationContent.card.dressCodeLabel} : {invitationContent.card.dressCode}
        </p>

        <p className="mt-8 text-[11px] text-stone">{invitationContent.card.rsvpNote}</p>
        <p className="mt-2 text-sm tracking-wide text-palm">{event.couple.hashtag}</p>
      </div>
    </div>
  )
}
