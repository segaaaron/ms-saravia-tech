'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import { Github, Linkedin, Mail, MapPin } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/motion'
import { SOCIALS, type SocialKey } from '@/content/socials'
import { umamiAttrs } from '@/lib/analytics'

const NAV_LINKS = [
  { href: '#services', labelKey: 'services' },
  { href: '#work',     labelKey: 'work' },
  { href: '#about',    labelKey: 'about' },
  { href: '#contact',  labelKey: 'contact' },
]

const SOCIAL_ICONS: Record<SocialKey, typeof Mail> = {
  email: Mail,
  github: Github,
  linkedin: Linkedin,
}

// Hide entries without a real URL (github/linkedin until valid links provided).
const VISIBLE_SOCIALS = SOCIALS.filter(
  (s): s is typeof s & { href: string } => s.href !== null,
)

// Pie índigo sólido a sangre, el tono más oscuro del sitio (direccion-visual.md § 3: "El pie de
// página es un bloque de índigo vivo"). Es un componente compartido (se renderiza en TODAS las
// páginas desde (site)/layout.tsx), así que este cambio de color se ve también en las páginas
// interiores que todavía no pasaron por el rediseño — es una transición de banda acotada, no
// una mezcla de temas a media página.
export default function Footer() {
  const t = useTranslations('footer')
  const tNav = useTranslations('nav')
  const locale = useLocale()
  const prefix = locale === 'es' ? '/es' : ''

  return (
    <footer className="relative pt-16 pb-10" style={{ background: 'var(--color-indigo-600)', color: '#FFFFFF' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="pb-12 border-b border-white/15"
        >
          <m.div variants={fadeInUp} className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="flex items-center gap-2.5">
              <span className="font-display font-extrabold text-xl tracking-tight uppercase">
                {t('company')}
              </span>
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--color-lime-400)' }} />
            </div>
            <p className="text-white/85 text-base max-w-xs leading-relaxed">{t('tagline')}</p>
          </m.div>
        </m.div>

        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="py-12 grid grid-cols-1 sm:grid-cols-3 gap-10 border-b border-white/15"
        >
          <m.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white/70 text-xs font-semibold tracking-widest uppercase">{t('company')}</h3>
            <p className="text-white/85 text-sm leading-relaxed max-w-xs">{t('description')}</p>
            <div className="flex items-center gap-2 text-white/70 text-xs">
              <MapPin size={12} />
              <span>{t('location')}</span>
            </div>
          </m.div>

          <m.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white/70 text-xs font-semibold tracking-widest uppercase">{t('quick_links')}</h3>
            <ul className="space-y-2.5">
              {NAV_LINKS.map(({ href, labelKey }) => (
                <li key={labelKey}>
                  <Link
                    href={`${prefix}/${href}`}
                    className="text-white/85 text-sm hover:text-white transition-colors duration-200 inline-block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-lime-400)] rounded"
                    {...umamiAttrs('nav-click', { item: labelKey, placement: 'footer' })}
                  >
                    {tNav(labelKey as 'services' | 'work' | 'about' | 'contact')}
                  </Link>
                </li>
              ))}
            </ul>
          </m.div>

          <m.div variants={fadeInUp} className="space-y-4">
            <h3 className="text-white/70 text-xs font-semibold tracking-widest uppercase">Get in Touch</h3>

            <a
              href="mailto:techstackmssaravia@gmail.com"
              aria-label="Email techstackmssaravia@gmail.com"
              className="group inline-flex items-center gap-3 text-white/85 text-sm hover:text-white transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-lime-400)] rounded"
              {...umamiAttrs('email-click', { placement: 'footer' })}
            >
              <span className="w-9 h-9 rounded-full border border-white/25 flex items-center justify-center shrink-0 group-hover:border-white/60 transition-colors duration-200">
                <Mail size={15} strokeWidth={1.5} />
              </span>
              <span className="break-all">techstackmssaravia@gmail.com</span>
            </a>

            {(() => {
              const others = VISIBLE_SOCIALS.filter((s) => s.key !== 'email')
              if (others.length === 0) return null
              return (
                <div className="flex items-center gap-3 pt-1">
                  {others.map(({ href, label, key }) => {
                    const Icon = SOCIAL_ICONS[key]
                    return (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="w-11 h-11 rounded-full border border-white/25 flex items-center justify-center text-white/85 hover:text-white hover:border-white/60 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-lime-400)]"
                        {...umamiAttrs('social-click', { network: key })}
                      >
                        <Icon size={15} strokeWidth={1.5} />
                      </a>
                    )
                  })}
                </div>
              )
            })()}
          </m.div>
        </m.div>

        <m.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-30px' }}
          className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <p className="text-white/70 text-xs text-center sm:text-left">
            © {new Date().getFullYear()} {t('company')}. {t('rights')}
          </p>
        </m.div>
      </div>
    </footer>
  )
}
