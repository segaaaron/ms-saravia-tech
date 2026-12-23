import TrackLink from '@/components/nav/TrackLink'
import { ArrowUpRight } from 'lucide-react'

// Índice tipográfico, sin portada (v3 § 4 "/blog": 5 posts no tienen foto, así ninguno queda
// "vacío" frente a los que sí). Punto del color del clúster (mapeo por servicio, igual
// que Services.tsx/Work.tsx: saas → sky, mobile-apps → coral, ai-agents → lime,
// tech-consulting → sun), título + 1 línea + fecha.
const CLUSTER_COLOR: Record<string, string> = {
  saas: 'var(--color-sky-400)',
  'mobile-apps': 'var(--color-coral-500)',
  'ai-agents': 'var(--color-lime-400)',
  'tech-consulting': 'var(--color-sun-400)',
}

export default function BlogCard({
  href, slug, cluster, dateLabel, readingLabel, title, excerpt, readMore,
}: {
  href: string
  slug: string
  cluster: string
  dateLabel: string
  readingLabel: string
  title: string
  excerpt: string
  readMore: string
}) {
  const barColor = CLUSTER_COLOR[cluster] ?? 'var(--color-ink-400)'

  return (
    <TrackLink
      href={href}
      className="in-card group flex p-5 transition-transform duration-[160ms] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      event="blog-open"
      data={{ slug, placement: 'blog-hub' }}
    >
      <div className="flex-1">
        <div className="flex items-center gap-2.5 text-[12px]" style={{ color: 'var(--color-ink-600)' }}>
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: barColor }} />
          <span>{dateLabel}</span>
          <span aria-hidden>·</span>
          <span>{readingLabel}</span>
        </div>
        <h3 className="mt-1.5 font-display-m text-lg" style={{ color: 'var(--color-ink-900)' }}>{title}</h3>
        <p className="mt-1.5 text-sm leading-[1.6]" style={{ color: 'var(--color-ink-600)' }}>{excerpt}</p>
        <span
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
          style={{ color: 'var(--color-indigo-700)' }}
        >
          {readMore}
          <ArrowUpRight size={13} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </TrackLink>
  )
}
