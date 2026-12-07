import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { getSession, onAuthChange, signOut, isSupabaseConfigured } from '../../lib/admin.js'
import { Container } from '../../components/ui/index.js'

const links = [
  { to: '/admin', label: 'Invités', end: true },
  { to: '/admin/rsvps', label: 'Réponses RSVP' },
  { to: '/admin/galerie', label: 'Galerie' },
  { to: '/admin/parametres', label: 'Paramètres' },
]

export default function AdminLayout() {
  // undefined = chargement en cours, null = non connecté
  const [session, setSession] = useState(isSupabaseConfigured ? undefined : null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let mounted = true
    getSession().then((s) => {
      if (mounted) setSession(s)
    })
    const unsub = onAuthChange((s) => {
      if (mounted) setSession(s)
    })
    return () => {
      mounted = false
      unsub()
    }
  }, [])

  useEffect(() => {
    if (session === null) {
      navigate('/admin/login', { replace: true, state: { from: location } })
    }
  }, [session, navigate, location])

  async function handleLogout() {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  if (session === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-stone">
        Chargement…
      </div>
    )
  }
  if (!session) return null

  return (
    <div className="bg-ivory py-10 sm:py-14">
      <Container>
        <div className="mb-8 flex flex-col gap-4 border-b border-sand/50 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">Espace mariés</p>
            <h1 className="mt-2 font-serif text-3xl text-palm">Administration</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-stone">{session.user?.email}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-sand px-4 py-2 text-xs font-medium text-ink hover:bg-sand-light/60"
            >
              Se déconnecter
            </button>
          </div>
        </div>

        <nav className="mb-8 flex flex-wrap gap-2" aria-label="Administration">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm no-underline transition-colors ${
                  isActive ? 'bg-ink text-ivory' : 'border border-sand text-ink hover:bg-sand-light/60'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <Outlet />
      </Container>
    </div>
  )
}
