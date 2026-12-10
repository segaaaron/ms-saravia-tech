import Image from 'next/image'
import LabeledImage from './LabeledImage'
import { getTranslations } from 'next-intl/server'
import { homeImages } from '@/assets/home/locale-images'
import orbits from '@/assets/home/orn-orbits.svg'
import { Section } from './primitives'

// Las cifras son de ejemplo y fijas (panel «datos ficticios»); no vienen de i18n salvo el
// separador decimal. `data-count`/`data-from`/`data-dec` los anima fx/counters.ts (una vez, al verse el panel).
export default async function Observability() {
  const t = await getTranslations('home.observability')
  const points = t.raw('points') as string[]

  return (
    <Section labelledBy="obs-title" className="obs">
      <div className="wrap split split-r">
        <div className="obs-stage reveal">
          <Image className="obs-orbits" data-s3d="spin" src={orbits} alt="" aria-hidden="true" />
          <LabeledImage className="main" data-s3d="y-" pic={homeImages.observability} alt={t('alt')} quality={90} sizes="(max-width: 900px) 100vw, 58vw" />
          <div className="obs-live" data-s3d="live">
            <p className="obs-live-h">{t('liveTitle')}</p>
            <div className="obs-live-m">
              <p className="n"><span data-count="182" data-from="940">182</span><small> ms</small></p>
              <p className="l">{t('latency')}</p>
            </div>
            <div className="obs-live-m">
              <p className="n"><span data-count="99.95" data-from="97" data-dec="2">{t('uptimeValue')}</span><small> %</small></p>
              <p className="l">{t('uptime')}</p>
            </div>
            <svg className="obs-spark" viewBox="0 0 240 56" aria-hidden="true"><path d="M0 10 L24 14 L48 9 L72 22 L96 18 L120 31 L144 28 L168 39 L192 36 L216 44 L240 42" pathLength="1" /></svg>
          </div>
        </div>
        <div className="reveal" style={{ '--d': 1 } as React.CSSProperties}>
          <h2 id="obs-title">{t('title')}</h2>
          <p className="lead">{t('lead')}</p>
          <ul className="obs-points">
            {points.map((p, i) => <li key={p}><span>{String(i + 1).padStart(2, '0')}</span>{p}</li>)}
          </ul>
        </div>
      </div>
    </Section>
  )
}
