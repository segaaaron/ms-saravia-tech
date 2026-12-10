import Image, { type StaticImageData } from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import constellation from '@/assets/home/orn-constellation.svg'
import pulseLanding from '@/assets/home/demo-pulse-landing.webp'
import pulseDashboard from '@/assets/home/demo-pulse-dashboard.webp'
import pulseSocio from '@/assets/home/demo-pulse-socio.webp'
import pulseLogin from '@/assets/home/demo-pulse-login.webp'
import vesperStore from '@/assets/home/demo-vesper-store.webp'
import vesperDashboard from '@/assets/home/demo-vesper-dashboard.webp'
import brasa from '@/assets/home/demo-brasa.webp'
import brasaPanel from '@/assets/home/demo-brasa-panel.webp'
import saveraGt from '@/assets/home/demo-savera-gt.webp'
import aura from '@/assets/home/demo-aura.webp'
import romanAshford from '@/assets/home/demo-roman-ashford.webp'
import pulseLandingEn from '@/assets/home/demo-pulse-landing-en.webp'
import pulseDashboardEn from '@/assets/home/demo-pulse-dashboard-en.webp'
import pulseSocioEn from '@/assets/home/demo-pulse-socio-en.webp'
import pulseLoginEn from '@/assets/home/demo-pulse-login-en.webp'
import vesperStoreEn from '@/assets/home/demo-vesper-store-en.webp'
import vesperDashboardEn from '@/assets/home/demo-vesper-dashboard-en.webp'
import brasaEn from '@/assets/home/demo-brasa-en.webp'
import brasaPanelEn from '@/assets/home/demo-brasa-panel-en.webp'
import saveraGtEn from '@/assets/home/demo-savera-gt-en.webp'
import auraEn from '@/assets/home/demo-aura-en.webp'
import romanAshfordEn from '@/assets/home/demo-roman-ashford-en.webp'
import ScrollRegion from './ScrollRegion'
import TrackLink from '@/components/nav/TrackLink'
import { ArrowLink, GlassCard, Section, SectionHead, pathFor } from './primitives'

type Screen = { slug: string; img: StaticImageData }
type Demo = { slug: string; name: string; cls: string; img: StaticImageData; screens: Screen[]; tilt?: boolean }

// Seis productos, once pantallas. Nombres de producto fijos; textos en i18n `home.demos`.
const SYSTEMS: Demo[] = [
  { slug: 'pulse', name: 'Pulse', cls: 'demo-feat', img: pulseLanding, screens: [
    { slug: 'pulse-dashboard', img: pulseDashboard }, { slug: 'pulse-socio', img: pulseSocio }, { slug: 'pulse-login', img: pulseLogin }] },
  { slug: 'vesper', name: 'Vesper', cls: 'demo-half', img: vesperStore, screens: [{ slug: 'vesper-dashboard', img: vesperDashboard }] },
  { slug: 'brasa', name: 'Brasa', cls: 'demo-half', img: brasa, screens: [{ slug: 'brasa-panel', img: brasaPanel }] },
]
const BRANDS: Demo[] = [
  { slug: 'savera-gt', name: 'Savera GT', cls: 'demo-third', img: saveraGt, screens: [], tilt: true },
  { slug: 'aura', name: 'Aura', cls: 'demo-third', img: aura, screens: [], tilt: true },
  { slug: 'roman-ashford', name: 'Roman Ashford', cls: 'demo-third', img: romanAshford, screens: [], tilt: true },
]
// Capturas en inglés de las mismas pantallas (cada demo tiene su versión en inglés en /demos/*), para que
// la portada en `/` no muestre texto en español.
const EN = new Map<StaticImageData, StaticImageData>([
  [pulseLanding, pulseLandingEn],
  [pulseDashboard, pulseDashboardEn],
  [pulseSocio, pulseSocioEn],
  [pulseLogin, pulseLoginEn],
  [vesperStore, vesperStoreEn],
  [vesperDashboard, vesperDashboardEn],
  [brasa, brasaEn],
  [brasaPanel, brasaPanelEn],
  [saveraGt, saveraGtEn],
  [aura, auraEn],
  [romanAshford, romanAshfordEn],
])

// La ruta de la demo principal: pulse y vesper abren su landing/tienda.
const MAIN: Record<string, string> = { pulse: 'pulse-landing', vesper: 'vesper-store' }

export default async function DemosGallery() {
  const [t, tShow, locale] = await Promise.all([getTranslations('home.demos'), getTranslations('showcase'), getLocale()])
  const shot = (img: StaticImageData) => (locale === 'en' ? EN.get(img) ?? img : img)

  const group = (title: string, demos: Demo[]) => (
    <div className="demo-group">
      <h3 className="demo-group-h">{title}</h3>
      <ScrollRegion className="demo-shelf" label={t('shelfAria', { group: title })}>
      <ul className="demo-grid">
        {demos.map((d, i) => {
          const main = MAIN[d.slug] ?? d.slug
          const sr = t('viewSr', { name: d.name })
          return (
            <li key={d.slug} className={`deck reveal ${d.cls}`} style={{ '--d': i } as React.CSSProperties}>
              <GlassCard tilt={d.tilt} className="demo">
                <figure className="demo-stage">
                  <Image className={`shot${d.tilt ? ' layer' : ''}`} src={shot(d.img)} alt={t(`items.${d.slug}.alt`)} quality={90} sizes="(max-width: 900px) 90vw, 50vw" />
                </figure>
                <div className="demo-body">
                  <p className="demo-type">
                    {t(`items.${d.slug}.type`)}
                    {d.screens.length > 0 && <span className="tag tag-dark">{t('screensCount', { n: d.screens.length + 1 })}</span>}
                  </p>
                  <h4>{d.name}</h4>
                  <p>{t(`items.${d.slug}.desc`)}</p>
                  {d.screens.length > 0 && (
                    <ul className="demo-screens" aria-label={t('screensAria', { name: d.name })}>
                      {d.screens.map((s) => (
                        <li key={s.slug}>
                          <TrackLink href={pathFor(locale, `/demos/${s.slug}`)} event="demo-open" data={{ demo: s.slug, placement: 'home-screen' }}>
                            <span className="mini"><Image src={shot(s.img)} alt="" quality={90} sizes="180px" /></span>
                            <span>{t(`screens.${s.slug}`)}</span>
                            <span className="sr-only">{sr}</span>
                          </TrackLink>
                        </li>
                      ))}
                    </ul>
                  )}
                  <ArrowLink href={pathFor(locale, `/demos/${main}`)} event="demo-open" data={{ demo: main, placement: 'home' }} sr={sr}>{t('view')}</ArrowLink>
                </div>
              </GlassCard>
            </li>
          )
        })}
      </ul>
      </ScrollRegion>
    </div>
  )

  return (
    <Section id="demos" tone="dark" labelledBy="demos-title" className="demos">
      <Image className="orn orn-rings-r" data-s3d="spin" src={constellation} alt="" aria-hidden="true" />
      <div className="wrap">
        <SectionHead id="demos-title" eyebrow={t('eyebrow')} title={t('title')}><p>{t('lead')}</p></SectionHead>
        {group(t('groupSystems'), SYSTEMS)}
        {group(t('groupBrands'), BRANDS)}
        <div className="demo-pitch reveal">
          <div>
            <h3>{tShow('pitchTitle')}</h3>
            <p>{tShow('pitch')}</p>
            <p>{tShow('appsPitch')}</p>
          </div>
          <TrackLink className="button" href={pathFor(locale, '/demos')} event="demos-all">{tShow('cta')} <span aria-hidden="true">→</span></TrackLink>
        </div>
      </div>
    </Section>
  )
}
