import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { homeImages } from '@/assets/home/locale-images'
import LabeledImage from './LabeledImage'
import TrackLink from '@/components/nav/TrackLink'
import { Section, pathFor } from './primitives'
import ContactForm from './ContactForm'

type Step = { t: string; d: string }

// Cierre oscuro de la portada: banner con los tres módulos sobre la plataforma + copy + formulario.
// id="contact": ancla de producción (CTA «Hablemos», interiores con ?source=…#contact).
export default async function ContactSection() {
  const [t, tc, locale] = await Promise.all([getTranslations('home.contact'), getTranslations('contact'), getLocale()])
  const { platform, cubes } = homeImages.contact
  const steps = t.raw('steps') as Step[]
  const trust = ['trust_llc', 'trust_nda', 'trust_senior'] as const

  return (
    <Section id="contact" tone="dark" labelledBy="closing-title" className="closing">
      <svg className="tr-elbow" width="38" height="13" viewBox="0 0 38 13" aria-hidden="true" focusable="false">
        <path className="t" d="M1 0 13 12H38" />
        <path className="k" d="M1 0 13 12H38" pathLength="1" />
      </svg>
      <div className="wrap">
        <div className="banner banner-assembly reveal">
          <i className="tr-arrive" aria-hidden="true" />
          <div className="banner-copy">
            <h2 id="closing-title">{tc('title')}</h2>
            <p>{tc('subtitle')}</p>
          </div>
          <figure className="assembly" data-s3d="assemble" data-end=".45" role="img" aria-label={t('cubesAria')}>
            <Image className="plat" src={platform.src} alt="" quality={90} sizes="(max-width: 900px) 90vw, 880px" loading="lazy" />
            {cubes.map((pic, i) => (
              <LabeledImage key={i} stageClassName={`cube c${i + 1}`} pic={pic} sizes="(max-width: 620px) 110px, 270px" loading="lazy" />
            ))}
          </figure>
        </div>
        <div className="closing-grid">
          <div className="closing-copy reveal">
            <p>{t('intro')}</p>
            <h3 className="closing-sub">{t('stepsTitle')}</h3>
            <ol className="closing-steps">
              {steps.map((s) => <li key={s.t}><b>{s.t}</b><span>{s.d}</span></li>)}
            </ol>
            <h3 className="closing-sub">{tc('trust_label')}</h3>
            <ul className="closing-trust">
              {trust.map((k) => <li key={k}>{tc(k)}</li>)}
              <li>
                {tc('trust_timezone')}.{' '}
                <TrackLink className="link" href={pathFor(locale, '/nearshore')} event="nearshore-click" data={{ placement: 'contact' }}>
                  {tc('trust_timezone_link')}
                </TrackLink>
              </li>
            </ul>
          </div>
          <ContactForm />
        </div>
      </div>
    </Section>
  )
}
