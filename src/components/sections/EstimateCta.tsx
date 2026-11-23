'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
import CtaButton from '@/components/ui/CtaButton'
import { fadeInUp } from '@/lib/motion'
import { umamiAttrs } from '@/lib/analytics'

// Card compacta en la home que invita a cotizar → lleva a la página /estimate.
// v3 § 4.7: campo `sun-400` a sangre (corrige la banda lavanda de v2, prohibida por
// taste-skill) + tarjeta blanca centrada con sombra, no un bloque de un solo color plano.
export default function EstimateCta() {
  const t = useTranslations('estimateCta')
  const locale = useLocale()
  const href = `${locale === 'es' ? '/es' : ''}/estimate`

  return (
    <section className="relative py-16 lg:py-20" style={{ background: 'var(--color-sun-400)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="rounded-lg p-8 sm:p-10 lg:p-14"
          style={{ background: 'var(--color-white)', boxShadow: '0 20px 40px -16px rgb(27 25 64 / 0.2)' }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <h2
                className="font-display-l text-3xl sm:text-4xl"
                style={{ color: 'var(--color-ink-900)' }}
              >
                {t('title')}
              </h2>
              <p className="text-lg" style={{ color: 'var(--color-ink-600)' }}>
                {t('subtitle')}
              </p>
            </div>
            <div className="flex lg:justify-end">
              <CtaButton
                href={href}
                size="lg"
                dataUmami={umamiAttrs('cta-click', { placement: 'estimate-cta', target: 'estimate' })}
              >
                {t('button')}
              </CtaButton>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  )
}
