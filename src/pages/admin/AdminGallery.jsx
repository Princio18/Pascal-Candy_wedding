import { useEffect, useState } from 'react'
import { getSettings, saveSetting } from '../../lib/admin.js'
import {
  createAlbum,
  deleteAlbum,
  deletePhoto,
  getGalleryStats,
  listAlbums,
  listAllPhotos,
  renameAlbum,
  togglePhotoHidden,
  uploadPhoto,
} from '../../lib/gallery.js'
import { Button, Card, Input, Toast } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export default function AdminGallery() {
  usePageTitle('Admin — Galerie')
  const [albums, setAlbums] = useState([])
  const [photos, setPhotos] = useState([])
  const [stats, setStats] = useState({ visits: 0, downloads: 0 })
  const [newAlbum, setNewAlbum] = useState('')
  const [code, setCode] = useState('')
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [openAt, setOpenAt] = useState('')
  const [busy, setBusy] = useState('')
  const [msg, setMsg] = useState(null)

  async function refresh() {
    try {
      const [a, p, s, settings] = await Promise.all([listAlbums(), listAllPhotos(), getGalleryStats(), getSettings()])
      setAlbums(a)
      setPhotos(p)
      setStats(s)
      const gv = settings.gallery_open
      setGalleryOpen(gv === true || gv === 'true')
      const oa = settings.gallery_open_at
      setOpenAt(oa && oa !== 'null' ? String(oa).replace(/"/g, '') : '')
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  useEffect(() => { refresh() }, [])

  async function onCreateAlbum(e) {
    e.preventDefault()
    if (!newAlbum.trim()) return
    try {
      await createAlbum(newAlbum.trim())
      setNewAlbum('')
      refresh()
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onRenameAlbum(album) {
    const title = window.prompt('Nouveau nom de l’album :', album.title)
    if (!title || !title.trim()) return
    try {
      await renameAlbum(album.id, title.trim())
      refresh()
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onDeleteAlbum(id) {
    if (!window.confirm('Supprimer cet album ? (les photos restent en base mais sans album)')) return
    try {
      await deleteAlbum(id)
      refresh()
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onUpload(e) {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    const albumId = e.target.dataset.album || null
    setMsg(null)
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      setBusy(`Envoi ${i + 1}/${files.length} : ${file.name}`)
      try {
        await uploadPhoto({ file, albumId: albumId || null })
      } catch (err) {
        setMsg({ tone: 'error', text: `${file.name} : ${err.message}` })
      }
    }
    setBusy('')
    e.target.value = ''
    refresh()
  }

  async function onToggleHidden(photo) {
    try {
      await togglePhotoHidden(photo.id, !photo.hidden)
      refresh()
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onDeletePhoto(photo) {
    if (!window.confirm('Supprimer cette photo ?')) return
    try {
      await deletePhoto(photo)
      refresh()
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onSaveCode(e) {
    e.preventDefault()
    if (code.trim().length < 4) {
      setMsg({ tone: 'error', text: 'Le code doit faire au moins 4 caractères.' })
      return
    }
    try {
      const hash = await sha256Hex(code.trim())
      await saveSetting('gallery_code_hash', hash)
      setCode('')
      setMsg({ tone: 'ok', text: 'Code galerie mis à jour.' })
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onToggleOpen(next) {
    try {
      await saveSetting('gallery_open', next)
      setGalleryOpen(next)
      setMsg({ tone: 'ok', text: next ? 'Galerie ouverte.' : 'Galerie fermée.' })
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  async function onSaveOpenAt(e) {
    e.preventDefault()
    try {
      await saveSetting('gallery_open_at', openAt || null)
      setMsg({ tone: 'ok', text: "Date d'ouverture enregistrée." })
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    }
  }

  return (
    <div className="space-y-8">
      {msg ? <Toast tone={msg.tone === 'error' ? 'error' : 'info'} message={msg.text} /> : null}
      {busy ? <Toast tone="info" message={busy} /> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Photos" value={photos.length} />
        <Stat label="Visites" value={stats.visits} />
        <Stat label="Téléchargements" value={stats.downloads} />
      </div>

      <Card>
        <h2 className="font-serif text-2xl text-palm">Accès & ouverture</h2>
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form onSubmit={onSaveCode} className="space-y-3">
            <Input label="Nouveau code d’accès (min. 4 caractères)" type="password" value={code} onChange={(e) => setCode(e.target.value)} />
            <Button type="submit" variant="secondary">Enregistrer le code</Button>
            <p className="text-xs text-stone">Le code est stocké haché (jamais en clair).</p>
          </form>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="text-sm text-ink">Galerie ouverte</span>
              <button
                type="button"
                onClick={() => onToggleOpen(!galleryOpen)}
                className={`rounded-full px-4 py-2 text-xs font-medium ${galleryOpen ? 'bg-palm text-ivory' : 'border border-sand text-ink'}`}
              >
                {galleryOpen ? 'Oui — ouverte' : 'Non — fermée'}
              </button>
            </div>
            <form onSubmit={onSaveOpenAt} className="flex flex-wrap items-end gap-3">
              <div className="min-w-[220px] flex-1">
                <Input label="Ouverture automatique le (optionnel)" type="datetime-local" value={openAt} onChange={(e) => setOpenAt(e.target.value)} />
              </div>
              <Button type="submit" variant="secondary">Enregistrer</Button>
            </form>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl text-palm">Albums</h2>
        <form onSubmit={onCreateAlbum} className="mt-4 flex flex-wrap gap-3">
          <div className="min-w-[220px] flex-1">
            <Input label="Nouvel album" value={newAlbum} onChange={(e) => setNewAlbum(e.target.value)} placeholder="Ex. Cérémonie" />
          </div>
          <div className="self-end">
            <Button type="submit" variant="secondary">Créer</Button>
          </div>
        </form>

        <div className="mt-6 space-y-4">
          <AlbumBlock
            title="Sans album"
            albumId={null}
            photos={photos.filter((p) => !p.album_id)}
            onUpload={onUpload}
            onToggleHidden={onToggleHidden}
            onDeletePhoto={onDeletePhoto}
          />
          {albums.map((a) => (
            <div key={a.id} className="rounded-xl border border-sand/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-xl text-palm">{a.title}</h3>
                <div className="flex gap-2">
                  <button type="button" onClick={() => onRenameAlbum(a)} className="text-xs text-palm underline decoration-sand">Renommer</button>
                  <button type="button" onClick={() => onDeleteAlbum(a.id)} className="text-xs text-red-700 underline decoration-red-200">Supprimer</button>
                </div>
              </div>
              <AlbumBlock
                albumId={a.id}
                photos={photos.filter((p) => p.album_id === a.id)}
                onUpload={onUpload}
                onToggleHidden={onToggleHidden}
                onDeletePhoto={onDeletePhoto}
              />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function AlbumBlock({ title, albumId, photos, onUpload, onToggleHidden, onDeletePhoto }) {
  return (
    <div className="mt-4">
      {title ? <h3 className="font-serif text-xl text-palm">{title}</h3> : null}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <label className="inline-flex cursor-pointer items-center rounded-full border border-sand px-4 py-2 text-xs font-medium text-ink hover:bg-sand-light/60">
          Ajouter des photos
          <input type="file" accept="image/*" multiple className="hidden" data-album={albumId || ''} onChange={onUpload} />
        </label>
        <span className="text-xs text-stone">{photos.length} photo(s)</span>
      </div>
      {photos.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p) => (
            <li key={p.id} className="rounded-xl border border-sand/50 bg-white/60 p-2">
              <p className="truncate text-[11px] text-stone">{p.storage_path.split('/').pop()}</p>
              <p className="mt-1 text-[11px] text-stone">{p.hidden ? 'Masquée' : 'Visible'}</p>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => onToggleHidden(p)} className="text-[11px] text-palm underline decoration-sand">
                  {p.hidden ? 'Afficher' : 'Masquer'}
                </button>
                <button type="button" onClick={() => onDeletePhoto(p)} className="text-[11px] text-red-700 underline decoration-red-200">
                  Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-2xl border border-sand/60 bg-white/60 p-5">
      <p className="text-xs font-medium tracking-[0.16em] text-stone uppercase">{label}</p>
      <p className="mt-2 font-serif text-3xl text-palm">{value}</p>
    </div>
  )
}
