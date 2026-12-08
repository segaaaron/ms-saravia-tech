import { getTranslations, getLocale } from 'next-intl/server'
import Link from 'next/link'
import Image from 'next/image'
import TrackLink from '@/components/nav/TrackLink'
import brandMark from '@/assets/home/brand-mark.webp'
import { SOCIALS } from '@/content/socials'
import { umamiAttrs } from '@/lib/analytics'

const QUICK = [
  { href: '#services', key: 'services' },
  { href: '#work', key: 'work' },
  { href: '#about', key: 'about' },
  { href: '#contact', key: 'contact' },
] as const
const EXPLORE = [
  { href: '/demos', key: 'demos' },
  { href: '/nearshore', key: 'nearshore' },
  { href: '/blog', key: 'blog' },
  { href: '/estimate', key: 'estimate' },
] as const

const icon = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false } as const

// Pie server. El correo se ofrece como enlace SIN mostrar la dirección (decisión del dueño).
// Redes sin URL real (SOCIALS.href === null) no se pintan.
export default async function Footer() {
  const [t, tNav, locale] = await Promise.all([getTranslations('footer'), getTranslations('nav'), getLocale()])
  const prefix = locale === 'es' ? '/es' : ''
  const email = SOCIALS.find((s) => s.key === 'email')?.href
  const others = SOCIALS.filter((s) => s.key !== 'email' && s.href)

  return (
    <footer className="ti footer-wrap">
      <div className="wrap footer ft">
        <div className="ft-top">
          <Link className="brand" href={prefix || '/'} aria-label="MS Tech Stack">
            <Image className="brand-mark" src={brandMark} width={22} height={24} unoptimized alt="" aria-hidden="true" />
            MS Tech Stack
          </Link>
          <p className="ft-tag">{t('tagline')}</p>
        </div>
        <div className="ft-cols">
          <div>
            <p className="ft-h">{t('company')}</p>
            <p>{t('description')}</p>
            <p className="ft-loc">
              <svg {...icon} width={14} height={14}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
              {t('location')}
            </p>
          </div>
          <nav aria-label={t('quick_links')}>
            <p className="ft-h">{t('quick_links')}</p>
            <ul>
              {QUICK.map(({ href, key }) => (
                <li key={key}>
                  <TrackLink href={`${prefix}/${href}`} event="nav-click" data={{ item: key, placement: 'footer' }}>{t(`links.${key}`)}</TrackLink>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={t('explore')}>
            <p className="ft-h">{t('explore')}</p>
            <ul>
              {EXPLORE.map(({ href, key }) => (
                <li key={key}>
                  <TrackLink href={`${prefix}${href}`} event="nav-click" data={{ item: key, placement: 'footer' }}>{tNav(key)}</TrackLink>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="ft-h">{t('get_in_touch')}</p>
            {email && (
              <a className="ft-mail" href={email} {...umamiAttrs('email-click', { placement: 'footer' })}>
                <svg {...icon} width={16} height={16}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
                {t('email_link')}
              </a>
            )}
            {others.map((s) => (
              <a key={s.key} className="ft-mail" href={s.href!} target="_blank" rel="noopener noreferrer" {...umamiAttrs('social-click', { network: s.key })}>
                {s.label}<span className="sr-only"> ↗</span>
              </a>
            ))}
          </div>
        </div>
        <p className="ft-legal">© {new Date().getFullYear()} {t('company')}. {t('rights')}</p>
      </div>
    </footer>
  )
}
