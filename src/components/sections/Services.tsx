'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import { Cloud, Smartphone, Bot, Lightbulb } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/motion'
import { serviceSlugs } from '@/content/seo'
import { umamiAttrs } from '@/lib/analytics'

const ICONS = [Cloud, Smartphone, Bot, Lightbulb]

// Un color de servicio fijo por fila (direccion-visual.md § 4.2): se repite en la página del
// servicio, el blog y los casos. Reemplaza a AIShowcase (sección propia retirada, brief § 4.5):
// sus 4 etiquetas genéricas de IA no aportaban nada que la fila "AI Agents & Automation" y su
// propia página (/services/ai-agents) no dijeran ya.
const SERVICE_COLORS = [
  { tile: 'var(--color-sky-100)', icon: 'var(--color-sky-800)' },
  { tile: 'var(--color-coral-100)', icon: 'var(--color-coral-700)' },
  { tile: 'var(--color-lime-100)', icon: 'var(--color-lime-800)' },
  { tile: 'var(--color-sun-100)', icon: 'var(--color-sun-800)' },
] as const

type ServiceItem = { title: string; desc: string; stack: string[] }

export default function Services() {
  const t = useTranslations('services')
  const locale = useLocale()
  const items = t.raw('items') as ServiceItem[]
  const prefix = locale === 'es' ? '/es' : ''

  return (
    <section id="services" className="relative py-20 lg:py-28" style={{ background: 'var(--color-white)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="max-w-3xl mb-14 space-y-4"
        >
          <m.h2
            variants={fadeInUp}
            className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl lg:text-5xl"
            style={{ color: 'var(--color-ink-900)' }}
          >
            {t('title')}
          </m.h2>
          <m.p variants={fadeInUp} className="text-lg" style={{ color: 'var(--color-ink-600)' }}>
            {t('subtitle')}
          </m.p>
        </m.div>

        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
        >
          {items.map((item, i) => {
            const Icon = ICONS[i]
            const color = SERVICE_COLORS[i]
            return (
              <m.div
                key={item.title}
                variants={fadeInUp}
                className="grid grid-cols-1 md:grid-cols-[72px_1fr_auto] gap-x-8 gap-y-4 items-start py-8 border-t"
                style={{ borderColor: 'var(--color-line)' }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ background: color.tile, color: color.icon }}
                >
                  <Icon size={28} strokeWidth={1.75} />
                </div>

                <div>
                  <h3 className="font-display font-bold text-2xl mb-2" style={{ color: 'var(--color-ink-900)' }}>
                    {item.title}
                  </h3>
                  <p className="text-base leading-relaxed max-w-xl mb-3" style={{ color: 'var(--color-ink-600)' }}>
                    {item.desc}
                  </p>
                  {serviceSlugs[i] && (
                    <Link
                      href={`${prefix}/services/${serviceSlugs[i]}`}
                      className="group inline-flex items-center gap-1.5 text-sm font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
                      style={{ color: 'var(--color-indigo-700)' }}
                      aria-label={`${t('learnMore')}: ${item.title}`}
                      {...umamiAttrs('service-open', { service: serviceSlugs[i] })}
                    >
                      {t('learnMore')}
                    </Link>
                  )}
                </div>

                <p className="text-sm md:text-right md:max-w-[220px]" style={{ color: 'var(--color-ink-600)' }}>
                  {item.stack.join(' · ')}
                </p>
              </m.div>
            )
          })}
          <div className="border-t" style={{ borderColor: 'var(--color-line)' }} />
        </m.div>
      </div>
    </section>
  )
}
