import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { event } from '../../content/event.js'
import { cn } from '../../lib/utils.js'
import Button from '../ui/Button.jsx'
import Container from '../ui/Container.jsx'

const navLinks = [
  { to: '/', label: 'Les mariés' },
  { to: '/notre-histoire', label: 'Notre histoire' },
  { to: '/programme', label: 'Programme' },
  { to: '/programme#lieu', label: 'Le lieu' },
  { to: '/infos', label: 'Infos' },
  { to: '/galerie', label: 'Galerie' },
]

// "Les mariés" ramène à l'accueil (hero du couple). "Le lieu" pointe vers l'ancre
// de la page Programme. Le bouton "Confirmer" mène au RSVP.
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const locationKey = `${location.pathname}${location.hash}`

  // Ferme le menu mobile à chaque navigation (changement de chemin/hash).
  const [prevKey, setPrevKey] = useState(locationKey)
  if (prevKey !== locationKey) {
    setPrevKey(locationKey)
    if (open) setOpen(false)
  }

  // Bloque le scroll du body quand le menu mobile est ouvert.
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-sand/50 bg-ivory/95 backdrop-blur">
      <Container className="flex h-18 items-center justify-between gap-4 py-4">
        <Link to="/" className="font-serif text-2xl tracking-wide text-palm no-underline">
          {event.couple.monogram}
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigation principale">
          {navLinks.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  'text-sm text-ink/80 no-underline transition-colors hover:text-palm',
                  isActive && !link.to.includes('#') && 'text-palm',
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
          <Button to="/rsvp" variant="primary" className="px-6 py-2.5">
            Confirmer
          </Button>
        </nav>

        {/* Bouton burger mobile */}
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand text-ink lg:hidden"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          aria-expanded={open}
          aria-controls="menu-mobile"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Menu</span>
          <span className="relative block h-4 w-5">
            <span
              className={cn(
                'absolute left-0 top-0 block h-px w-5 bg-current transition-transform',
                open && 'top-[7px] rotate-45',
              )}
            />
            <span
              className={cn(
                'absolute left-0 top-[7px] block h-px w-5 bg-current transition-opacity',
                open && 'opacity-0',
              )}
            />
            <span
              className={cn(
                'absolute left-0 top-[14px] block h-px w-5 bg-current transition-transform',
                open && 'top-[7px] -rotate-45',
              )}
            />
          </span>
        </button>
      </Container>

      {/* Menu mobile plein écran */}
      {open ? (
        <div
          id="menu-mobile"
          className="fixed inset-x-0 top-[73px] bottom-0 z-40 flex flex-col bg-ivory px-6 py-10 lg:hidden"
        >
          <nav className="flex flex-col gap-2" aria-label="Navigation mobile">
            {navLinks.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                className="rounded-xl px-4 py-3 font-serif text-2xl text-palm no-underline hover:bg-sand-light/60"
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-8">
            <Button to="/rsvp" variant="primary" className="w-full">
              Confirmer ma présence
            </Button>
          </div>
        </div>
      ) : null}
    </header>
  )
}
