import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { Hourglass } from 'lucide-react'
import { caseStudyPages } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

type Project = { title: string; category: string; desc: string; status: string }

// Auditoría premium 2026-11-23 (docs/diseno/auditoria-premium-2026-11-23.md P0 § 1): el color de
// cada banda venía de `p.color`, un campo que NUNCA existió en en.json/es.json `work.projects`
// (solo en src/content/projects.ts, que esta página no importa) — `background: undefined` daba
// ~300px vacíos por caso. Fix: mismo mapa fijo por índice que usa Work.tsx (comentario de ese
// archivo: Yasmin Medrano → sky/web, Valhalla Resume → lime/IA, NOVA → coral/móvil), nunca desde
// i18n (un color es decisión de diseño, no de copy).
const CASE_COLORS = ['var(--color-sky-400)', 'var(--color-lime-400)', 'var(--color-coral-500)'] as const

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'workPage' })
  const title = t('metaTitle')
  const description = t('metaDesc')
  return {
    title,
    description,
    alternates: buildAlternates(locale, '/work'),
    openGraph: buildOpenGraph(locale, '/work', title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function WorkHubPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const tWork = await getTranslations({ locale, namespace: 'work' })
  const tPage = await getTranslations({ locale, namespace: 'workPage' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const projects = tWork.raw('projects') as Project[]
  const workBase = locale === 'es' ? '/es/work' : '/work'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: tPage('metaTitle'),
    description: tPage('metaDesc'),
    url: localizedUrl(locale, '/work'),
    hasPart: caseStudyPages.map((c) => ({
      '@type': 'CreativeWork',
      name: projects[c.projectIndex].title,
      url: localizedUrl(locale, `/work/${c.slug}`),
    })),
  }

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[{ name: tCrumb('home'), path: '' }, { name: tCrumb('work') }]}
      />

      <div style={{ background: 'var(--color-porcelain)' }}>
        <header className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-10 pt-10 max-w-2xl space-y-4">
          <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
            {tWork('title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--color-ink-600)' }}>{tPage('intro')}</p>
        </header>

        {/* 3 bandas a sangre, color del caso (v3 § 4 "/work"): el color cubre TODO el ancho del
            viewport (antes vivía dentro de `max-w-6xl`, así que no era "a sangre" — era un
            rectángulo flotando en medio de la página). El contenido de texto se alinea al MISMO
            borde izquierdo que la cabecera (`max-w-6xl` + el mismo `px-4 sm:px-6 lg:px-8`), vía un
            envoltorio interno — así hay un único "wrap" en toda la plantilla, no 3 (auditoría
            § 3 "composición": "/work tiene 3 bordes izquierdos distintos"). ink-900 sobre los 3
            colores de caso: todos ≥5.86:1 (sky 8.28, lime 12.81, coral 5.86 — v2 § 4.4; nunca
            texto blanco sobre coral, mide 2.85:1). */}
        <div className="flex flex-col">
          {caseStudyPages.map((c) => {
            const p = projects[c.projectIndex]
            return (
              <Link
                key={c.slug}
                href={`${workBase}/${c.slug}`}
                className="group relative block transition-[filter] duration-[var(--dur-base)] ease-[var(--ease-out)] hover:brightness-[0.97] active:brightness-[0.94]"
                style={{ background: CASE_COLORS[c.projectIndex] }}
              >
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24 flex flex-col justify-center gap-3 min-h-[auto] lg:min-h-[55vh]">
                  <span className="text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>
                    {p.category}
                  </span>
                  <h2 className="font-display-xl text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>{p.title}</h2>
                  <p className="max-w-xl text-base leading-[1.6]" style={{ color: 'var(--color-ink-900)' }}>{p.desc}</p>
                  {p.status === 'live' ? (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:underline" style={{ color: 'var(--color-ink-900)' }}>
                      {tWork('view')}
                    </span>
                  ) : (
                    <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>
                      {tWork('soon')}
                      <Hourglass size={14} />
                    </span>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
        <div className="pb-16 lg:pb-20" aria-hidden />
      </div>
    </>
  )
}
