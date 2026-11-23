'use client'
import { m } from 'framer-motion'
import { useLocale } from 'next-intl'
import { Plus } from 'lucide-react'
import { fadeInUp, staggerContainer } from '@/lib/motion'
import { FAQ, type Locale } from '@/content/faq'
import { track } from '@/lib/analytics'

// `<details>`/`<summary>` nativos: acordeón accesible y sin JS propio (ladder: plataforma
// antes que un botón + aria-expanded a mano, como hacía la maqueta de Stitch).
export default function Faq() {
  const locale = useLocale()
  const l: Locale = locale === 'es' ? 'es' : 'en'
  const items = FAQ[l]
  const heading = l === 'es' ? 'Preguntas frecuentes' : 'Frequently asked questions'

  return (
    <section id="faq" className="relative py-20 lg:py-28 border-y" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <m.h2
            variants={fadeInUp}
            className="font-display font-extrabold tracking-tight text-3xl sm:text-4xl"
            style={{ color: 'var(--color-ink-900)' }}
          >
            {heading}
          </m.h2>
        </m.div>

        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="space-y-4"
        >
          {items.map((item, i) => (
            <m.details
              key={item.q}
              variants={fadeInUp}
              onToggle={(e) => {
                if ((e.target as HTMLDetailsElement).open) track('faq-open', { index: i })
              }}
              className="group overflow-hidden rounded-2xl border"
              style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
            >
              <summary
                className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-display font-bold text-lg [&::-webkit-details-marker]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ color: 'var(--color-ink-900)' }}
              >
                <span>{item.q}</span>
                <Plus
                  size={20}
                  strokeWidth={1.8}
                  className="shrink-0 transition-transform duration-300 group-open:rotate-45"
                  style={{ color: 'var(--color-indigo-600)' }}
                />
              </summary>
              <div className="px-6 pb-5 text-[15px] leading-relaxed" style={{ color: 'var(--color-ink-600)' }}>
                {item.a}
              </div>
            </m.details>
          ))}
        </m.div>
      </div>
    </section>
  )
}
