import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { WORK_META as META, type WorkProject as Project } from './work-meta'
import dots from '@/assets/home/orn-dots.svg'
import { ArrowLink, ExternalLink, GlassCard, Section, pathFor } from './primitives'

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
                        <Image className="shot layer" style={{ '--z': m.z } as React.CSSProperties} src={locale === 'en' ? m.shotEn : m.shot} alt={p.alt} quality={90} sizes="(max-width: 900px) 90vw, (max-width: 1100px) 45vw, 400px" />
                        {m.tablet && <Image className="float layer" src={locale === 'en' ? m.tabletEn! : m.tablet} alt={p.altTablet ?? ''} quality={90} sizes="200px" />}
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
