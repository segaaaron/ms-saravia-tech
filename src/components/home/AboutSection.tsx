import Image from 'next/image'
import LabeledImage from './LabeledImage'
import { getTranslations } from 'next-intl/server'
import { homeImages } from '@/assets/home/locale-images'
import angles from '@/assets/home/orn-angles.svg'
import { Section } from './primitives'

type Stat = { value: number; label: string; suffix: string }

// Textos de `about.*` (los mismos que las interiores); solo el alt es nuevo.
export default async function AboutSection() {
  const [t, th] = await Promise.all([getTranslations('about'), getTranslations('home.about')])
  const stats = (t.raw('stats') as Stat[]).slice(1, 3) // productos en producción, 100 % seniors

  return (
    <Section id="about" labelledBy="about-title" className="about">
      <Image className="orn orn-about" data-s3d="drift" src={angles} alt="" aria-hidden="true" />
      <div className="wrap split split-r">
        <div className="reveal">
          <p className="eyebrow"><span className="via" aria-hidden="true" />{t('label')}</p>
          <h2 id="about-title">{t('title')}</h2>
          <p className="lead">{t('subtitle')}</p>
          <p className="about-body">{t('body')}</p>
          <div className="stats about-stats">
            {stats.map((s) => (
              <div key={s.label}><p className="stat-n">{s.value}{s.suffix}</p><p className="stat-l">{s.label}</p></div>
            ))}
          </div>
          <p className="about-hl"><strong>{t('highlightLabel')}</strong>{t('highlight')}</p>
        </div>
        <figure className="figure reveal" style={{ '--d': 1 } as React.CSSProperties}>
          <LabeledImage data-s3d="y-" pic={homeImages.about} alt={th('alt')} quality={90} sizes="(max-width: 900px) 100vw, 40vw" />
        </figure>
      </div>
    </Section>
  )
}
