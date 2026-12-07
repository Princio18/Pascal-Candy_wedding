import { useEffect, useMemo, useState } from 'react'
import { event } from '../content/event.js'
import { Button, Card, Container, Input, Reveal, SectionTitle, Toast } from '../components/ui/index.js'
import { usePageTitle } from '../hooks/usePageTitle.js'
import {
  clearGalleryToken,
  downloadGalleryZip,
  fetchGalleryMedia,
  getGalleryToken,
  isSupabaseConfigured,
  verifyGalleryCode,
} from '../lib/gallery.js'

export default function Gallery() {
  usePageTitle('Galerie')
  const [code, setCode] = useState('')
  const [authed, setAuthed] = useState(() => Boolean(getGalleryToken()))
  const [loading, setLoading] = useState(() => Boolean(getGalleryToken()))
  const [error, setError] = useState('')
  const [media, setMedia] = useState({ albums: [], photos: [] })
  const [activeAlbum, setActiveAlbum] = useState('all')
  const [lightbox, setLightbox] = useState(null) // index in filtered
  const [selectedIds, setSelectedIds] = useState(new Set())

  useEffect(() => {
    if (!authed) return
    let mounted = true
    fetchGalleryMedia()
      .then((data) => { if (mounted) setMedia({ albums: data.albums || [], photos: data.photos || [] }) })
      .catch((e) => {
        if (!mounted) return
        setError(e.message)
        if (e.message.includes('expirée') || e.message.includes('autorisé')) {
          clearGalleryToken()
          setAuthed(false)
        }
      })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [authed])

  const filtered = useMemo(() => {
    if (activeAlbum === 'all') return media.photos
    return media.photos.filter((p) => p.album_id === activeAlbum)
  }, [media.photos, activeAlbum])

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await verifyGalleryCode(code.trim())
      setAuthed(true)
      setCode('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function onDownloadZip(albumId) {
    setError('')
    try {
      await downloadGalleryZip(albumId ? { albumId } : { photoIds: [...selectedIds] })
    } catch (err) {
      setError(err.message)
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <section className="py-16 sm:py-24">
        <Container className="max-w-3xl">
          <Reveal>
            <SectionTitle title="Galerie privée" subtitle="La galerie sera disponible une fois le site connecté à Supabase." />
            <div className="mt-6"><Toast tone="error" message="Supabase n'est pas configuré." /></div>
          </Reveal>
        </Container>
      </section>
    )
  }

  if (!authed) {
    return (
      <section className="py-16 sm:py-24">
        <Container className="max-w-md">
          <Reveal>
            <SectionTitle
              title="Galerie privée"
              subtitle="Entrez le code communiqué par les mariés pour accéder aux photos."
            />
          </Reveal>
          <Card className="mt-10">
            <form onSubmit={onSubmit} className="space-y-5">
              <Input
                label="Code d’accès"
                type="password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                autoComplete="off"
                required
              />
              {error ? <Toast tone="error" message={error} /> : null}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Vérification…' : 'Accéder à la galerie'}
              </Button>
            </form>
            <p className="mt-5 text-xs text-stone">{event.gallery.note}</p>
          </Card>
        </Container>
      </section>
    )
  }

  return (
    <section className="py-16 sm:py-24">
      <Container>
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionTitle
              align="left"
              title="Galerie privée"
              subtitle="Merci d’avoir partagé ce moment avec nous."
            />
            <button
              type="button"
              onClick={() => { clearGalleryToken(); setAuthed(false); setMedia({ albums: [], photos: [] }) }}
              className="self-start text-xs text-stone underline decoration-sand"
            >
              Se déconnecter
            </button>
          </div>
        </Reveal>

        {error ? <div className="mt-6"><Toast tone="error" message={error} /></div> : null}

        <div className="mt-8 flex flex-wrap gap-2">
          <FilterChip active={activeAlbum === 'all'} onClick={() => setActiveAlbum('all')} label="Toutes" />
          {media.albums.map((a) => (
            <FilterChip key={a.id} active={activeAlbum === a.id} onClick={() => setActiveAlbum(a.id)} label={a.title} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            className="px-4 py-2 text-xs"
            onClick={() => onDownloadZip(activeAlbum === 'all' ? null : activeAlbum)}
            disabled={filtered.length === 0}
          >
            Télécharger l’album (ZIP)
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="px-4 py-2 text-xs"
            onClick={() => onDownloadZip(null)}
            disabled={selectedIds.size === 0}
          >
            Télécharger la sélection ({selectedIds.size})
          </Button>
        </div>

        {loading ? <p className="mt-10 text-sm text-stone">Chargement des photos…</p> : null}
        {!loading && filtered.length === 0 ? (
          <p className="mt-10 text-sm text-stone">Aucune photo pour le moment.</p>
        ) : null}

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((p, index) => (
            <div key={p.id} className="group relative overflow-hidden rounded-xl bg-sand-light/40">
              <button
                type="button"
                onClick={() => setLightbox(index)}
                className="block aspect-[4/5] w-full"
                aria-label={`Ouvrir la photo ${index + 1}`}
              >
                <img
                  src={p.thumbUrl || p.fullUrl}
                  alt={`Photo ${index + 1}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </button>
              <label className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-ivory/90 px-2 py-1 text-[10px] text-ink shadow-sm">
                <input
                  type="checkbox"
                  checked={selectedIds.has(p.id)}
                  onChange={() => toggleSelect(p.id)}
                  className="accent-[#2E5B3C]"
                />
                Sélection
              </label>
              <a
                href={p.fullUrl}
                download
                className="absolute bottom-2 right-2 rounded-full bg-ivory/90 px-2 py-1 text-[10px] text-ink no-underline shadow-sm opacity-0 transition-opacity group-hover:opacity-100"
              >
                Télécharger
              </a>
            </div>
          ))}
        </div>

        {lightbox !== null && filtered[lightbox] ? (
          <Lightbox
            photos={filtered}
            index={lightbox}
            onClose={() => setLightbox(null)}
            onPrev={() => setLightbox((i) => (i - 1 + filtered.length) % filtered.length)}
            onNext={() => setLightbox((i) => (i + 1) % filtered.length)}
          />
        ) : null}
      </Container>
    </section>
  )
}

function FilterChip({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm transition-colors ${
        active ? 'bg-ink text-ivory' : 'border border-sand text-ink hover:bg-sand-light/60'
      }`}
    >
      {label}
    </button>
  )
}

function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onPrev()
      if (e.key === 'ArrowRight') onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onPrev, onNext])

  const p = photos[index]
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4" role="dialog" aria-modal="true">
      <button type="button" onClick={onClose} className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-2 text-sm text-white" aria-label="Fermer">Fermer</button>
      <button type="button" onClick={onPrev} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-3 text-white" aria-label="Précédente">‹</button>
      <img src={p.fullUrl || p.thumbUrl} alt={`Photo ${index + 1}`} className="max-h-[85vh] max-w-full rounded-lg object-contain" />
      <button type="button" onClick={onNext} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-3 text-white" aria-label="Suivante">›</button>
      <a href={p.fullUrl} download className="absolute bottom-4 right-4 rounded-full bg-white px-4 py-2 text-sm text-ink no-underline">Télécharger</a>
    </div>
  )
}
