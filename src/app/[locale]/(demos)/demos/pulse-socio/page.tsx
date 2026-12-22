import type { Metadata } from 'next'
import { Unbounded, Instrument_Sans, Geist_Mono } from 'next/font/google'
import PulseSocioClient from './PulseSocioClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'PULSE · App del socio de Gimnasio Norte — Demo' : 'PULSE · North Gym member app — Demo',
    description: es ? 'App del socio: reserva clases, sigue tu rutina y consulta tus pagos.' : 'Member app: book classes, follow your workout and check your payments.',
    robots: { index: false, follow: false },
  }
}

// Marca PULSE (nota 2026-12-16 §1.2): titulares, interfaz y datos vivos.
const unbounded = Unbounded({ subsets: ['latin'], weight: ['500', '700', '800'], variable: '--f-pulse-display', display: 'swap' })
const instrument = Instrument_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-pulse-ui', display: 'swap' })
const geistMono = Geist_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-pulse-mono', display: 'swap' })

export default async function PulseSocioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${unbounded.variable} ${instrument.variable} ${geistMono.variable}`}><PulseSocioClient lang={lang} /></div>
}
