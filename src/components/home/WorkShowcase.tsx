import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import valhalla from '@/assets/home/work-valhalla.webp'
import valhallaTablet from '@/assets/home/work-valhalla-tablet.webp'
import yasmin from '@/assets/home/work-yasmin.webp'
import luxury from '@/assets/home/work-luxury-atelier.webp'
import dots from '@/assets/home/orn-dots.svg'
import { ArrowLink, ExternalLink, GlassCard, Section, pathFor } from './primitives'

type Project = { tag: string; title: string; res: string; desc: string; alt: string; altTablet?: string; url?: string }

// Orden = i18n `home.work.projects`. Luxury Atelier vive solo en i18n (no en projects.ts):
// no tiene caso de estudio.
const META = [
  { slug: 'valhalla-resume', site: 'https://www.valhallaresume.com', shot: valhalla, z: '30px' },
  { slug: 'yasmin-medrano', site: 'https://yasminmedrano.com', shot: yasmin, z: '50px' },
  { slug: null, site: null, shot: luxury, z: '50px' },
] as const

export default async function WorkShowcase() {
  const [t, tShow, tWork, locale] = await Promise.all([getTranslations('home.work'), getTranslations('showcase'), getTranslations('work'), getLocale()])
  const projects = t.raw('projects') as Project[]

  return (
    <Section id="work" labelledBy="work-title" className="work">
      <Image className="orn orn-dots-l" data-s3d="drift" src={dots} alt="" aria-hidden="true" />
      <div className="wrap">
        <div className="work-top">
          <div className="reveal">
            <p className="eyebrow"><span className="via" aria-hidden="true" />{t('eyebrow')}</p>
            <h2 id="work-title">{t('title')}</h2>
            <p className="lead" style={{ marginTop: 20 }}>{t('lead')}</p>
          </div>
          <div className="soon reveal" style={{ '--d': 1 } as React.CSSProperties}>
            <div>
              <span className="tag">{t('soon.tag')}</span>
              <h3 style={{ marginTop: 10 }}>{t('soon.title')}</h3>
              <p>{t('soon.desc')}</p>
              <ArrowLink href={pathFor(locale, '/work/nova-nutrition')} event="work-open" data={{ project: 'NOVA Nutrition', kind: 'case' }} sr={t('caseSr', { name: t('soon.title') })}>
                {tShow('viewCase')}
              </ArrowLink>
            </div>
          </div>
        </div>
        <div className="work-zoom" data-scrub>
          <div className="work-pin">
            <div className="work-grid">
              {projects.map((p, i) => {
                const m = META[i]
                const site = m.site ?? p.url!
                return (
                  <div key={p.title} className="deck reveal" style={{ '--d': i } as React.CSSProperties}>
                    <GlassCard light tilt className="project">
                      <figure className="project-stage">
                        <Image className="shot layer" style={{ '--z': m.z } as React.CSSProperties} src={m.shot} alt={p.alt} quality={85} sizes="(max-width: 900px) 90vw, (max-width: 1100px) 45vw, 400px" />
                        {i === 0 && <Image className="float layer" src={valhallaTablet} alt={p.altTablet ?? ''} quality={85} sizes="200px" />}
                      </figure>
                      <div className="project-body">
                        <span className="tag">{p.tag}</span>
                        <h3>{p.title}</h3>
                        <p className="res">{p.res}</p>
                        <p>{p.desc}</p>
                        <div className="project-links">
                          {m.slug && (
                            <ArrowLink href={pathFor(locale, `/work/${m.slug}`)} event="work-open" data={{ project: p.title, kind: 'case' }} sr={t('caseSr', { name: p.title })}>
                              {tShow('viewCase')}
                            </ArrowLink>
                          )}
                          <ExternalLink href={site} event="work-open" data={{ project: p.title, kind: 'site' }} sr={t('visitSr', { name: p.title })}>
                            {t('visit')}
                          </ExternalLink>
                        </div>
                      </div>
                    </GlassCard>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <p className="work-all reveal">
          <ArrowLink href={pathFor(locale, '/work')} event="work-all">{tWork('seeAll')}</ArrowLink>
        </p>
      </div>
    </Section>
  )
}
