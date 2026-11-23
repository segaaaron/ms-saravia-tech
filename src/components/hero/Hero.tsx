'use client'
import { useTranslations } from 'next-intl'
import CtaButton from '@/components/ui/CtaButton'
import { umamiAttrs } from '@/lib/analytics'
import AgentRuntimeStack from './AgentRuntimeStack'

// Dirección v3 "Plano vivo": fondo porcelain, texto ink-900 (nunca negro), un solo CTA
// índigo relleno, sin tira de cifras (el dato verificable va dentro del lead). El h1 es el
// LCP (R4): no se anima su opacidad, solo un `translateY` por CSS que arranca al parsear.
export default function Hero() {
  const t = useTranslations('hero')

  return (
    <section
      id="hero"
      // Auditoría premium 2026-11-23 (P3 § 11): a 1440×900 el hero medía 611px y la siguiente
      // sección asomaba en el primer pliegue. `min-height: 100svh` menos los 64px del nav fijo
      // (`h-16` en Navbar.tsx) + `flex`/`justify-center` para que el contenido se centre dentro
      // de ese alto en vez de quedar pegado arriba con hueco muerto debajo.
      className="relative overflow-hidden flex flex-col justify-center py-16 sm:py-20 lg:py-24"
      style={{ background: 'var(--color-porcelain)', minHeight: 'calc(100svh - 64px)' }}
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT: Copy */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <h1
              className="hero-rise hero-rise-1 font-display-xl mb-6 max-w-xl"
              style={{ fontSize: 'clamp(2.5rem, 4.6vw, 4rem)', color: 'var(--color-ink-900)' }}
            >
              {t('headline_1')} {t('headline_highlight')}
            </h1>

            <p
              className="hero-rise hero-rise-2 leading-relaxed max-w-2xl mb-8"
              style={{ fontSize: 'clamp(1.0625rem, 1.3vw, 1.25rem)', color: 'var(--color-ink-600)' }}
            >
              {t('lead')}
            </p>

            <div className="hero-rise hero-rise-3 flex flex-wrap items-center gap-6">
              <CtaButton
                href="#contact"
                dataUmami={umamiAttrs('cta-click', { placement: 'hero', target: 'contact' })}
              >
                {t('cta_primary')}
              </CtaButton>
              <a
                href="#services"
                className="inline-flex items-center text-base font-semibold hover:underline transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 rounded"
                style={{ color: 'var(--color-ink-900)' }}
                {...umamiAttrs('cta-click', { placement: 'hero', target: 'services' })}
              >
                {t('cta_secondary')}
              </a>
            </div>
          </div>

          {/* RIGHT: Agent Runtime — único elemento 3D del sitio. Campo lima a sangre (v3 § 4.2). */}
          <div className="lg:col-span-5 relative w-full flex items-center justify-center pt-4 pb-4 lg:py-0">
            <div className="w-full max-w-[380px] rounded-xl p-6" style={{ background: 'var(--color-lime-400)' }}>
              <AgentRuntimeStack
                label={{
                  trigger: t('agentStack.trigger'),
                  model: t('agentStack.model'),
                  tools: t('agentStack.tools'),
                  output: t('agentStack.output'),
                }}
                runAgainLabel={t('agentStack.runAgain')}
                ariaLabel={t('agentStack.ariaLabel')}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
