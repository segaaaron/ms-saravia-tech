'use client'
import Link from 'next/link'
import type { ComponentProps } from 'react'
import { track, type MssEvent, type UmamiEventData } from '@/lib/analytics'

// Link interno con evento Umami por onClick. NO usar umamiAttrs en enlaces internos: el tracker
// de Umami intercepta el clic en `data-umami-event`, hace preventDefault y navega con
// location.href → navegación completa en vez de soft-nav (medido 30-11 con Playwright).
export default function TrackLink({
  event,
  data,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { event: MssEvent; data?: UmamiEventData }) {
  return (
    <Link
      {...props}
      onClick={(e) => {
        track(event, data)
        onClick?.(e)
      }}
    />
  )
}
