'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import { Hourglass } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/motion'
import { umamiAttrs } from '@/lib/analytics'

type Project = {
  title: string
  category: string
  desc: string
  url: string | null
  status: string
}

// Color fijo por caso (direccion-visual.md § 4.2: Yasmin Medrano → sky/web, Valhalla Resume →
// lime/IA, NOVA → coral/móvil). Solo 3 proyectos reales (en.json/work.projects; src/content/
// projects.ts): nada de un 4º caso inventado, por R9 (ninguna cifra ni caso que no exista).
// Blanco sobre coral-500 mide 2.85:1 — combinación prohibida (direccion-visual.md § 4.4).
// ink-900 sobre coral-500 es la que la tabla permite; las otras dos ya usaban ink-900.
const PROJECT_COLORS = [
  { band: 'var(--color-sky-400)', text: 'var(--color-ink-900)' },
  { band: 'var(--color-lime-400)', text: 'var(--color-ink-900)' },
  { band: 'var(--color-coral-500)', text: 'var(--color-ink-900)' },
] as const

export default function Work() {
  const t = useTranslations('work')
  const locale = useLocale()
  const projects = t.raw('projects') as Project[]

  return (
    <section id="work" className="relative py-20 lg:py-28" style={{ background: 'var(--color-porcelain)' }}>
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
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {projects.map((project, i) => {
            const color = PROJECT_COLORS[i]
            return (
              <m.div
                key={project.title}
                variants={fadeInUp}
                className="group rounded-lg overflow-hidden border flex flex-col justify-between transition-shadow hover:shadow-md"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
              >
                <div>
                  <div
                    className="w-full p-6 flex flex-col justify-between h-32"
                    style={{ background: color.band, color: color.text }}
                  >
                    {/* Sector en tipo normal, no mono (v3 § 4.5 / § 3.1: "las tecnologías/sectores
                        van como texto"). */}
                    <span className="text-xs font-semibold bg-black/10 px-2.5 py-1 rounded-full self-start">
                      {project.category}
                    </span>
                    <div className="font-display font-extrabold text-xl tracking-tight leading-none">
                      {project.title}
                    </div>
                  </div>
                  <div className="p-7">
                    <div className="flex items-center justify-between mb-3">
                      {project.status === 'live' ? (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          style={{ background: 'var(--color-success-100)', color: 'var(--color-success-800)' }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-success-800)' }} />
                          {t('live')}
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                          style={{ background: 'var(--color-sun-100)', color: 'var(--color-sun-800)' }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-sun-800)' }} />
                          {t('soon')}
                        </span>
                      )}
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>
                      {project.desc}
                    </p>
                  </div>
                </div>
                <div className="px-7 pb-7">
                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/link inline-flex items-center gap-1.5 text-sm font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
                      style={{ color: 'var(--color-indigo-700)' }}
                      aria-label={`${t('view')}: ${project.title}`}
                      {...umamiAttrs('work-open', { project: project.title })}
                    >
                      {t('view')}
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--color-ink-600)' }}>
                      {t('soon')}
                      <Hourglass size={14} />
                    </span>
                  )}
                </div>
              </m.div>
            )
          })}
        </m.div>

        <m.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-10 text-center"
        >
          <Link
            href={locale === 'es' ? '/es/work' : '/work'}
            className="inline-flex items-center gap-2 text-sm font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
            style={{ color: 'var(--color-indigo-700)' }}
            {...umamiAttrs('work-all')}
          >
            {t('seeAll')}
          </Link>
        </m.div>
      </div>
    </section>
  )
}
