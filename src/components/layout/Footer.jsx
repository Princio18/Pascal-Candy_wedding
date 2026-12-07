import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { event } from '../../content/event.js'
import Container from '../ui/Container.jsx'

const year = new Date().getFullYear()

export default function Footer() {
  const { t } = useTranslation()
  return (
    <footer className="border-t border-sand/50 bg-sand-light/40">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <p className="font-serif text-2xl text-palm">{event.couple.monogram}</p>
          <p className="mt-3 text-sm leading-relaxed text-ink/80">
            {event.couple.displayName} — {event.events[1].dateLabel}
            <br />
            {event.venue.name}
          </p>
          <p className="mt-4 font-script text-2xl text-palm">{event.couple.hashtag}</p>
        </div>

        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">{t('footer.navigation')}</p>
          <nav className="mt-4 flex flex-col gap-2 text-sm" aria-label={t('nav.footerNav')}>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/notre-histoire">
              {t('nav.story')}
            </Link>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/programme">
              {t('nav.program')}
            </Link>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/rsvp">
              {t('nav.rsvpLong')}
            </Link>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/invitation">
              Mon invitation
            </Link>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/infos">
              {t('nav.infos')}
            </Link>
            <Link className="text-ink/80 no-underline hover:text-palm" to="/galerie">
              {t('nav.gallery')}
            </Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-medium tracking-[0.2em] text-stone uppercase">{t('footer.contact')}</p>
          <div className="mt-4 space-y-2 text-sm text-ink/80">
            <p>
              <a className="text-ink/80 no-underline hover:text-palm" href={`mailto:${event.contact.email}`}>
                {event.contact.email}
              </a>
            </p>
            <p>
              <a className="text-ink/80 no-underline hover:text-palm" href={`tel:${event.contact.phone.replace(/\s/g, '')}`}>
                {event.contact.phone}
              </a>
            </p>
          </div>
        </div>
      </Container>

      <div className="border-t border-sand/40">
        <Container className="flex flex-col gap-2 py-5 text-xs text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {event.couple.displayName}. {t('footer.rights')}</p>
          <p>{t('footer.privacy')}</p>
        </Container>
      </div>
    </footer>
  )
}
