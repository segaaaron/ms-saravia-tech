import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import TrackLink from '@/components/nav/TrackLink'
import { homeImages as img } from '@/assets/home/locale-images'
import LabeledImage from './LabeledImage'
import { Spine } from './primitives'
import wave from '@/assets/home/orn-data-wave.svg'

type Chapter = { t: string; d: string }

// Portada · hero. LCP = la plataforma (`priority`, sin opacity:0 en la animación de entrada).
// El h1 es el único de la página. `hero-scroll`/`hero-story`/`hf-x` son los ganchos del
// movimiento por scroll (F3); sin él quedan ocultos o estáticos.
export default async function Hero() {
  const t = await getTranslations('home.hero')
  const chapters = t.raw('story.chapters') as Chapter[]
  const chips = t.raw('chips') as string[]

  return (
    <div className="ti hero-scroll" data-scrub>
      <section className="hero" id="hero" aria-labelledby="hero-title">
        <Spine theme="light" origin />
        <Image className="hero-wave" src={wave} alt="" aria-hidden="true" />
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">
              {t('titleA')}
              <br />
              {t('titleB')} <span className="hl">{t('titleHl')}</span>.
            </h1>
            <p className="lead">{t('lead')}</p>
            <div className="hero-ctas">
              <TrackLink className="button" href="#contact" event="cta-click" data={{ placement: 'hero', target: 'contact' }}>
                {t('ctaPrimary')}
              </TrackLink>
              <TrackLink className="link" href="#work" event="cta-click" data={{ placement: 'hero', target: 'work' }}>
                {t('ctaSecondary')} <span aria-hidden="true">→</span>
              </TrackLink>
            </div>
            <ul className="hero-chips">
              {chips.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
        </div>
        <figure className="hero-art">
          <div className="parallax">
            <span className="pulse" aria-hidden="true" />
            <LabeledImage stageClassName="hf-intro" pic={img.hero} alt={t('alt')} priority fetchPriority="high" quality={80} sizes="(max-width: 900px) 115vw, 62vw" />
            {img.story.map((pic, i) => (
              <LabeledImage key={i} stageClassName="hf hf-x" pic={pic} aria-hidden="true" loading="lazy" sizes="72vw" />
            ))}
          </div>
        </figure>
        <div className="hero-story" aria-hidden="true">
          <p className="hs-kicker">{t('story.kicker')}</p>
          <ol className="hs-chapters">
            {chapters.map((c, i) => (
              <li key={c.t}><span className="hs-n">{String(i + 1).padStart(2, '0')}</span><p className="hs-t">{c.t}</p><p className="hs-d">{c.d}</p></li>
            ))}
          </ol>
          <ol className="hs-rail">
            {chapters.map((c) => <li key={c.t}>{c.t}</li>)}
          </ol>
        </div>
      </section>
    </div>
  )
}
