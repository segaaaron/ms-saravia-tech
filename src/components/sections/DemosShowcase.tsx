'use client'
import { m } from 'framer-motion'
import { useTranslations, useLocale } from 'next-intl'
// Link locale-aware: href sin prefijo, añade /es solo. Las demos comparten root layout con el
// sitio (grupo (demos) bajo [locale]) → soft-nav normal, sin el <a> hard-nav que había antes.
import { Link } from '@/i18n/navigation'
import Image from 'next/image'
import { Sparkles, Smartphone } from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { fadeInUp, staggerContainer } from '@/lib/motion'
import { umamiAttrs } from '@/lib/analytics'

type Item = { name: string; tag: string }

// Diseño fijo por card (slug/imagen/acento); nombre + tag vienen de i18n.
// Los thumbs son webp optimizados (~800px, <40KB) generados en public/showcase/thumbs/
// — nunca los masters de 6-8MB. Se sirven vía next/image para lazy + responsive.
// `accent` (4 hex a mano fuera de la paleta) se quitó: no se leía en ningún JSX de abajo —
// código muerto de un diseño anterior.
//
// La 1ª tarjeta ya NO es "Savera GT" (foto de stock de Unsplash sin licencia anotada, de un
// hypercar que no existe ni como cliente ni como demo propia construida — a diferencia de
// Pulse/Vesper/Aura, que sí son demos reales con su propio thumb en public/showcase/thumbs/).
// Se sustituye por un caso real del catálogo (`src/content/projects.ts`): Valhalla Resume (AI
// resume builder, color lime del servicio de agentes IA — direccion-visual.md § 4.2), elegido
// porque no pisa ninguna de las 3 categorías que ya cubren las otras tarjetas (gym SaaS /
// e-commerce / clínica de piel). Sin permiso de captura del cliente (brief § 9), así que usa el
// patrón que ya existe en el repo para un caso real sin screenshot (igual que Work.tsx): campo
// de color a sangre + nombre, nunca una foto inventada. Enlaza a su caso interno
// (`/work/valhalla-resume`), no a una ruta `/demos/*` que no existe para un cliente real.
// Auditoría premium 2026-11-23 (P2 § 10): la tarjeta Valhalla ya no es un campo lima vacío —
// el dueño autorizó capturar valhallaresume.com (ya público) el mismo día. `thumb` real, mismo
// patrón que las otras 3 tarjetas (next/image); `field`/`text` se quedan para el tag superpuesto.
const CARDS = [
  { kind: 'case', slug: 'valhalla-resume', field: 'var(--color-lime-400)', text: 'var(--color-ink-900)', thumb: '/showcase/thumbs/valhalla-resume.webp' },
  { kind: 'demo', slug: 'pulse-landing', thumb: '/showcase/thumbs/pulse-landing.webp' },
  { kind: 'demo', slug: 'vesper-store', thumb: '/showcase/thumbs/vesper-store.webp' },
  { kind: 'demo', slug: 'aura', thumb: '/showcase/thumbs/aura.webp' },
] as const

export default function DemosShowcase() {
  const t = useTranslations('showcase')
  const locale = useLocale()
  const items = t.raw('items') as Item[]

  return (
    <section id="demos" className="relative py-20 lg:py-28 border-t" style={{ background: 'var(--color-white)', borderColor: 'var(--color-line)' }}>
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="max-w-3xl mb-14 space-y-4"
        >
          <m.h2 variants={fadeInUp} className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
            {t('title')}
          </m.h2>
          <m.p variants={fadeInUp} className="text-lg" style={{ color: 'var(--color-ink-600)' }}>
            {t('subtitle')}
          </m.p>
        </m.div>

        {/* Demo cards */}
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {CARDS.map((card, i) => {
            const item = items[i]
            const isCase = card.kind === 'case'
            const href = isCase ? `/work/${card.slug}` : `/demos/${card.slug}`
            return (
              <m.div
                key={card.slug}
                variants={fadeInUp}
                className="group relative overflow-hidden rounded-lg border transition-shadow duration-300 hover:shadow-md"
                style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
              >
                <Link
                  href={href}
                  className="relative z-[2] block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--color-indigo-700)]"
                  aria-label={`${isCase ? t('viewCase') : t('open')} — ${item.name}`}
                  {...umamiAttrs(isCase ? 'work-open' : 'demo-open', isCase ? { project: item.name } : { demo: card.slug, placement: 'showcase' })}
                >
                  {isCase ? (
                    /* Captura real de valhallaresume.com (permiso del dueño, 2026-11-23) —
                       mismo tratamiento de imagen que las 3 tarjetas de demo de abajo. */
                    <div
                      className="relative flex items-end p-4"
                      style={{ height: 150 }}
                    >
                      <Image
                        src={card.thumb}
                        alt=""
                        aria-hidden
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover object-top brightness-110 contrast-[1.05] transition-transform duration-500 group-hover:scale-105"
                      />
                      <div
                        aria-hidden
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundImage: `linear-gradient(180deg, rgba(27,25,64,0) 45%, rgba(27,25,64,0.35) 100%)`,
                        }}
                      />
                      <span
                        className="relative z-[1] font-medium"
                        style={{
                          fontSize: 12,
                          color: '#FFFFFF',
                          background: 'rgba(27,25,64,0.65)',
                          borderRadius: 999,
                          padding: '4px 10px',
                        }}
                      >
                        {item.tag}
                      </span>
                    </div>
                  ) : (
                    /* Image header — next/image (lazy + responsive) debajo, overlay encima */
                    <div
                      className="relative flex items-end p-4"
                      style={{ height: 150 }}
                    >
                      <Image
                        src={card.thumb}
                        alt=""
                        aria-hidden
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover brightness-110 contrast-[1.05] transition-transform duration-500 group-hover:scale-105"
                      />
                      {/* Overlay más ligero: solo lo justo para legibilidad del tag (que tiene su
                          propio fondo). */}
                      <div
                        aria-hidden
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          backgroundImage: `linear-gradient(180deg, rgba(27,25,64,0) 45%, rgba(27,25,64,0.35) 100%)`,
                        }}
                      />
                      {/* Texto plano, sin mono/mayúsculas (v3 § 4.6 / § 3.1). */}
                      <span
                        className="relative z-[1] font-medium"
                        style={{
                          fontSize: 12,
                          color: '#FFFFFF',
                          background: 'rgba(27,25,64,0.65)',
                          borderRadius: 999,
                          padding: '4px 10px',
                        }}
                      >
                        {item.tag}
                      </span>
                    </div>
                  )}
                  {/* Body */}
                  <div className="p-5">
                    <h3 className="text-[19px] font-bold tracking-tight" style={{ color: 'var(--color-ink-900)' }}>{item.name}</h3>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors duration-200 group-hover:underline" style={{ color: 'var(--color-indigo-700)' }}>
                      {isCase ? t('viewCase') : t('open')}
                    </span>
                  </div>
                </Link>
              </m.div>
            )
          })}
        </m.div>

        {/* Marketing pitch + CTA */}
        <m.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="mt-10 relative overflow-hidden rounded-lg border"
          style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
        >
          <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <m.div variants={fadeInUp} className="space-y-5">
              <h3 className="text-2xl sm:text-[28px] font-display font-bold tracking-tight" style={{ color: 'var(--color-ink-900)' }}>
                {t('pitchTitle')}
              </h3>
              <div className="space-y-3">
                <p className="flex items-start gap-3 text-[15px] leading-[1.65]" style={{ color: 'var(--color-ink-600)' }}>
                  <Sparkles size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--color-indigo-600)' }} />
                  {t('pitch')}
                </p>
                <p className="flex items-start gap-3 text-[15px] leading-[1.65]" style={{ color: 'var(--color-ink-600)' }}>
                  <Smartphone size={18} className="mt-0.5 shrink-0" style={{ color: 'var(--color-indigo-600)' }} />
                  {t('appsPitch')}
                </p>
              </div>
            </m.div>

            <m.div variants={fadeInUp} className="flex lg:justify-end">
              <CtaButton href={locale === 'es' ? '/es/demos' : '/demos'} dataUmami={umamiAttrs('demos-all')}>{t('cta')}</CtaButton>
            </m.div>
          </div>
        </m.div>
      </div>
    </section>
  )
}
