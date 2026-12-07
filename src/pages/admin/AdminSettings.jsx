import { useEffect, useState } from 'react'
import { getSettings, saveSetting } from '../../lib/admin.js'
import { Button, Card, Input, Toast } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function AdminSettings() {
  usePageTitle('Admin — Paramètres')
  const [values, setValues] = useState({
    rsvp_deadline: '2027-07-14',
    event_date: '2027-08-14',
    gift_url: '',
  })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    getSettings()
      .then((map) => {
        setValues((v) => ({
          ...v,
          rsvp_deadline: (map.rsvp_deadline || v.rsvp_deadline).replace(/"/g, ''),
          event_date: (map.event_date || v.event_date).replace(/"/g, ''),
          gift_url: typeof map.gift_url === 'string' ? map.gift_url : (map.gift_url ?? '').toString().replace(/^"|"$/g, ''),
        }))
      })
      .catch((e) => setMsg({ tone: 'error', text: e.message }))
      .finally(() => setLoading(false))
  }, [])

  function onChange(e) {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
  }

  async function onSave(e) {
    e.preventDefault()
    setMsg(null)
    try {
      await Promise.all([
        saveSetting('rsvp_deadline', values.rsvp_deadline),
        saveSetting('event_date', values.event_date),
        saveSetting('gift_url', values.gift_url),
      ])
      setMsg({ tone: 'ok', text: 'Paramètres enregistrés.' })
    } catch (err) {
      setMsg({ tone: 'error', text: err.message })
    }
  }

  return (
    <div className="space-y-8">
      {msg ? <Toast tone={msg.tone === 'error' ? 'error' : 'info'} message={msg.text} /> : null}

      <Card>
        <h2 className="font-serif text-2xl text-palm">Paramètres du site</h2>
        <p className="mt-2 text-sm text-ink/80">
          Ces valeurs sont stockées dans Supabase (table <code>settings</code>). Les dates affichées sur le site
          restent aussi dans <code>src/content/event.js</code> (à aligner manuellement).
        </p>

        {loading ? <p className="mt-6 text-sm text-stone">Chargement…</p> : (
          <form onSubmit={onSave} className="mt-6 grid gap-5 max-w-xl">
            <Input
              label="Date limite RSVP (AAAA-MM-JJ)"
              name="rsvp_deadline"
              type="date"
              value={values.rsvp_deadline}
              onChange={onChange}
            />
            <Input
              label="Date de l'événement (AAAA-MM-JJ)"
              name="event_date"
              type="date"
              value={values.event_date}
              onChange={onChange}
            />
            <Input
              label="Lien de la liste de cadeaux / cagnotte"
              name="gift_url"
              type="url"
              placeholder="https://..."
              value={values.gift_url}
              onChange={onChange}
            />
            <div>
              <Button type="submit">Enregistrer</Button>
            </div>
          </form>
        )}
      </Card>

      <Card>
        <h2 className="font-serif text-2xl text-palm">Code galerie</h2>
        <p className="mt-2 text-sm text-ink/80">
          Le code d’accès galerie sera géré à la Phase 7 (stocké haché côté serveur, vérifié via Edge Function).
        </p>
      </Card>
    </div>
  )
}
