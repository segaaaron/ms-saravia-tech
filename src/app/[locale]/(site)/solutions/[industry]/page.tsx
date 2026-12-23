import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { getSolutionPage, getServicePage } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl, AREA_SERVED } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; industry: string }>
}): Promise<Metadata> {
  const { locale, industry } = await params
  if (!getSolutionPage(industry)) return {}
  const t = await getTranslations({ locale, namespace: `solutionPages.items.${industry}` })
  const title = t('metaTitle')
  const description = t('metaDesc')
  const path = `/solutions/${industry}`
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: buildOpenGraph(locale, path, title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ locale: string; industry: string }>
}) {
  const { locale, industry } = await params
  const page = getSolutionPage(industry)
  if (!page) notFound()

  const t = await getTranslations({ locale, namespace: 'solutionPages' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const tSvc = await getTranslations({ locale, namespace: 'services' })
  const h1 = t(`items.${industry}.h1`)
  const intro = t(`items.${industry}.intro`)
  const bullets = t.raw(`items.${industry}.bullets`) as string[]
  const faq = ((t.raw(`items.${industry}.faq`) as { q: string; a: string }[]) ?? []).slice(0, 4)
  const service = getServicePage(page.service)
  const serviceTitle = service ? (tSvc.raw('items') as { title: string }[])[service.itemIndex].title : ''
  // CTA con tracking de origen: el form de contacto lee ?source= y lo persiste en el Lead.
  const contactHref = `${locale === 'es' ? '/es' : ''}/?source=solution_${industry}#contact`

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: h1,
    serviceType: t(`items.${industry}.metaTitle`),
    description: t(`items.${industry}.metaDesc`),
    provider: { '@type': 'Organization', name: 'MS TECH STACK LLC', url: localizedUrl('en') },
    areaServed: AREA_SERVED,
    url: localizedUrl(locale, `/solutions/${industry}`),
  }

  // FAQPage JSON-LD — respaldado por la FAQ visible y crawlable de más abajo.
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <JsonLdScript data={jsonLd} />
      {faq.length > 0 && <JsonLdScript data={faqJsonLd} />}
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[
          { name: tCrumb('home'), path: '' },
          ...(service ? [{ name: serviceTitle, path: `/services/${service.slug}` }] : []),
          { name: h1 },
        ]}
      />

      {/* Público PyME desde ads (supuesto móvil): CTA arriba, sin campo de color propio
          (v3 § 4 "/solutions/[industry]": las demos van sobre el color del servicio que las
          construye, no esta landing). */}
      <article className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-24 pt-10" style={{ background: 'var(--color-porcelain)' }}>
        <header className="max-w-3xl space-y-5">
          <h1 className="font-display-l text-4xl sm:text-5xl leading-[1.1]" style={{ color: 'var(--color-ink-900)' }}>
            {h1}
          </h1>
          <p className="text-lg leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{intro}</p>
          <CtaButton href={contactHref}>{t('ctaButton')}</CtaButton>
        </header>

        {/* Features — 5 viñetas en lenguaje llano, 1 columna <640px, 2 columnas ≥640px (spec § 7) */}
        <section className="mt-14">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('featuresLabel')}</h2>
          <ul className="mt-5 grid gap-3 grid-cols-1 min-[640px]:grid-cols-2">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-3 text-[15px] leading-[1.55]" style={{ color: 'var(--color-ink-900)' }}>
                <Check size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--color-indigo-600)' }} />
                {b}
              </li>
            ))}
          </ul>
        </section>

        {/* Live demos (prueba viva). Estado "demo caída" → la galería, nunca un iframe roto. */}
        {page.demos.length > 0 && (
          <section className="mt-14">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('seeDemoLabel')}</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              {page.demos.map((d) => (
                <Link
                  key={d}
                  href={`${locale === 'es' ? '/es' : ''}/demos/${d}`}
                  className="group relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)' }}
                >
                  {d}
                  <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQ — 4 visibles, crawlable (respalda el FAQPage JSON-LD) */}
        {faq.length > 0 && (
          <section className="mt-14">
            <h2 className="text-sm font-semibold" style={{ color: 'var(--color-ink-600)' }}>{t('faqLabel')}</h2>
            <div className="mt-6" style={{ borderTop: '1px solid var(--color-line)' }}>
              {faq.map((f) => (
                <details key={f.q} className="group px-1 py-5" style={{ borderBottom: '1px solid var(--color-line)' }}>
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                    <h3 className="font-display-m text-base transition-colors" style={{ color: 'var(--color-ink-900)' }}>{f.q}</h3>
                    <ChevronDown size={18} className="shrink-0 transition-transform duration-300 group-open:rotate-180" style={{ color: 'var(--color-indigo-600)' }} aria-hidden="true" />
                  </summary>
                  <p className="mt-3 max-w-3xl text-sm leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Related service + CTA */}
        <section
          className="mt-16 overflow-hidden rounded-lg border p-8 sm:p-10"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
        >
          <h2 className="font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('ctaTitle')}</h2>
          <p className="mt-2" style={{ color: 'var(--color-ink-600)' }}>{t('ctaSubtitle')}</p>
          {service && (
            <p className="mt-3 text-sm" style={{ color: 'var(--color-ink-600)' }}>
              {t('relatedServiceLabel')}:{' '}
              <Link
                href={`${locale === 'es' ? '/es' : ''}/services/${service.slug}`}
                className="font-semibold underline underline-offset-4 transition-colors"
                style={{ color: 'var(--color-indigo-700)' }}
              >
                {serviceTitle}
              </Link>
            </p>
          )}
          <CtaButton href={contactHref} className="mt-6">{t('ctaButton')}</CtaButton>
        </section>
      </article>
    </>
  )
}
