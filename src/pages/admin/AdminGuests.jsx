import { useEffect, useState } from 'react'
import { deleteGuest, importGuests, listGuests, parseGuestsCsv, upsertGuest } from '../../lib/admin.js'
import { Button, Card, Input, Toast } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const empty = { first_name: '', last_name: '', household: '', seats: 1 }

export default function AdminGuests() {
  usePageTitle('Admin — Invités')
  const [guests, setGuests] = useState([])
  const [form, setForm] = useState(empty)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState(null)
  const [importText, setImportText] = useState('')

  async function refresh() {
    setLoading(true)
    try {
      setGuests(await listGuests())
    } catch (e) {
      setMsg({ tone: 'error', text: e.message })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let mounted = true
    listGuests()
      .then((data) => { if (mounted) setGuests(data) })
      .catch((e) => { if (mounted) setMsg({ tone: 'error', text: e.message }) })
      .finally(() => { if (mounted) setLoading(false) })
    return () => { mounted = false }
  }, [])

  function onChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setMsg(null)
    try {
      await upsertGuest(editingId ? { ...form, id: editingId } : form)
      setForm(empty)
      setEditingId(null)
      setMsg({ tone: 'ok', text: 'Invité enregistré.' })
      refresh()
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
  }

  function startEdit(g) {
    setEditingId(g.id)
    setForm({
      first_name: g.first_name || '',
      last_name: g.last_name || '',
      household: g.household || '',
      seats: g.seats || 1,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function onDelete(id) {
    if (!window.confirm('Supprimer cet invité ?')) return
    try {
      await deleteGuest(id)
      refresh()
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
  }

  async function onImportFile(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    setImportText(text)
  }

  async function onImport() {
    setMsg(null)
    try {
      const rows = parseGuestsCsv(importText)
      if (!rows.length) {
        setMsg({ tone: 'error', text: 'Aucune ligne valide trouvée (colonnes : nom, prenom, foyer, places).' })
        return
      }
      const n = await importGuests(rows)
      setImportText('')
      setMsg({ tone: 'ok', text: `${n} invité(s) importé(s).` })
      refresh()
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
  }

  return (
    <div className="space-y-8">
      {msg ? <Toast tone={msg.tone === 'error' ? 'error' : 'info'} message={msg.text} /> : null}

      <Card>
        <h2 className="font-serif text-2xl text-palm">{editingId ? 'Modifier un invité' : 'Ajouter un invité'}</h2>
        <form onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
          <Input label="Prénom *" name="first_name" value={form.first_name} onChange={onChange} required />
          <Input label="Nom *" name="last_name" value={form.last_name} onChange={onChange} required />
          <Input label="Foyer (ex. Famille Dupont)" name="household" value={form.household} onChange={onChange} />
          <Input label="Nombre de places" name="seats" type="number" min={1} max={10} value={form.seats} onChange={onChange} />
          <div className="flex items-end gap-3 sm:col-span-2">
            <Button type="submit">{editingId ? 'Enregistrer' : 'Ajouter'}</Button>
            {editingId ? (
              <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(empty) }}>
                Annuler
              </Button>
            ) : null}
          </div>
        </form>
      </Card>

      <Card>
        <h2 className="font-serif text-2xl text-palm">Import CSV</h2>
        <p className="mt-2 text-sm text-ink/80">Colonnes : <code>nom, prenom, foyer, places</code> (séparateur virgule ou point-virgule).</p>
        <div className="mt-4 flex flex-col gap-3">
          <input type="file" accept=".csv,text/csv" onChange={onImportFile} className="text-sm" />
          <textarea
            className="min-h-28 rounded-xl border border-sand bg-white/70 px-4 py-3 text-sm text-ink"
            placeholder={'nom,prenom,foyer,places\nDupont,Marie,Famille Dupont,2'}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
          />
          <div>
            <Button type="button" variant="secondary" onClick={onImport} disabled={!importText.trim()}>Importer</Button>
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-serif text-2xl text-palm">Liste des invités</h2>
          <span className="text-sm text-stone">{guests.length} invité(s)</span>
        </div>
        {loading ? <p className="mt-4 text-sm text-stone">Chargement…</p> : null}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-sand/60 text-stone">
                <th className="py-2 pr-3 font-medium">Nom</th>
                <th className="py-2 pr-3 font-medium">Prénom</th>
                <th className="py-2 pr-3 font-medium">Foyer</th>
                <th className="py-2 pr-3 font-medium">Places</th>
                <th className="py-2 pr-3 font-medium">Téléch. invit.</th>
                <th className="py-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr key={g.id} className="border-b border-sand/30">
                  <td className="py-2 pr-3">{g.last_name}</td>
                  <td className="py-2 pr-3">{g.first_name}</td>
                  <td className="py-2 pr-3 text-stone">{g.household || '—'}</td>
                  <td className="py-2 pr-3">{g.seats}</td>
                  <td className="py-2 pr-3">{g.invitation_downloads ?? 0}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEdit(g)} className="text-xs text-palm underline decoration-sand">Modifier</button>
                      <button type="button" onClick={() => onDelete(g.id)} className="text-xs text-red-700 underline decoration-red-200">Supprimer</button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && guests.length === 0 ? (
                <tr><td className="py-6 text-stone" colSpan={6}>Aucun invité pour le moment.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
