import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { caseStudyPages } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'
import TrackLink from '@/components/nav/TrackLink'
import { ArrowLink, ExternalLink, GlassCard, Section, pathFor } from '@/components/home/primitives'
import { WORK_META, type WorkProject } from '@/components/home/work-meta'
import WorkEffects from '@/components/home/WorkEffects'
import cubes from '@/assets/home/orn-cubes.svg'
import '../home.css'
import './work.css'

type CaseProject = { title: string }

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

// /work con el sistema de la portada (Titanio v15). Spec: comunicacion-ia/entregas/2026-12-07-035-work-hub/diseno.md
export default async function WorkHubPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const [tWork, tPage, tCrumb, tHome, tShow, tCase] = await Promise.all([
    getTranslations({ locale, namespace: 'work' }),
    getTranslations({ locale, namespace: 'workPage' }),
    getTranslations({ locale, namespace: 'breadcrumb' }),
    getTranslations({ locale, namespace: 'home.work' }),
    getTranslations({ locale, namespace: 'showcase' }),
    getTranslations({ locale, namespace: 'caseStudy' }),
  ])
  const caseProjects = tWork.raw('projects') as CaseProject[]
  const projects = tHome.raw('projects') as WorkProject[]
  const en = locale === 'en'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: tPage('metaTitle'),
    description: tPage('metaDesc'),
    url: localizedUrl(locale, '/work'),
    hasPart: caseStudyPages.map((c) => ({
      '@type': 'CreativeWork',
      name: caseProjects[c.projectIndex].title,
      url: localizedUrl(locale, `/work/${c.slug}`),
    })),
  }

  return (
    <div className="ti-home">
      <WorkEffects />
      <JsonLdScript data={jsonLd} />

      <Section tone="light" spine={false} labelledBy="work-title" className="wk-hero">
        <Image className="orn orn-cubes-r" src={cubes} alt="" aria-hidden="true" />
        <div className="wrap">
          <div className="wk-crumbs">
            <Breadcrumbs locale={locale} ariaLabel={tCrumb('aria')} items={[{ name: tCrumb('home'), path: '' }, { name: tCrumb('work') }]} />
          </div>
          <p className="eyebrow"><span className="via" aria-hidden="true" />{tWork('label')}</p>
          <h1 id="work-title">{tWork('title')}</h1>
          <p className="lead">{tPage('intro')}</p>
        </div>
      </Section>

      <Section id="cases" spine={false} labelledBy="cases-title" className="work wk-cases">
        <div className="wrap">
          <h2 id="cases-title" className="sr-only">{tHome('title')}</h2>
          <ul className="wk-list">
            {projects.map((p, i) => {
              const m = WORK_META[i]
              const site = m.site ?? p.url!
              return (
                <li key={p.title} className="reveal">
                  <GlassCard light className="project case">
                    <figure className="project-stage">
                      <Image
                        className="shot"
                        src={en ? m.shotEn : m.shot}
                        alt={en && m.esOnly ? p.alt + '.' + tPage('esSiteNote') : p.alt}
                        quality={85}
                        priority={i === 0}
                        sizes="(max-width: 900px) calc(100vw - 104px), (max-width: 1100px) 45vw, 640px"
                      />
                      {m.tablet && <Image className="float" src={en ? m.tabletEn! : m.tablet} alt={p.altTablet ?? ''} quality={85} sizes="(max-width: 900px) 45vw, 300px" />}
                    </figure>
                    <div className="project-body">
                      <span className="tag">{p.tag}</span>
                      <h2>{p.title}</h2>
                      <p className="res">{p.res}</p>
                      <p>{p.desc}</p>
                      <div className="project-links">
                        {m.slug && (
                          <ArrowLink href={pathFor(locale, `/work/${m.slug}`)} event="work-open" data={{ project: p.title, kind: 'case' }} sr={tHome('caseSr', { name: p.title })}>
                            {tShow('viewCase')}
                          </ArrowLink>
                        )}
                        <ExternalLink href={site} event="work-open" data={{ project: p.title, kind: 'site' }} sr={tHome('visitSr', { name: p.title })}>
                          {tHome('visit')}
                        </ExternalLink>
                      </div>
                    </div>
                  </GlassCard>
                </li>
              )
            })}
          </ul>

          <div className="soon wk-soon reveal">
            <div>
              <span className="tag">{tHome('soon.tag')}</span>
              <h2>{tHome('soon.title')}</h2>
            </div>
            <div>
              <p>{tHome('soon.desc')}</p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="blue" spine={false} labelledBy="work-cta-title" className="wk-cta">
        <div className="wrap reveal">
          <h2 id="work-cta-title">{tCase('ctaTitle')}</h2>
          <TrackLink className="button" href={pathFor(locale, '/') + '#contact'} event="cta-click" data={{ placement: 'work', target: 'contact' }}>
            {tCase('ctaButton')}
          </TrackLink>
        </div>
      </Section>
    </div>
  )
}
