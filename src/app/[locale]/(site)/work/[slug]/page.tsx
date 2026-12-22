import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ArrowLeft, Check } from 'lucide-react'
import Image from 'next/image'
import CtaButton from '@/components/ui/CtaButton'
import { getCaseStudyPage, getProjectForCaseStudy } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

type Project = { title: string; category: string; desc: string; url: string | null; status: string; color: string }

// Auditoría premium 2026-11-23 (D3, docs/diseno/auditoria-premium-2026-11-23.md fila "h2 de
// sección" + § 5.6): el h2 de cada sección interior se quedaba en 14px/semibold con etiqueta +
// raya mientras Home ya unificó todo a `.font-display-l`. Se retira la raya y el h2 pasa al
// mismo sistema (`.font-display-l`), un escalón por debajo del h1 de la plantilla (que usa
// `text-4xl sm:text-5xl`) para no igualar el título de página con el de sección.
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display-l text-3xl sm:text-4xl" style={{ color: 'var(--color-ink-900)' }}>{children}</h2>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  if (!getCaseStudyPage(slug)) return {}
  const t = await getTranslations({ locale, namespace: `caseStudy.items.${slug}` })
  const title = t('metaTitle')
  const description = t('metaDesc')
  const path = `/work/${slug}`
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: buildOpenGraph(locale, path, title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const page = getCaseStudyPage(slug)
  if (!page) notFound()

  const tWork = await getTranslations({ locale, namespace: 'work' })
  const tCase = await getTranslations({ locale, namespace: 'caseStudy' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const project = (tWork.raw('projects') as Project[])[page.projectIndex]
  const meta = getProjectForCaseStudy(page)
  const accent = meta.color

  const item = (key: string) => tCase(`items.${slug}.${key}`)
  const sections = (['challenge', 'solution', 'results'] as const)
    .map((key) => ({ key, label: tCase(`${key}Label`), body: item(key) }))
    .filter((s) => s.body.trim().length > 0)
  const highlights = (tCase.raw(`items.${slug}.highlights`) as string[]) ?? []
  // R9: solo se muestra testimonio si existe de verdad; sin testimonio la sección no se
  // renderiza (no deja un hueco con comillas vacías, spec § 4/7 estados).
  const testimonial = item('testimonial').trim()
  const testimonialAuthor = item('testimonialAuthor').trim()

  const isLive = meta.status === 'live'
  const statusLabel = isLive ? tWork('live') : tWork('soon')
  const domain = meta.url ? meta.url.replace(/^https?:\/\//, '').replace(/\/$/, '') : null

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    about: project.category,
    description: project.desc,
    url: localizedUrl(locale, `/work/${slug}`),
    creator: { '@type': 'Organization', name: 'MS TECH STACK LLC', url: localizedUrl('en') },
    ...(meta.url ? { sameAs: meta.url } : {}),
  }
  if (testimonial) {
    jsonLd.review = {
      '@type': 'Review',
      reviewBody: testimonial,
      ...(testimonialAuthor ? { author: { '@type': 'Person', name: testimonialAuthor } } : {}),
    }
  }

  const workBase = locale === 'es' ? '/es/work' : '/work'
  const SHOT: Record<string, string> = {
    'yasmin-medrano': '/showcase/thumbs/yasmin-medrano.webp',
    'valhalla-resume': '/showcase/thumbs/valhalla-resume.webp',
  }
  const shot = SHOT[slug]

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[
          { name: tCrumb('home'), path: '' },
          { name: tCrumb('work'), path: '/work' },
          { name: project.title },
        ]}
      />

      {/* Banda de cabecera: altura fija 40vh (no a sangre toda la pantalla, para que
          reto/solución/resultados no queden bajo el pliegue — spec § 7 "/work/[slug]"). */}
      <header className="flex flex-col items-start justify-center px-4 sm:px-6 lg:px-8 h-[40vh] min-h-[280px]" style={{ background: accent }}>
        <div className="mx-auto w-full max-w-4xl space-y-4">
          <span className="text-sm font-semibold" style={{ color: 'var(--color-ink-900)' }}>{project.category}</span>
          <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>{project.title}</h1>
          <p className="max-w-2xl text-lg leading-[1.6]" style={{ color: 'var(--color-ink-900)' }}>{project.desc}</p>
        </div>
      </header>

      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pb-24 pt-10" style={{ background: 'var(--color-porcelain)' }}>
        {/* Hechos como <dl> semántico (spec § 7: alcance, año, estado) */}
        <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-baseline gap-2">
            <dt className="font-semibold" style={{ color: 'var(--color-ink-600)' }}>{tCase('scopeLabel')}</dt>
            <dd style={{ color: 'var(--color-ink-900)' }}>{locale === 'es' ? page.scope.es : page.scope.en}</dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="font-semibold" style={{ color: 'var(--color-ink-600)' }}>{tCase('yearLabel')}</dt>
            <dd style={{ color: 'var(--color-ink-900)' }}>{page.year}</dd>
          </div>
          <div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{ background: isLive ? 'var(--color-success-100)' : 'var(--color-sun-100)', color: isLive ? 'var(--color-success-800)' : 'var(--color-sun-800)' }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: isLive ? 'var(--color-success-800)' : 'var(--color-sun-800)' }} />
              {statusLabel}
            </span>
          </div>
        </dl>

        {/* Visitar sitio — marco de navegador, sombra en vez de glow (v3 § 3 regla 5) */}
        <div className="mt-8">
          {meta.url ? (
            <a
              href={meta.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group block overflow-hidden rounded-lg border transition-transform duration-300 hover:-translate-y-1"
              style={{ borderColor: 'var(--color-line)', boxShadow: '0 20px 40px -16px rgb(27 25 64 / 0.18)' }}
              aria-label={`${tCase('visitSite')} — ${domain}`}
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
                <span className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--color-coral-500)' }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--color-sun-400)' }} />
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--color-lime-400)' }} />
                </span>
                <span className="ml-3 truncate rounded-md px-3 py-1 text-[12px]" style={{ background: 'var(--color-porcelain)', color: 'var(--color-ink-600)' }}>
                  {domain}
                </span>
                <span className="ml-auto text-xs font-semibold transition-colors group-hover:underline" style={{ color: 'var(--color-indigo-700)' }}>
                  {tCase('visitSite')}
                </span>
              </div>
              <div className="relative flex h-48 items-center justify-center overflow-hidden sm:h-60" style={{ background: accent }}>
                {shot ? (
                  // object-contain, no object-cover: un marco de altura fija (192-240px) cortaba
                  // el titular de la captura a mitad de palabra con cover+top (revisor-ui D1,
                  // auditoría premium 2026-11-23). contain + el mismo `accent` de fondo que ya
                  // tenía el contenedor muestra la captura entera, con barras del color de marca
                  // a los lados en vez de perder texto — válido para cualquier captura futura,
                  // no solo esta imagen.
                  <Image src={shot} alt="" aria-hidden fill sizes="(max-width: 1024px) 100vw, 896px" className="object-contain" />
                ) : (
                  <span className="font-display-l text-2xl sm:text-3xl" style={{ color: 'var(--color-ink-900)' }}>{project.title}</span>
                )}
              </div>
            </a>
          ) : (
            <div className="overflow-hidden rounded-lg border" style={{ borderColor: 'var(--color-line)' }}>
              <div className="relative flex h-48 flex-col items-center justify-center gap-3 sm:h-60" style={{ background: accent }}>
                <span className="font-display-l text-2xl sm:text-3xl" style={{ color: 'var(--color-ink-900)' }}>{project.title}</span>
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold"
                  style={{ background: 'var(--color-white)', color: 'var(--color-ink-900)' }}
                >
                  {statusLabel}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Experiencia (highlights, orientado a resultado) */}
        {highlights.length > 0 && (
          <section className="mt-14 lg:mt-28">
            <SectionLabel>{tCase('highlightsLabel')}</SectionLabel>
            <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {highlights.map((h) => (
                <li key={h} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ background: 'rgba(79,70,229,0.1)', border: '1px solid var(--color-indigo-600)' }}>
                    <Check size={12} style={{ color: 'var(--color-indigo-600)' }} aria-hidden="true" />
                  </span>
                  <span className="text-[15px] leading-[1.6]" style={{ color: 'var(--color-ink-900)' }}>{h}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Narrativa: reto / solución / resultados, 65ch */}
        {sections.map((s) => (
          <section key={s.key} className="mt-14 lg:mt-28">
            <SectionLabel>{s.label}</SectionLabel>
            <p className="mt-5 max-w-[65ch] text-[16px] leading-[1.8] whitespace-pre-line" style={{ color: 'var(--color-ink-900)' }}>{s.body}</p>
          </section>
        ))}

        {testimonial && (
          <figure className="mt-14 rounded-lg border p-7" style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}>
            <blockquote className="text-[17px] leading-[1.7]" style={{ color: 'var(--color-ink-900)' }}>&ldquo;{testimonial}&rdquo;</blockquote>
            {testimonialAuthor && <figcaption className="mt-3 text-sm" style={{ color: 'var(--color-ink-600)' }}>— {testimonialAuthor}</figcaption>}
          </figure>
        )}

        {/* CTA + back */}
        <section
          className="mt-16 overflow-hidden rounded-lg border p-8"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
        >
          <h2 className="font-display-l text-3xl sm:text-4xl" style={{ color: 'var(--color-ink-900)' }}>{tCase('ctaTitle')}</h2>
          <CtaButton href={locale === 'es' ? '/es#contact' : '/#contact'} className="mt-5">
            {tCase('ctaButton')}
          </CtaButton>
        </section>

        <Link href={workBase} className="relative before:absolute before:inset-x-0 before:-inset-y-3 before:content-[''] mt-10 inline-flex items-center gap-1.5 text-sm transition-colors hover:underline" style={{ color: 'var(--color-ink-600)' }}>
          <ArrowLeft size={14} />
          {tCase('backToWork')}
        </Link>
      </article>
    </>
  )
}
