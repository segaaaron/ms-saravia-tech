'use client'

import { useReportWebVitals } from 'next/web-vitals'
import { track } from '@/lib/analytics'

// Web Vitals reales de usuarios → Umami. Solo los tres Core: LCP, CLS, INP.
// `track` ya es no-op si Umami no cargó (dev, bloqueadores), así que no rompe nada.
const CORE = new Set(['LCP', 'CLS', 'INP'])

export default function WebVitals() {
  useReportWebVitals((m) => {
    if (!CORE.has(m.name)) return
    track('web-vital', {
      name: m.name,
      value: m.name === 'CLS' ? Math.round(m.value * 1000) / 1000 : Math.round(m.value),
      rating: m.rating,
      path: location.pathname,
    })
  })
  return null
}
