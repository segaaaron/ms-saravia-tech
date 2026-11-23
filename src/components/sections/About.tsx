'use client'
import { m } from 'framer-motion'
import { useTranslations } from 'next-intl'
import AnimatedCounter from '@/components/ui/AnimatedCounter'
import { fadeInUp, staggerContainer, slideInLeft, slideInRight } from '@/lib/motion'

const TECH_STACK = [
  'React', 'React Native', 'Next.js', 'Node.js', 'TypeScript', 'Swift', 'SwiftUI',
  'RxSwift', 'Kotlin', 'Java', 'Flutter', 'Ionic', 'Python', 'PostgreSQL', 'Docker',
]

// Alterna índigo / tinta, como en la maqueta aprobada (las cifras más "de marca" en índigo).
const STAT_COLOR = ['var(--color-indigo-600)', 'var(--color-ink-900)', 'var(--color-ink-900)', 'var(--color-indigo-600)']

type Stat = { value: number; label: string; suffix: string }

export default function About() {
  const t = useTranslations('about')
  const stats = t.raw('stats') as Stat[]

  return (
    <section id="about" className="relative py-20 lg:py-28" style={{ background: 'var(--color-porcelain)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-14">
          <m.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="lg:col-span-6 space-y-4"
          >
            <m.h2
              variants={slideInLeft}
              className="font-display-l text-4xl sm:text-5xl"
              style={{ color: 'var(--color-ink-900)' }}
            >
              {t('title')}
            </m.h2>
            <m.p variants={slideInLeft} className="text-base sm:text-lg leading-relaxed pt-2" style={{ color: 'var(--color-ink-600)' }}>
              {t('subtitle')}
            </m.p>
            <m.p variants={slideInLeft} className="text-base leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>
              {t('body')}
            </m.p>

            {/* Auditoría premium 2026-11-23 (P0 § 3): eyebrow mono-en-mayúsculas "TECH STACK"
                retirado (v3 § 3.1 lo prohíbe igual que en Footer/Contact). Caption plano, peso
                semibold, sin tracking-widest ni uppercase — mismo tratamiento que el resto de
                labels de sección del sitio. */}
            <m.div variants={fadeInUp} className="space-y-3 pt-4">
              {/* ink-400 es solo para bordes de control (nunca texto, lección del lote 1):
                  medía 4.11:1, falla AA 4.5:1 a 12px. ink-600 cumple. */}
              <p className="text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>
                Tech stack
              </p>
              <div className="flex flex-wrap gap-2">
                {TECH_STACK.map((label) => (
                  <span
                    key={label}
                    className="text-xs font-medium px-3 py-1 rounded-full border cursor-default"
                    style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)', background: 'var(--color-white)' }}
                  >
                    {label}
                  </span>
                ))}
              </div>
            </m.div>
          </m.div>

          {/* Auditoría premium 2026-11-23 (P0 § 3 "cifras grandes con etiqueta pequeña", `fd`
              tell: "a big number with a small label... is the default treatment"): el dígito
              bajó de font-extrabold 800/text-4xl a font-display-m (600, el mismo peso que el
              resto del sistema) en text-2xl, y vive EN LÍNEA junto a su etiqueta en vez de
              apilado arriba — se lee como un dato dicho de corrido ("8+ years of iOS
              engineering"), no como una estadística de pitch deck inflada. */}
          <m.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="lg:col-span-6 grid grid-cols-2 gap-4"
          >
            {stats.map((stat, i) => (
              <m.div
                key={stat.label}
                variants={slideInRight}
                className="p-6 rounded-lg border flex items-baseline gap-3"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
              >
                <div
                  className="font-display-m text-2xl tabular-nums shrink-0"
                  style={{ color: STAT_COLOR[i] }}
                >
                  <AnimatedCounter to={stat.value} suffix={stat.suffix} duration={1600} />
                </div>
                <p className="text-sm leading-snug" style={{ color: 'var(--color-ink-600)' }}>
                  {stat.label}
                </p>
              </m.div>
            ))}
          </m.div>
        </div>

        {/* Founder-led trust card */}
        <m.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="w-full rounded-lg p-8 lg:p-12 border flex flex-col md:flex-row items-center gap-8"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
        >
          {/* Blanco sobre coral-500 mide 2.85:1 — combinación prohibida (direccion-visual.md
              § 4.4). ink-900 sobre coral-500 es el texto oscuro que la tabla permite. */}
          <div
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl flex-shrink-0 flex items-center justify-center font-display-m text-3xl"
            style={{ background: 'var(--color-coral-500)', color: 'var(--color-ink-900)' }}
          >
            MS
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            {/* "FOUNDER-LED" en mayúsculas retirado (v3 § 3.1, mismo defecto que Tech Stack). */}
            <p
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ background: 'var(--color-white)', color: 'var(--color-ink-600)' }}
            >
              {t('highlightLabel')}
            </p>
            <p className="text-base leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>
              {t('highlight')}
            </p>
          </div>
        </m.div>
      </div>
    </section>
  )
}
