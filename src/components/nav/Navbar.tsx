'use client'
import { useEffect, useRef, useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import TrackLink from './TrackLink'
import Image from 'next/image'
import { usePathname } from '@/i18n/navigation'
import LocaleToggle from './LocaleToggle'
import brandMark from '@/assets/home/brand-mark.webp'
import { track } from '@/lib/analytics'

const NAV_LINKS = [
  { key: 'services', href: '#services' },
  { key: 'work', href: '#work' },
  { key: 'demos', href: '#demos' },
  { key: 'nearshore', href: '/nearshore' },
  { key: 'blog', href: '/blog' },
] as const

// Header fijo (72 px). Menú móvil = desplegable no modal (sin focus-trap ni scroll-lock):
// `hidden` + aria-expanded, Escape y cierre al pulsar un enlace o al cruzar 1101 px.
export default function Navbar() {
  const t = useTranslations('nav')
  const locale = useLocale()
  const pathname = usePathname()
  const prefix = locale === 'es' ? '/es' : ''
  // Anclas → siempre a la home + hash (`/es/#services`), para que sirvan desde cualquier interior.
  const hrefFor = (href: string) => (href.startsWith('#') ? `${prefix}/${href}` : `${prefix}${href}`)
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); toggleRef.current?.focus() }
    }
    const mq = matchMedia('(min-width:1101px)')
    const onMq = () => { if (mq.matches) setOpen(false) }
    addEventListener('keydown', onKey)
    mq.addEventListener('change', onMq)
    return () => { removeEventListener('keydown', onKey); mq.removeEventListener('change', onMq) }
  }, [open])

  // Tinte oscuro sobre secciones `[data-header-dark]` (la portada las marca; en interiores no hay).
  useEffect(() => {
    const hdr = headerRef.current
    if (!hdr) return
    let raf = 0
    const tint = () => {
      raf = 0
      const y = hdr.offsetHeight / 2
      const dark = [...document.querySelectorAll('[data-header-dark]')].some((d) => {
        const r = d.getBoundingClientRect()
        return r.top <= y && r.bottom > y
      })
      hdr.classList.toggle('is-dark', dark)
    }
    const queue = () => { if (!raf) raf = requestAnimationFrame(tint) }
    tint()
    addEventListener('scroll', queue, { passive: true })
    addEventListener('resize', queue)
    return () => {
      removeEventListener('scroll', queue)
      removeEventListener('resize', queue)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [pathname])

  const close = () => setOpen(false)

  // Menú abierto: la página de debajo no se desplaza (antes seguía haciendo scroll bajo el panel).
  useEffect(() => {
    if (!open) return
    const h = document.documentElement, prev = h.style.overflow
    h.style.overflow = 'hidden'
    return () => { h.style.overflow = prev }
  }, [open])

  return (
    <header ref={headerRef} className={`ti ti-header${open ? ' is-open' : ''}`}>
      <div className="wrap nav">
        <Link className="brand" href={prefix || '/'} aria-label="MS Tech Stack">
          <Image className="brand-mark" src={brandMark} width={29} height={32} unoptimized alt="" aria-hidden="true" />
          MS Tech Stack
        </Link>
        <nav className="desktop-nav" aria-label={t('aria')}>
          {NAV_LINKS.map((l) => (
            <TrackLink key={l.key} href={hrefFor(l.href)} data-section={l.key} event="nav-click" data={{ item: l.key, placement: 'header' }}>
              {t(l.key)}
            </TrackLink>
          ))}
        </nav>
        <div className="nav-actions">
          <TrackLink className="nav-link-ghost" href={hrefFor('#estimate')} data-section="estimate" event="nav-click" data={{ item: 'estimate', placement: 'header' }}>
            {t('estimate')}
          </TrackLink>
          <LocaleToggle />
          <TrackLink className="button nav-button" href={hrefFor('#contact')} data-section="contact" event="cta-click" data={{ placement: 'nav', target: 'contact' }}>
            {t('cta')}
          </TrackLink>
          <button
            ref={toggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => { if (!open) track('menu-open'); setOpen(!open) }}
          >
            {t('menuButton')} <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" aria-label={t('menu')} hidden={!open}>
        {NAV_LINKS.map((l) => (
          <TrackLink key={l.key} href={hrefFor(l.href)} onClick={close} event="nav-click" data={{ item: l.key, placement: 'mobile' }}>
            {t(l.key)}
          </TrackLink>
        ))}
        <TrackLink href={hrefFor('#estimate')} onClick={close} event="nav-click" data={{ item: 'estimate', placement: 'mobile' }}>{t('estimate')}</TrackLink>
        <TrackLink href={hrefFor('#contact')} onClick={close} event="cta-click" data={{ placement: 'mobile', target: 'contact' }}>{t('cta')}</TrackLink>
        <LocaleToggle />
      </nav>
    </header>
  )
}
