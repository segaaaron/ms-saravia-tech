import type { Metadata } from 'next'
import { DM_Sans, Bodoni_Moda } from 'next/font/google'
import VesperDashboardClient from './VesperDashboardClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'VESPER · Panel de e-commerce — Demo' : 'VESPER · E-commerce dashboard — Demo',
    description: es ? 'Panel de rendimiento de la tienda con KPI, gráficas y rangos de fechas.' : 'Store performance dashboard with KPIs, charts and date ranges.',
    robots: { index: false, follow: false },
  }
}

const dm_sans = DM_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--f-dmsans', display: 'swap' })
const bodoni_moda = Bodoni_Moda({ subsets: ['latin'], weight: ['500','600'], style: ['normal', 'italic'], variable: '--f-bodoni', display: 'swap' })

export default async function VesperDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${dm_sans.variable} ${bodoni_moda.variable}`}><VesperDashboardClient lang={lang} /></div>
}
