import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { homeImages } from '@/assets/home/locale-images'
import TrackLink from '@/components/nav/TrackLink'
import { Section, pathFor } from './primitives'
import ContactForm from './ContactForm'

type Step = { t: string; d: string }
const CUBES = ['design', 'engineering', 'launch'] as const

// Cierre oscuro de la portada: banner con los tres módulos sobre la plataforma + copy + formulario.
// id="contact": ancla de producción (CTA «Hablemos», interiores con ?source=…#contact).
export default async function ContactSection() {
  const [t, tc, locale] = await Promise.all([getTranslations('home.contact'), getTranslations('contact'), getLocale()])
  const { platform, cubes } = homeImages(locale).contact
  const steps = t.raw('steps') as Step[]
  const trust = ['trust_llc', 'trust_nda', 'trust_senior'] as const

  return (
    <Section id="contact" tone="dark" labelledBy="closing-title" className="closing">
      <div className="wrap">
        <div className="banner banner-assembly reveal">
          <div className="banner-copy">
            <h2 id="closing-title">{tc('title')}</h2>
            <p>{tc('subtitle')}</p>
          </div>
          <figure className="assembly" data-s3d="assemble" data-end=".45" role="img" aria-label={t('cubesAria')}>
            <Image className="plat" src={platform} alt="" sizes="(max-width: 900px) 90vw, 880px" loading="lazy" />
            {cubes.map((src, i) => (
              <Image key={CUBES[i]} className={`cube c${i + 1}`} src={src} alt="" sizes="270px" loading="lazy" />
            ))}
            {/* TODO(030): rótulos en HTML; se muestran (sin `hidden`) cuando las imágenes lleguen sin texto */}
            {CUBES.map((k, i) => (
              <span key={k} className={`cube-label c${i + 1}`} aria-hidden="true" hidden>{t(`cubes.${k}`)}</span>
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
