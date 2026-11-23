'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import Link from 'next/link'
import { Hourglass, Check } from 'lucide-react'
import Image from 'next/image'
import { floatUp3D, staggerContainer } from '@/lib/motion'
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
//
// Lote 2026-11-23 (feedback directo del dueño sobre captura real: "no se ve elegante", "dame
// más imágenes, animación, 3D si gusta"): sin permiso para capturar yasminmedrano.com ni
// valhallaresume.com (pendiente, direccion-visual-v3 § 7 — R9 prohíbe fabricar una captura que
// no existe), así que la franja plana se sustituye por un MARCO del entregable real: "browser
// frame" con la URL real del proyecto (dato real, ya público en el propio sitio) para web, marco
// de teléfono para la app móvil. Es más imagen que antes (profundidad, cristalería del propio
// producto) sin inventar contenido de pantalla que no hemos visto. Pregunta abierta para el
// dueño: si autoriza capturar esos 2 sitios públicos, el marco ya está pensado para recibir un
// <Image> real dentro sin tocar el resto del componente — ver `ShotSkeleton`.
const PROJECT_COLORS = [
  { band: 'var(--color-sky-400)', text: 'var(--color-ink-900)', tint: 'var(--color-sky-100)' },
  { band: 'var(--color-lime-400)', text: 'var(--color-ink-900)', tint: 'var(--color-lime-100)' },
  { band: 'var(--color-coral-500)', text: 'var(--color-ink-900)', tint: 'var(--color-coral-100)' },
] as const

// Captura real por índice (mismo orden que PROJECT_COLORS/en.json work.projects). `undefined`
// para NOVA: sin producto lanzado, se queda con PhoneSkeleton (R9).
const PROJECT_IMAGES: (string | undefined)[] = [
  '/showcase/thumbs/yasmin-medrano.webp',
  '/showcase/thumbs/valhalla-resume.webp',
  undefined,
]

function hostname(url: string | null) {
  if (!url) return null
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return null
  }
}

// Marco del entregable real con CAPTURA REAL dentro cuando existe (`image`), esqueleto
// abstracto de respaldo cuando no (bloques planos que leen como "una interfaz", nunca como
// copy o datos fabricados). Mismo mecanismo 3D que AgentRuntimeStack.tsx (perspective +
// transform, sin three.js, R10) — segundo y último uso del efecto en el sitio, decisión del
// dueño 2026-11-23, documentada también en globals.css junto a `.work-frame-3d`.
//
// Auditoría premium 2026-11-23 (P2 § 9, docs/diseno/auditoria-premium-2026-11-23.md): el dueño
// autorizó capturar yasminmedrano.com y valhallaresume.com el mismo día (ya públicos). Capturas
// reales con Playwright (Chrome headless, 1600×1000, networkidle) en public/showcase/thumbs/
// yasmin-medrano.webp y valhalla-resume.webp — no son renders ni mockups, es el sitio en
// producción. NOVA sigue sin imagen (no tiene producto lanzado, R9 prohíbe fabricar una).
function ShotSkeleton({ text, image }: { text: string; image?: string }) {
  return (
    <div className="work-frame absolute inset-0">
      <div className="work-frame-3d absolute inset-x-6 top-6 bottom-0 rounded-t-xl border overflow-hidden shadow-[0_24px_48px_-20px_rgb(27_25_64_/_0.35)]" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
        <div className="flex items-center gap-1.5 px-3 py-2.5 border-b relative z-10" style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}>
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-ink-400)' }} />
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-ink-400)' }} />
          <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-ink-400)' }} />
          <span className="ml-2 text-[11px] font-mono truncate" style={{ color: 'var(--color-ink-600)' }}>{text}</span>
        </div>
        {image ? (
          <div className="relative w-full" style={{ height: 'calc(100% - 37px)' }}>
            <Image src={image} alt="" aria-hidden fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover object-top" />
          </div>
        ) : (
          <div className="p-3 space-y-2">
            <div className="h-5 w-2/3 rounded" style={{ background: 'var(--color-porcelain)' }} />
            <div className="h-2.5 w-full rounded" style={{ background: 'var(--color-porcelain)' }} />
            <div className="h-2.5 w-5/6 rounded" style={{ background: 'var(--color-porcelain)' }} />
            <div className="flex gap-2 pt-1">
              <div className="h-10 flex-1 rounded-lg" style={{ background: 'var(--color-porcelain)' }} />
              <div className="h-10 flex-1 rounded-lg" style={{ background: 'var(--color-porcelain)' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function PhoneSkeleton() {
  return (
    <div className="work-frame absolute inset-0 flex items-end justify-center">
      <div className="work-frame-3d w-[150px] rounded-t-2xl border-4 border-b-0 overflow-hidden shadow-[0_24px_48px_-20px_rgb(27_25_64_/_0.35)]" style={{ background: 'var(--color-white)', borderColor: 'var(--color-ink-900)', height: '170px' }}>
        <div className="h-4 flex items-center justify-center" style={{ background: 'var(--color-ink-900)' }}>
          <span className="w-10 h-1.5 rounded-full" style={{ background: 'var(--color-ink-600)' }} />
        </div>
        <div className="p-3 flex flex-col items-center gap-2">
          {/* Anillos de progreso abstractos (macros/nutrición): círculos SVG planos, sin
              degradado (v3 § 3: "cero degradados"). */}
          <svg width="72" height="72" viewBox="0 0 72 72" fill="none" aria-hidden="true">
            <circle cx="36" cy="36" r="30" stroke="var(--color-porcelain)" strokeWidth="6" />
            <circle cx="36" cy="36" r="30" stroke="var(--color-coral-500)" strokeWidth="6" strokeDasharray="141 188" strokeLinecap="round" transform="rotate(-90 36 36)" />
            <circle cx="36" cy="36" r="21" stroke="var(--color-porcelain)" strokeWidth="6" />
            <circle cx="36" cy="36" r="21" stroke="var(--color-ink-900)" strokeWidth="6" strokeDasharray="88 132" strokeLinecap="round" transform="rotate(-90 36 36)" />
          </svg>
          <div className="h-2 w-16 rounded" style={{ background: 'var(--color-porcelain)' }} />
        </div>
      </div>
    </div>
  )
}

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
            variants={floatUp3D}
            className="font-display-l text-4xl sm:text-5xl"
            style={{ color: 'var(--color-ink-900)' }}
          >
            {t('title')}
          </m.h2>
          <m.p variants={floatUp3D} className="text-lg" style={{ color: 'var(--color-ink-600)' }}>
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
            const host = hostname(project.url)
            return (
              <m.div
                key={project.title}
                variants={floatUp3D}
                className="group rounded-lg overflow-hidden border flex flex-col justify-between transition-shadow hover:shadow-xl"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
              >
                <div>
                  {/* Marco del entregable real (§ comentario arriba): más alto que la franja
                      plana anterior para que la pieza respire como imagen, no como etiqueta. */}
                  <div className="relative w-full h-56 overflow-hidden" style={{ background: color.band }}>
                    {project.category.toLowerCase().includes('app') ? (
                      <PhoneSkeleton />
                    ) : (
                      <ShotSkeleton text={host ?? project.title.toLowerCase().replace(/\s+/g, '')} image={PROJECT_IMAGES[i]} />
                    )}
                    <span
                      className="absolute left-4 top-4 z-10 text-xs font-semibold px-2.5 py-1 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.85)', color: color.text }}
                    >
                      {project.category}
                    </span>
                  </div>
                  <div className="p-7">
                    <div className="flex items-center justify-between mb-3">
                      <div className="font-display font-extrabold text-xl tracking-tight leading-none" style={{ color: 'var(--color-ink-900)' }}>
                        {project.title}
                      </div>
                      {project.status === 'live' ? (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
                          style={{ background: 'var(--color-success-100)', color: 'var(--color-success-800)' }}
                        >
                          <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-success-800)' }} />
                          {t('live')}
                        </span>
                      ) : (
                        <span
                          className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold shrink-0"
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
                      className="group/link inline-flex items-center gap-1.5 min-h-6 text-sm font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
                      style={{ color: 'var(--color-indigo-700)' }}
                      aria-label={`${t('view')}: ${project.title}`}
                      {...umamiAttrs('work-open', { project: project.title })}
                    >
                      <Check size={14} />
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
          variants={floatUp3D}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-10 text-center"
        >
          <Link
            href={locale === 'es' ? '/es/work' : '/work'}
            className="inline-flex items-center gap-2 min-h-6 text-sm font-semibold hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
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
