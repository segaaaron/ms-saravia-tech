import type { Metadata } from 'next'
import { Unbounded, Instrument_Sans, Geist_Mono } from 'next/font/google'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import PulseLandingClient from './PulseLandingClient'
import { ASSET_NAMES, type Avail } from './assets'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'PULSE · Software para gimnasios — Demo' : 'PULSE · Gym management software — Demo',
    description: es ? 'Software de gimnasio conectado: check-in, pagos y reservas actualizan el panel en vivo.' : 'Connected gym software: check-ins, payments and bookings update the dashboard live.',
    robots: { index: false, follow: false },
  }
}

// Tipografías de PULSE (todas OFL 1.1, verificado en google/fonts/ofl/*/METADATA.pb el 2026-12-16)
const unbounded = Unbounded({ subsets: ['latin'], weight: ['700', '800'], variable: '--f-unb', display: 'swap' })
const instrument = Instrument_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-ins', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono', display: 'swap' })

// Qué recursos existen ya en public/: el cliente solo pide los que están (sin 404; si falta, foto interina).
function availability(): Avail {
  const out = {} as Avail
  for (const n of ASSET_NAMES) out[n] = existsSync(join(process.cwd(), 'public/demos/pulse', n))
  return out
}

export default async function PulseLandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return (
    <div className={`${unbounded.variable} ${instrument.variable} ${geistMono.variable}`}>
      <PulseLandingClient lang={lang} avail={availability()} />
    </div>
  )
}
