import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getTranslations } from 'next-intl/server'
import { Check, Plus } from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { buildAlternates, buildOpenGraph, localizedUrl, AREA_SERVED } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

type WhyCard = { title: string; desc: string }
type CompareRow = { label: string; nearshore: string; offshore: string; inhouse: string }
type CompareColumns = { model: string; nearshore: string; offshore: string; inhouse: string }
type FaqEntry = { q: string; a: string }

// Eyebrow de sección: v3 § 3 retira el label mono/mayúsculas. Queda un caption plano + la
// regla hairline que la separaba del h2, sin cambio de idiom editorial.
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <h2 className="shrink-0 text-sm font-semibold" style={{ color: 'var(--color-ink-600)' }}>{children}</h2>
      <span aria-hidden className="h-px flex-1" style={{ background: 'var(--color-line)' }} />
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nearshore' })
  const title = t('metaTitle')
  const description = t('metaDesc')
  const path = '/nearshore'
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: buildOpenGraph(locale, path, title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function NearshorePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nearshore' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })

  const whatBody = t.raw('whatBody') as string[]
  const cols = t.raw('compare.columns') as CompareColumns
  const rows = t.raw('compare.rows') as CompareRow[]
  const why = t.raw('why') as WhyCard[]
  const trust = t.raw('trust') as WhyCard[]
  const faq = t.raw('faq') as FaqEntry[]

  const estimateHref = locale === 'es' ? '/es/estimate' : '/estimate'
  const contactHref = locale === 'es' ? '/es/#contact' : '/#contact'

  // JSON-LD Service — mismo patrón que /services y /solutions. areaServed centralizado.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: t('jsonLdName'),
    description: t('metaDesc'),
    serviceType: t('jsonLdName'),
    provider: { '@type': 'Organization', name: 'MS TECH STACK LLC', url: localizedUrl('en') },
    areaServed: AREA_SERVED,
    url: localizedUrl(locale, '/nearshore'),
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
      <JsonLdScript data={faqJsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[
          { name: tCrumb('home'), path: '' },
          { name: tCrumb('nearshore') },
        ]}
      />

      <article className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-24 pt-10" style={{ background: 'var(--color-porcelain)' }}>
        {/* Hero — LCP es texto, sin media pesada. Sin eyebrow (v3 § 3). */}
        <header className="max-w-3xl space-y-6">
          <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
            {t('hero.h1')}
          </h1>
          <p className="text-lg leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{t('hero.sub')}</p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <CtaButton href={estimateHref}>{t('hero.ctaPrimary')}</CtaButton>
            <a
              href={contactHref}
              className="inline-flex items-center justify-center rounded-full px-7 py-3.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ border: '2px solid var(--color-indigo-700)', color: 'var(--color-indigo-700)' }}
            >
              {t('hero.ctaSecondary')}
            </a>
          </div>
        </header>

        {/* What is nearshore — bloque educativo (keyword MOFU) */}
        <section className="mt-16">
          <SectionLabel>{t('whatLabel')}</SectionLabel>
          <h2 className="mt-6 font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('whatTitle')}</h2>
          <div className="mt-5 max-w-3xl space-y-4">
            {whatBody.map((p) => (
              <p key={p} className="text-base leading-[1.75]" style={{ color: 'var(--color-ink-600)' }}>{p}</p>
            ))}
          </div>
        </section>

        {/* Nearshore vs Offshore vs In-house — bloque BOFU de alta intención.
            ≥768px: <table> real con nuestra columna marcada por borde índigo en cada celda
            (no solo cabecera). <768px: 7 bloques (uno por criterio), nunca pestañas ni scroll
            lateral que oculte información [spec § 7 /nearshore]. */}
        <section className="mt-16">
          <SectionLabel>{t('compareLabel')}</SectionLabel>
          <h2 className="mt-6 font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('compareTitle')}</h2>
          <p className="mt-3 max-w-3xl text-base leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{t('compareIntro')}</p>

          {/* ≥768px: tabla real */}
          <div
            className="mt-8 hidden md:block overflow-x-auto rounded-lg border"
            style={{ borderColor: 'var(--color-line)' }}
          >
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">{t('compareTitle')}</caption>
              <thead>
                <tr style={{ background: 'var(--color-white)' }}>
                  <th scope="col" className="p-4 text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>
                    {cols.model}
                  </th>
                  <th
                    scope="col"
                    className="p-4 font-display-m text-sm"
                    style={{ color: 'var(--color-indigo-700)', background: 'rgba(79,70,229,0.06)', borderLeft: '2px solid var(--color-indigo-600)' }}
                  >
                    {cols.nearshore}
                  </th>
                  <th scope="col" className="p-4 font-display-m text-sm" style={{ color: 'var(--color-ink-900)' }}>{cols.offshore}</th>
                  <th scope="col" className="p-4 font-display-m text-sm" style={{ color: 'var(--color-ink-900)' }}>{cols.inhouse}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} style={{ borderTop: '1px solid var(--color-line)' }}>
                    <th scope="row" className="p-4 align-top font-medium" style={{ color: 'var(--color-ink-900)' }}>{row.label}</th>
                    <td
                      className="p-4 align-top"
                      style={{ color: 'var(--color-ink-900)', background: 'rgba(79,70,229,0.04)', borderLeft: '2px solid var(--color-indigo-600)' }}
                    >
                      {row.nearshore}
                    </td>
                    <td className="p-4 align-top" style={{ color: 'var(--color-ink-600)' }}>{row.offshore}</td>
                    <td className="p-4 align-top" style={{ color: 'var(--color-ink-600)' }}>{row.inhouse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* <768px: un bloque por criterio con los 3 modelos dentro, como lista de definición —
              toda la información queda visible sin pestañas ni scroll lateral. */}
          <div className="mt-8 md:hidden space-y-4">
            {rows.map((row) => (
              <section
                key={row.label}
                aria-label={row.label}
                className="rounded-lg border p-5"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
              >
                <h3 className="font-display-m text-base" style={{ color: 'var(--color-ink-900)' }}>{row.label}</h3>
                <dl className="mt-3 space-y-2.5">
                  <div className="pl-3" style={{ borderLeft: '2px solid var(--color-indigo-600)' }}>
                    <dt className="text-xs font-semibold" style={{ color: 'var(--color-indigo-700)' }}>{cols.nearshore}</dt>
                    <dd className="text-sm" style={{ color: 'var(--color-ink-900)' }}>{row.nearshore}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>{cols.offshore}</dt>
                    <dd className="text-sm" style={{ color: 'var(--color-ink-600)' }}>{row.offshore}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>{cols.inhouse}</dt>
                    <dd className="text-sm" style={{ color: 'var(--color-ink-600)' }}>{row.inhouse}</dd>
                  </div>
                </dl>
              </section>
            ))}
          </div>
        </section>

        {/* Why US/CA buyers — lista con divisores, no tarjetas ni numeración decorativa
            (v3 § 3.1: "01/02 donde no hay secuencia" se retira — estos son motivos, no pasos). */}
        <section className="mt-16">
          <SectionLabel>{t('whyLabel')}</SectionLabel>
          <h2 className="mt-6 font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('whyTitle')}</h2>
          <div
            className="mt-8 grid gap-px overflow-hidden sm:grid-cols-2 lg:grid-cols-3 rounded-lg border"
            style={{ background: 'var(--color-line)', borderColor: 'var(--color-line)' }}
          >
            {why.map((card) => (
              <div key={card.title} className="p-6 sm:p-7" style={{ background: 'var(--color-white)' }}>
                <h3 className="font-display-m text-lg" style={{ color: 'var(--color-ink-900)' }}>{card.title}</h3>
                <p className="mt-3 text-sm leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Trust / objeciones — lista con checks */}
        <section className="mt-16">
          <SectionLabel>{t('trustLabel')}</SectionLabel>
          <h2 className="mt-6 font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('trustTitle')}</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {trust.map((item) => (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full" style={{ background: 'rgba(79,70,229,0.1)', border: '1px solid var(--color-indigo-600)' }}>
                  <Check size={12} style={{ color: 'var(--color-indigo-600)' }} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display-m text-base" style={{ color: 'var(--color-ink-900)' }}>{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-[1.65]" style={{ color: 'var(--color-ink-600)' }}>{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ — filas hairline, visible y crawlable (respalda el FAQPage JSON-LD) */}
        <section className="mt-16">
          <SectionLabel>{t('faqLabel')}</SectionLabel>
          <div className="mt-6" style={{ borderTop: '1px solid var(--color-line)' }}>
            {faq.map((f) => (
              <details key={f.q} className="group px-1 py-5" style={{ borderBottom: '1px solid var(--color-line)' }}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  <h3 className="font-display-m text-base transition-colors" style={{ color: 'var(--color-ink-900)' }}>
                    {f.q}
                  </h3>
                  <Plus size={18} className="shrink-0 transition-transform duration-300 group-open:rotate-45" style={{ color: 'var(--color-indigo-600)' }} />
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA final → estimador + contacto */}
        <section
          className="mt-16 overflow-hidden rounded-lg border p-8 sm:p-10"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
        >
          <h2 className="font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('ctaTitle')}</h2>
          <p className="mt-2 max-w-2xl" style={{ color: 'var(--color-ink-600)' }}>{t('ctaSubtitle')}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <CtaButton href={estimateHref}>{t('ctaButton')}</CtaButton>
            <a
              href={contactHref}
              className="inline-flex items-center justify-center rounded-full px-7 py-3.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ border: '2px solid var(--color-indigo-700)', color: 'var(--color-indigo-700)' }}
            >
              {t('ctaSecondary')}
            </a>
          </div>
        </section>
      </article>
    </>
  )
}
