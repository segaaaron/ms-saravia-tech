import Image from 'next/image'
import LabeledImage from './LabeledImage'
import { getLocale, getTranslations } from 'next-intl/server'
import { homeImages } from '@/assets/home/locale-images'
import cubes from '@/assets/home/orn-cubes.svg'
import { ArrowLink, Section, pathFor } from './primitives'

export default async function NearshoreBand() {
  const [t, locale] = await Promise.all([getTranslations('home.nearshore'), getLocale()])
  const points = t.raw('points') as { t: string; d: string }[]

  return (
    <Section labelledBy="near-title" className="near">
      <Image className="orn orn-cubes-r" data-s3d="drift" src={cubes} alt="" aria-hidden="true" />
      <div className="wrap">
        <div className="split">
          <div className="reveal">
            <h2 id="near-title">{t('title')}</h2>
            <p className="lead">{t('lead')}</p>
            <ArrowLink href={pathFor(locale, '/nearshore')} event="nearshore-click" data={{ placement: 'home-band' }}>{t('link')}</ArrowLink>
          </div>
          <figure className="figure reveal" style={{ '--d': 1 } as React.CSSProperties}>
            <LabeledImage data-s3d="x" pic={homeImages.nearshore} alt={t('alt')} quality={90} sizes="(max-width: 900px) 100vw, 58vw" />
          </figure>
        </div>
        <ul className="points3">
          {points.map((p, i) => (
            <li key={p.t} className="reveal" style={{ '--d': i } as React.CSSProperties}><h3>{p.t}</h3><p>{p.d}</p></li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
