import { useEffect, useMemo, useState } from 'react'
import { listRsvps } from '../../lib/admin.js'
import { exportCsv, exportExcel } from '../../lib/export.js'
import { Button, Card, Toast } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const LABELS = { yes: 'Oui', no: 'Non', maybe: 'Peut-être' }
const EVENT_LABELS = { dot: 'Dot', ceremony: 'Mariage', brunch: 'Brunch' }

function formatEvents(events = []) {
  if (!Array.isArray(events) || events.length === 0) return '—'
  return events.map((e) => EVENT_LABELS[e] || e).join(', ')
}

function formatGuests(guests = []) {
  if (!Array.isArray(guests) || guests.length === 0) return '—'
  return guests.map((g) => g.name).filter(Boolean).join(', ')
}

export default function AdminRsvps() {
  usePageTitle('Admin — RSVP')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [attendance, setAttendance] = useState('all')
  const [eventFilter, setEventFilter] = useState('all')

  useEffect(() => {
    listRsvps()
      .then(setRows)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (attendance !== 'all' && r.attendance !== attendance) return false
      if (eventFilter !== 'all' && !(r.events || []).includes(eventFilter)) return false
      return true
    })
  }, [rows, attendance, eventFilter])

  const totals = useMemo(() => {
    const yes = rows.filter((r) => r.attendance === 'yes')
    const no = rows.filter((r) => r.attendance === 'no')
    const maybe = rows.filter((r) => r.attendance === 'maybe')
    const people = yes.reduce((sum, r) => sum + 1 + (Array.isArray(r.guests) ? r.guests.length : 0), 0)
    const menus = yes.filter((r) => (r.menu_notes || '').trim()).length
    const allergies = yes.filter((r) => (r.allergies || '').trim()).length
    return { yes: yes.length, no: no.length, maybe: maybe.length, people, menus, allergies }
  }, [rows])

  function toExportRows(list) {
    return list.map((r) => ({
      Nom: r.full_name,
      Contact: r.contact,
      Présence: LABELS[r.attendance] || r.attendance,
      Événements: formatEvents(r.events),
      Accompagnants: formatGuests(r.guests),
      Menu: r.menu_notes || '',
      Allergies: r.allergies || '',
      Message: r.message || '',
      Date: r.created_at ? new Date(r.created_at).toLocaleString('fr-FR') : '',
    }))
  }

  return (
    <div className="space-y-8">
      {error ? <Toast tone="error" message={error} /> : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Stat label="Présents" value={totals.yes} />
        <Stat label="Absents" value={totals.no} />
        <Stat label="Peut-être" value={totals.maybe} />
        <Stat label="Personnes attendues" value={totals.people} />
        <Stat label="Menus renseignés" value={totals.menus} />
        <Stat label="Allergies signalées" value={totals.allergies} />
      </div>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl text-palm">Réponses RSVP</h2>
            <p className="mt-1 text-sm text-stone">{filtered.length} réponse(s) affichée(s)</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="button" variant="secondary" onClick={() => exportCsv(toExportRows(filtered), 'rsvps.csv')}>
              Export CSV
            </Button>
            <Button type="button" variant="secondary" onClick={() => exportExcel(toExportRows(filtered), 'rsvps.xlsx')}>
              Export Excel
            </Button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Présence</span>
            <select
              value={attendance}
              onChange={(e) => setAttendance(e.target.value)}
              className="rounded-xl border border-sand bg-white/70 px-3 py-2 text-sm"
            >
              <option value="all">Toutes</option>
              <option value="yes">Oui</option>
              <option value="no">Non</option>
              <option value="maybe">Peut-être</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-ink">Événement</span>
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="rounded-xl border border-sand bg-white/70 px-3 py-2 text-sm"
            >
              <option value="all">Tous</option>
              <option value="dot">Dot</option>
              <option value="ceremony">Mariage</option>
              <option value="brunch">Brunch</option>
            </select>
          </label>
        </div>

        {loading ? <p className="mt-6 text-sm text-stone">Chargement…</p> : null}

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-sand/60 text-stone">
                <th className="py-2 pr-3 font-medium">Nom</th>
                <th className="py-2 pr-3 font-medium">Contact</th>
                <th className="py-2 pr-3 font-medium">Présence</th>
                <th className="py-2 pr-3 font-medium">Événements</th>
                <th className="py-2 pr-3 font-medium">Accompagnants</th>
                <th className="py-2 pr-3 font-medium">Menu / Allergies</th>
                <th className="py-2 pr-3 font-medium">Message</th>
                <th className="py-2 font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-b border-sand/30 align-top">
                  <td className="py-2 pr-3 font-medium text-ink">{r.full_name}</td>
                  <td className="py-2 pr-3 text-stone">{r.contact}</td>
                  <td className="py-2 pr-3">{LABELS[r.attendance] || r.attendance}</td>
                  <td className="py-2 pr-3">{formatEvents(r.events)}</td>
                  <td className="py-2 pr-3">{formatGuests(r.guests)}</td>
                  <td className="py-2 pr-3 text-xs text-stone">
                    {r.menu_notes || '—'}
                    {r.allergies ? <div className="mt-1 text-red-700">Allergies : {r.allergies}</div> : null}
                  </td>
                  <td className="max-w-[220px] py-2 pr-3 text-xs text-stone">{r.message || '—'}</td>
                  <td className="whitespace-nowrap py-2 text-xs text-stone">
                    {r.created_at ? new Date(r.created_at).toLocaleDateString('fr-FR') : ''}
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 ? (
                <tr><td className="py-6 text-stone" colSpan={8}>Aucune réponse.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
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
