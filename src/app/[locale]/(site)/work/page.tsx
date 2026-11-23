import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ArrowUpRight, Hourglass } from 'lucide-react'
import { caseStudyPages } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

type Project = { title: string; category: string; desc: string; status: string; color: string }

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

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pb-24 pt-10" style={{ background: 'var(--color-porcelain)' }}>
        <header className="max-w-2xl space-y-4">
          <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
            {tWork('title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--color-ink-600)' }}>{tPage('intro')}</p>
        </header>

        {/* 3 bandas a sangre, color del caso (v3 § 4 "/work"): min-height 60vh en escritorio
            apiladas verticales, auto en móvil. ink-900 sobre los 3 colores de caso: todos
            ≥5.86:1 (sky 8.28, lime 12.81, coral 5.86 — v2 § 4.4; nunca texto blanco sobre
            coral, mide 2.85:1). */}
        <div className="mt-14 flex flex-col">
          {caseStudyPages.map((c) => {
            const p = projects[c.projectIndex]
            return (
              <Link
                key={c.slug}
                href={`${workBase}/${c.slug}`}
                className="group relative flex flex-col justify-center gap-3 px-4 sm:px-6 lg:px-8 py-16 min-h-[auto] lg:min-h-[60vh] transition-[filter] hover:brightness-[0.97]"
                style={{ background: p.color, padding: 'clamp(48px, 10vw, 96px)' }}
              >
                <span className="text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>
                  {p.category}
                </span>
                <h2 className="font-display-xl text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>{p.title}</h2>
                <p className="max-w-xl text-base leading-[1.6]" style={{ color: 'var(--color-ink-900)' }}>{p.desc}</p>
                {p.status === 'live' ? (
                  <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>
                    {tWork('view')}
                    <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>
                    {tWork('soon')}
                    <Hourglass size={14} />
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </div>
    </>
  )
}
