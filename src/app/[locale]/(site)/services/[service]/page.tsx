import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { Check, ChevronDown } from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { getServicePage, caseStudyPages, solutionsForService, getCaseStudyPage } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl, AREA_SERVED } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'

type ServiceItem = { title: string; desc: string; stack: string[] }
type Capability = { title: string; desc: string }
type ProcessStep = { title: string; desc: string }
type FaqEntry = { q: string; a: string }

// Un campo de color por servicio (v3 § 4/5, mismo mapeo que Services.tsx/Work.tsx):
// saas → sky, mobile-apps → coral, ai-agents → lime, tech-consulting → sun.
const SERVICE_FIELD: Record<string, { field: string; text: string; tint: string }> = {
  saas: { field: 'var(--color-sky-400)', text: 'var(--color-ink-900)', tint: 'var(--color-sky-100)' },
  'mobile-apps': { field: 'var(--color-coral-500)', text: 'var(--color-ink-900)', tint: 'var(--color-coral-100)' },
  'ai-agents': { field: 'var(--color-lime-400)', text: 'var(--color-ink-900)', tint: 'var(--color-lime-100)' },
  'tech-consulting': { field: 'var(--color-sun-400)', text: 'var(--color-ink-900)', tint: 'var(--color-sun-100)' },
}

// Auditoría premium 2026-11-23 (P0 § 2, docs/diseno/auditoria-premium-2026-11-23.md): los
// slugs crudos ("valhalla-resume ↗") se veían tal cual porque estos enlaces solo tenían el
// slug a mano, sin título. Demos: título legible derivado del slug (no hay un registro de
// títulos de demo exportado fuera de app/(demos) para no acoplar esa ruta, que vive aparte).
// Casos: título REAL del proyecto (tWork.raw('projects')), no derivado.
function humanizeSlug(slug: string) {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

// Auditoría premium 2026-11-23 (D3): h2 de sección unificado a `.font-display-l` (ver la misma
// nota en work/[slug]/page.tsx). Se retira la raya de 14px.
function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display-l text-3xl sm:text-4xl" style={{ color: 'var(--color-ink-900)' }}>{children}</h2>
  )
}

// Cabecera: la "cosa real" a la derecha cambia por servicio (v3 § 4/5), nunca el panel 3D del
// hero (único en el sitio, v2 § 14.3.12). ai-agents usa una versión PLANA del panel de registro:
// 2×2 sin perspective/preserve-3d, mismas líneas de registro, sin animación de entrada propia.
function ServiceVisual({ service }: { service: string }) {
  if (service === 'ai-agents') {
    return (
      <div className="grid grid-cols-2 gap-3" role="img" aria-label="Agent pipeline: trigger, model, tools, output">
        {[
          { label: 'Webhook trigger', bg: 'var(--color-sky-100)' },
          { label: 'Claude 4.5 Sonnet', bg: 'var(--color-lime-100)' },
          { label: 'Tool calls', bg: 'var(--color-coral-100)' },
          { label: 'Output', bg: 'var(--color-white)' },
        ].map((l) => (
          <div key={l.label} className="rounded-lg border p-3 h-20 flex items-start" style={{ background: l.bg, borderColor: 'var(--color-line)' }}>
            <span className="text-[12px] font-semibold" style={{ color: 'var(--color-ink-600)' }}>{l.label}</span>
          </div>
        ))}
        <p className="col-span-2 text-[12px] font-mono leading-relaxed p-2.5 rounded-lg" style={{ color: 'var(--color-ink-600)', background: 'var(--color-white)' }}>
          &gt; Claude executing pipeline...<br />
          <span style={{ color: 'var(--color-success-800)' }}>✓ Tool call resolved</span><br />
          <span style={{ color: 'var(--color-indigo-700)' }}>→ Workflow routed autonomously</span>
        </p>
      </div>
    )
  }
  if (service === 'mobile-apps') {
    return (
      <div className="flex justify-center">
        <div className="w-[160px] rounded-[18px] border-[6px] p-2" style={{ borderColor: 'var(--color-ink-900)', background: 'var(--color-white)' }}>
          <div className="space-y-2">
            <div className="h-3 w-2/3 rounded-full" style={{ background: 'var(--color-ink-900)' }} />
            <div className="h-16 rounded-md" style={{ background: 'var(--color-coral-100)' }} />
            <div className="h-3 w-full rounded-full" style={{ background: 'var(--color-line)' }} />
            <div className="h-3 w-4/5 rounded-full" style={{ background: 'var(--color-line)' }} />
          </div>
        </div>
      </div>
    )
  }
  if (service === 'tech-consulting') {
    return (
      <svg viewBox="0 0 220 140" role="img" aria-label="Architecture diagram: client, API, database" className="w-full h-auto">
        <rect x="8" y="16" width="60" height="32" rx="6" fill="var(--color-white)" stroke="var(--color-ink-900)" />
        <text x="38" y="36" textAnchor="middle" fontSize="9" fill="var(--color-ink-900)">Client</text>
        <rect x="80" y="16" width="60" height="32" rx="6" fill="var(--color-white)" stroke="var(--color-ink-900)" />
        <text x="110" y="36" textAnchor="middle" fontSize="9" fill="var(--color-ink-900)">API</text>
        <rect x="152" y="16" width="60" height="32" rx="6" fill="var(--color-white)" stroke="var(--color-ink-900)" />
        <text x="182" y="36" textAnchor="middle" fontSize="9" fill="var(--color-ink-900)">DB</text>
        <rect x="80" y="88" width="60" height="32" rx="6" fill="var(--color-white)" stroke="var(--color-ink-900)" />
        <text x="110" y="108" textAnchor="middle" fontSize="9" fill="var(--color-ink-900)">Queue</text>
        <line x1="68" y1="32" x2="80" y2="32" stroke="var(--color-ink-900)" />
        <line x1="140" y1="32" x2="152" y2="32" stroke="var(--color-ink-900)" />
        <line x1="110" y1="48" x2="110" y2="88" stroke="var(--color-ink-900)" />
      </svg>
    )
  }
  // saas (default): marco de ventana con una fila de estadísticas, placeholder de captura real.
  return (
    <div className="rounded-lg border overflow-hidden" style={{ borderColor: 'var(--color-ink-900)', background: 'var(--color-white)' }}>
      <div className="flex items-center gap-1.5 px-3 py-2 border-b" style={{ borderColor: 'var(--color-line)' }}>
        <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-coral-500)' }} />
        <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-sun-400)' }} />
        <span className="w-2 h-2 rounded-full" style={{ background: 'var(--color-lime-400)' }} />
      </div>
      <div className="p-4 grid grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-md" style={{ background: 'var(--color-sky-100)' }} />
        ))}
      </div>
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; service: string }>
}): Promise<Metadata> {
  const { locale, service } = await params
  if (!getServicePage(service)) return {}
  const t = await getTranslations({ locale, namespace: `servicePages.items.${service}` })
  const title = t('metaTitle')
  const description = t('metaDesc')
  const path = `/services/${service}`
  return {
    title,
    description,
    alternates: buildAlternates(locale, path),
    openGraph: buildOpenGraph(locale, path, title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ locale: string; service: string }>
}) {
  const { locale, service } = await params
  const page = getServicePage(service)
  if (!page) notFound()

  const tSvc = await getTranslations({ locale, namespace: 'services' })
  const tPage = await getTranslations({ locale, namespace: 'servicePages' })
  const tSol = await getTranslations({ locale, namespace: 'solutionPages' })
  const tWork = await getTranslations({ locale, namespace: 'work' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const item = (tSvc.raw('items') as ServiceItem[])[page.itemIndex]
  const workProjects = tWork.raw('projects') as { title: string }[]
  const caseTitle = (slug: string) => {
    const cs = getCaseStudyPage(slug)
    return cs ? workProjects[cs.projectIndex].title : humanizeSlug(slug)
  }
  const industries = solutionsForService(service)
  const color = SERVICE_FIELD[service] ?? SERVICE_FIELD.saas

  const capabilities = tPage.raw(`items.${service}.capabilities`) as Capability[]
  const steps = tPage.raw(`items.${service}.process`) as ProcessStep[]
  const deliverables = tPage.raw(`items.${service}.deliverables`) as string[]
  const faq = (tPage.raw(`items.${service}.faq`) as FaqEntry[]).slice(0, 4)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: item.title,
    description: tPage(`items.${service}.metaDesc`),
    serviceType: item.title,
    provider: { '@type': 'Organization', name: 'MS TECH STACK LLC', url: localizedUrl('en') },
    areaServed: AREA_SERVED,
    url: localizedUrl(locale, `/services/${service}`),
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

  const relatedCases = caseStudyPages.filter((c) => page.relatedCaseStudies.includes(c.slug))

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <JsonLdScript data={faqJsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[
          { name: tCrumb('home'), path: '' },
          { name: tCrumb('services'), path: '/#services' },
          { name: item.title },
        ]}
      />

      {/* Cabecera: h1 + intro a la izquierda, campo de color del servicio a sangre a la
          derecha con la "cosa real" (v3 § 5, plantilla madre). */}
      <header className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-10">
        <div className="hero-rise grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
              {item.title}
            </h1>
            <p className="text-lg leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{tPage(`items.${service}.intro`)}</p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-xl p-6" style={{ background: color.field }}>
              <ServiceVisual service={service} />
            </div>
          </div>
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-24 pt-14" style={{ background: 'var(--color-porcelain)' }}>
        {/* Capabilities — lista de 2 columnas con regla de 4px del color del servicio,
            no tarjetas con sombra (v3 § 4/5, corrige el "kit de tarjetas idénticas"). */}
        <section>
          <SectionLabel>{tPage('capabilitiesLabel')}</SectionLabel>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {capabilities.map((cap) => (
              <div key={cap.title} className="pl-4" style={{ borderLeft: `4px solid ${color.field}` }}>
                <h3 className="font-display-m text-lg" style={{ color: 'var(--color-ink-900)' }}>{cap.title}</h3>
                <p className="mt-2 text-sm leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{cap.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Process — 4 pasos numerados: secuencia real, la numeración se queda (v3 § 3.1). */}
        <section className="mt-16 lg:mt-28">
          <SectionLabel>{tPage('processLabel')}</SectionLabel>
          <ol className="relative mt-8 grid gap-8 sm:grid-cols-4 sm:gap-6">
            <span aria-hidden className="absolute left-4 right-4 top-[18px] hidden h-px sm:block" style={{ background: 'var(--color-line)' }} />
            {steps.map((step, i) => (
              <li key={step.title} className="relative">
                <span
                  className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold"
                  style={{ background: 'var(--color-white)', border: '2px solid var(--color-indigo-600)', color: 'var(--color-indigo-600)' }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-4 font-display-m text-base" style={{ color: 'var(--color-ink-900)' }}>{step.title}</h3>
                <p className="mt-2 text-sm leading-[1.65]" style={{ color: 'var(--color-ink-600)' }}>{step.desc}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Tech stack — agrupado en texto, sin logos de terceros (v3 § 3). */}
        <section className="mt-16 lg:mt-28">
          <SectionLabel>{tPage('stackLabel')}</SectionLabel>
          <dl className="mt-6">
            {page.techStack.map((g, i) => (
              <div
                key={g.en}
                className="grid gap-3 py-5 sm:grid-cols-[176px_1fr] sm:gap-8"
                style={{ borderTop: i > 0 ? '1px solid var(--color-line)' : 'none' }}
              >
                <dt className="pt-1 text-xs font-semibold" style={{ color: 'var(--color-ink-600)' }}>{locale === 'es' ? g.es : g.en}</dt>
                <dd className="flex flex-wrap gap-2">
                  {g.items.map((tech) => (
                    <span
                      key={tech}
                      className="text-sm"
                      style={{ padding: '5px 11px', border: '1px solid var(--color-line)', borderRadius: 'var(--radius-sm)', background: 'var(--color-white)', color: 'var(--color-ink-600)' }}
                    >
                      {tech}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Deliverables — qué recibes */}
        <section className="mt-16 lg:mt-28">
          <SectionLabel>{tPage('deliverablesLabel')}</SectionLabel>
          <ul className="mt-8 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {deliverables.map((d) => (
              <li key={d} className="flex items-start gap-3">
                <Check size={20} strokeWidth={1.75} className="mt-0.5 shrink-0" style={{ color: 'var(--color-ink-900)' }} aria-hidden="true" />
                <span className="text-sm leading-[1.6]" style={{ color: 'var(--color-ink-600)' }}>{d}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Related demos (prueba viva). Bloques opcionales: si no hay datos, la sección no
            se renderiza — no deja un hueco (v3 § 4/5 "estados"). */}
        {page.relatedDemos.length > 0 && (
          <section className="mt-14 lg:mt-28">
            <SectionLabel>{tPage('relatedDemosLabel')}</SectionLabel>
            <div className="mt-4 flex flex-wrap gap-3">
              {page.relatedDemos.map((slug) => (
                <Link
                  key={slug}
                  href={`${locale === 'es' ? '/es' : ''}/demos/${slug}`}
                  className="relative rounded-full border px-4 py-2 text-sm before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] transition-colors duration-[var(--dur-fast)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)' }}
                >
                  {humanizeSlug(slug)}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Related work */}
        {relatedCases.length > 0 && (
          <section className="mt-14 lg:mt-28">
            <SectionLabel>{tPage('relatedWorkLabel')}</SectionLabel>
            <div className="mt-4 flex flex-wrap gap-3">
              {relatedCases.map((c) => (
                <Link
                  key={c.slug}
                  href={locale === 'es' ? `/es/work/${c.slug}` : `/work/${c.slug}`}
                  className="relative rounded-full border px-4 py-2 text-sm before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] transition-colors duration-[var(--dur-fast)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)' }}
                >
                  {caseTitle(c.slug)}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Industries (solutions) */}
        {industries.length > 0 && (
          <section className="mt-14 lg:mt-28">
            <SectionLabel>{tPage('industriesLabel')}</SectionLabel>
            <div className="mt-4 flex flex-wrap gap-3">
              {industries.map((sol) => (
                <Link
                  key={sol.slug}
                  href={`${locale === 'es' ? '/es' : ''}/solutions/${sol.slug}`}
                  className="relative rounded-full border px-4 py-2 text-sm before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] transition-colors duration-[var(--dur-fast)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                  style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)' }}
                >
                  {tSol(`items.${sol.slug}.h1`)}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQ — 4 visibles (R7), crawlable (respalda el FAQPage JSON-LD) */}
        <section className="mt-16 lg:mt-28">
          <SectionLabel>{tPage('faqLabel')}</SectionLabel>
          <div className="mt-6" style={{ borderTop: '1px solid var(--color-line)' }}>
            {faq.map((f) => (
              <details key={f.q} className="group px-1 py-5" style={{ borderBottom: '1px solid var(--color-line)' }}>
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
                  <h3 className="font-display-m text-base transition-colors" style={{ color: 'var(--color-ink-900)' }}>
                    {f.q}
                  </h3>
                  <ChevronDown
                    size={18}
                    className="shrink-0 transition-transform duration-300 group-open:rotate-180"
                    style={{ color: 'var(--color-indigo-600)' }}
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-3xl text-sm leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA — único índigo relleno en la vista */}
        <section
          className="mt-16 overflow-hidden rounded-lg border p-8 sm:p-10"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-white)' }}
        >
          <h2 className="font-display-l text-3xl sm:text-4xl" style={{ color: 'var(--color-ink-900)' }}>{tPage('ctaTitle')}</h2>
          <p className="mt-2" style={{ color: 'var(--color-ink-600)' }}>{tPage('ctaSubtitle')}</p>
          <CtaButton href={locale === 'es' ? '/es#contact' : '/#contact'} className="mt-6">
            {tPage('ctaButton')}
          </CtaButton>
        </section>
      </article>
    </>
  )
}
