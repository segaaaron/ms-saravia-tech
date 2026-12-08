import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { getTranslations } from 'next-intl/server'
import { buildAlternates, buildOpenGraph } from '@/lib/seo'
import { clientIpFromHeaders, countryFromHeaders, countryFromIp } from '@/lib/geo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import { Section } from '@/components/home/primitives'
import EstimatorSection from '@/components/home/EstimatorSection'
import ContactSection from '@/components/home/ContactSection'
import WorkEffects from '@/components/home/WorkEffects'
import '../home.css'
import '../work/work.css' // .wk-hero / .wk-crumbs: cabecera interior compartida con /work

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'estimatePage' })
  const title = t('metaTitle')
  const description = t('metaDesc')
  return {
    title,
    description,
    alternates: buildAlternates(locale, '/estimate'),
    openGraph: buildOpenGraph(locale, '/estimate', title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

// /estimate con el mismo cotizador de la portada. Spec: comunicacion-ia/entregas/2026-12-07-038-precios/diseno-cotizador.md §6
export default async function EstimatePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [tCrumb, tHome, tEst] = await Promise.all([
    getTranslations({ locale, namespace: 'breadcrumb' }),
    getTranslations({ locale, namespace: 'home.estimator' }),
    getTranslations({ locale, namespace: 'estimator' }),
  ])

  // Región FIJA por geolocalización — USA/Canadá no ven precios LATAM.
  // 1) Header de país del proxy/CDN si existe (Cloudflare/nginx GeoIP) — sin llamada externa.
  // 2) Si no, lookup por IP del cliente vía country.is (0 RAM, gratis, HTTPS, cacheado 1h).
  // 3) Si nada resuelve (IP local/privada), el panel cae por idioma.
  const h = await headers()
  const get = (k: string) => h.get(k)
  let country = countryFromHeaders(get)
  if (!country) country = await countryFromIp(clientIpFromHeaders(get))

  return (
    <div className="ti-home">
      <WorkEffects />
      <Section tone="light" spine={false} labelledBy="estimate-title" className="wk-hero">
        <div className="wrap">
          <div className="wk-crumbs">
            <Breadcrumbs locale={locale} ariaLabel={tCrumb('aria')} items={[{ name: tCrumb('home'), path: '' }, { name: tCrumb('estimate') }]} />
          </div>
          <p className="eyebrow"><span className="via" aria-hidden="true" />{tHome('eyebrow')}</p>
          <h1 id="estimate-title">{tEst('title')}</h1>
          <p className="lead">{tEst('subtitle')}</p>
        </div>
      </Section>
      <EstimatorSection standalone initialCountry={country} />
      <ContactSection />
    </div>
  )
}
