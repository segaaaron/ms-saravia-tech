import type { Metadata } from 'next'
import { Geist_Mono, Instrument_Sans, Unbounded } from 'next/font/google'
import PulseDashboardClient from './PulseDashboardClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'PULSE · Sala de control de Gimnasio Norte — Demo' : 'PULSE · North Gym control room — Demo',
    description: es ? 'Panel del gimnasio en directo: check-ins, clases, socios y cobros.' : 'Live gym dashboard: check-ins, classes, members and payments.',
    robots: { index: false, follow: false },
  }
}

const display = Unbounded({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--f-display', display: 'swap' })
const ui = Instrument_Sans({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-ui', display: 'swap' })
const mono = Geist_Mono({ subsets: ['latin'], weight: ['500'], variable: '--f-mono', display: 'swap' })

export default async function PulseDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <div className={`${display.variable} ${ui.variable} ${mono.variable}`}>
      <PulseDashboardClient lang={locale as DemoLang} />
    </div>
  )
}
