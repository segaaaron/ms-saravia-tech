import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { FAQ, type Locale } from '@/content/faq'
import topography from '@/assets/home/orn-topography.svg'
import { Section } from './primitives'
import FaqList from './FaqList'

// Mismo `FAQ` que genera el JSON-LD (FaqJsonLd): lo visible y lo estructurado no pueden diferir.
export default async function FaqSection() {
  const [t, locale] = await Promise.all([getTranslations('home.faq'), getLocale()])
  const l: Locale = locale === 'es' ? 'es' : 'en'

  return (
    <Section id="faq" labelledBy="faq-title" className="faq" spine={false}>
      <Image className="orn orn-rings-l" data-s3d="spin" src={topography} alt="" aria-hidden="true" />
      <div className="wrap faq-grid">
        <div className="reveal">
          <p className="eyebrow">{t('eyebrow')}</p>
          <h2 id="faq-title">{t('title')}</h2>
        </div>
        <FaqList items={FAQ[l]} />
      </div>
    </Section>
  )
}
