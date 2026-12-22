import type { Metadata } from 'next'
import { Unbounded, Instrument_Sans, Geist_Mono } from 'next/font/google'
import { access } from 'node:fs/promises'
import { join } from 'node:path'
import PulseLoginClient, { type LoginAssets } from './PulseLoginClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'PULSE · Ingresar — Demo' : 'PULSE · Sign in — Demo',
    description: es ? 'Pantalla de acceso del ecosistema PULSE para gimnasios.' : 'Sign-in screen for the PULSE gym ecosystem.',
    robots: { index: false, follow: false },
  }
}

// Marca PULSE «Hierro y voltio» (nota 2026-12-16 §1.2): Unbounded (titulares), Instrument Sans (interfaz), Geist Mono (datos vivos).
const unbounded = Unbounded({ subsets: ['latin'], variable: '--f-unbounded', display: 'swap' })
const instrument = Instrument_Sans({ subsets: ['latin'], variable: '--f-instrument', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--f-geistmono', display: 'swap' })

// Foto del club. Se pinta solo si el archivo existe (sin 404).
const FILES = {
  photo: 'demos/pulse/pl-acceso-club.webp',
  photoM: 'demos/pulse/pl-acceso-club-m.webp',
} as const

async function findAssets(): Promise<LoginAssets> {
  const out: LoginAssets = {}
  await Promise.all((Object.keys(FILES) as (keyof typeof FILES)[]).map(async (k) => {
    try { await access(join(process.cwd(), 'public', FILES[k])); out[k] = '/' + FILES[k] } catch { /* aún no entregado */ }
  }))
  return out
}

export default async function PulseLoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  const assets = await findAssets()
  return (
    <div className={`${unbounded.variable} ${instrument.variable} ${geistMono.variable}`}>
      <PulseLoginClient lang={lang} assets={assets} />
    </div>
  )
}
