import { getLocale, getTranslations } from 'next-intl/server'
import { serviceSlugs } from '@/content/seo'
import { homeImages as img } from '@/assets/home/locale-images'
import LabeledImage from './LabeledImage'
import ScrollRegion from './ScrollRegion'
import ServicesRail from './ServicesRail'
import { ArrowLink, GlassCard, Section, SectionHead, pathFor } from './primitives'

type Item = { kicker: string; title: string; desc: string; points: string[]; alt: string }

// Banda ultramarina de Servicios. `svc-scroll`/`svc-pin`/`svc-rail` son los ganchos de la escena
// fija (F3); sin ella es una rejilla de 4 / 2 / 1 tarjetas. Cada tarjeta lleva a su página.
export default async function ServicesBand() {
  const [t, tServices, locale] = await Promise.all([getTranslations('home.services'), getTranslations('services'), getLocale()])
  const items = t.raw('items') as Item[]

  return (
    <Section id="services" tone="blue" labelledBy="serv-title">
      <div className="wrap">
        <div className="svc-scroll" data-scrub>
          <div className="svc-pin">
            <SectionHead id="serv-title" eyebrow={tServices('label')} title={t('title')}>
              <p>{t('sub')}</p>
            </SectionHead>
            <ServicesRail trackId="svc-track" label={t('railAria')} names={items.map((it) => it.kicker)} />
            <ScrollRegion id="svc-track" className="svc-track" label={t('trackAria')}>
            <ul className="service-grid">
              {items.map((it, i) => (
                <li key={it.title} className="deck reveal" style={{ '--d': i } as React.CSSProperties}>
                  <GlassCard tilt>
                    <div className="card-art layer">
                      <LabeledImage pic={img.services[i]} alt={it.alt} sizes="(max-width: 620px) 220px, (max-width: 1100px) 340px, min(52vw, 720px)" />
                    </div>
                    <p className="kicker">{it.kicker}</p>
                    <h3>{it.title}</h3>
                    <p>{it.desc}</p>
                    <ul>{it.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    <ArrowLink
                      className="link card-more"
                      href={pathFor(locale, `/services/${serviceSlugs[i]}`)}
                      event="service-open"
                      data={{ service: serviceSlugs[i] }}
                      sr={t('moreSr', { title: it.title })}
                    >
                      {tServices('learnMore')}
                    </ArrowLink>
                  </GlassCard>
                </li>
              ))}
            </ul>
            </ScrollRegion>
            <ol className="svc-rail" aria-hidden="true">
              {items.map((it) => <li key={it.kicker}>{it.kicker}</li>)}
            </ol>
          </div>
        </div>
      </div>
    </Section>
  )
}
