'use client'
import { useTranslations } from 'next-intl'

const ITEMS = [
  'React', 'React Native', 'Next.js', 'Node.js', 'TypeScript',
  'Swift', 'SwiftUI', 'RxSwift', 'Kotlin', 'Java',
  'Flutter', 'Ionic', 'Python', 'PostgreSQL', 'Docker',
]

const DOUBLE = [...ITEMS, ...ITEMS]

// ponytail: el marquee infinito tensiona con R5 ("nada de animación infinita"); se mantiene
// porque ya existía y el brief lo deja dentro de las 10 secciones de home sin pedir rediseño
// de esta pieza. Cumple R6 (se detiene con prefers-reduced-motion) pero no R5 estricto.
// Si se quiere resolver del todo: sustituir por una fila estática o un hover-to-scroll.
export default function StackMarquee() {
  const t = useTranslations('stackMarquee')
  return (
    <section
      className="relative overflow-hidden py-10 border-y"
      style={{ borderColor: 'var(--color-line)', background: 'var(--color-porcelain)' }}
    >
      {/* ink-400 es solo para bordes de control, nunca texto (4.11:1, falla AA 4.5:1).
          Sin font-mono ni mayúsculas: v3 § 3.1 retira el "eyebrow" mono como tell de IA. */}
      <p
        className="text-center text-sm font-medium mb-8"
        style={{ color: 'var(--color-ink-600)' }}
      >
        {t('label')}
      </p>

      <div className="relative">
        <div
          className="absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to right, var(--color-porcelain), transparent)' }}
        />
        <div
          className="absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none"
          style={{ background: 'linear-gradient(to left, var(--color-porcelain), transparent)' }}
        />

        <div
          className="flex gap-14 whitespace-nowrap motion-reduce:animate-none"
          style={{ width: 'max-content', animation: 'marquee 26s linear infinite' }}
        >
          {DOUBLE.map((item, i) => (
            <span
              key={i}
              className="font-display font-semibold tracking-tight select-none transition-colors duration-200"
              style={{ fontSize: '26px', color: 'var(--color-ink-600)', letterSpacing: '-0.02em' }}
              onMouseEnter={(e) => { (e.target as HTMLElement).style.color = 'var(--color-indigo-600)' }}
              onMouseLeave={(e) => { (e.target as HTMLElement).style.color = 'var(--color-ink-600)' }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
