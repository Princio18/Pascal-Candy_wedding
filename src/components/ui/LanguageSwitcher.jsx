import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/utils.js'

// Petit sélecteur FR/EN. La langue par défaut est le français.
export default function LanguageSwitcher({ className }) {
  const { i18n, t } = useTranslation()
  const current = i18n.language?.startsWith('en') ? 'en' : 'fr'

  return (
    <div className={cn('inline-flex items-center gap-1 text-xs', className)} aria-label={t('language.label')}>
      {['fr', 'en'].map((lng) => (
        <button
          key={lng}
          type="button"
          onClick={() => i18n.changeLanguage(lng)}
          lang={lng}
          className={cn(
            'rounded-full px-2.5 py-1 tracking-wide transition-colors',
            current === lng
              ? 'bg-ink text-ivory'
              : 'text-stone hover:text-palm',
          )}
          aria-pressed={current === lng}
        >
          {t(`language.${lng}`)}
        </button>
      ))}
    </div>
  )
}
