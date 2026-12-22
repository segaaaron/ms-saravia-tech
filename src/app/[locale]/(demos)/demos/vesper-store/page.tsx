import type { Metadata } from 'next'
import { DM_Sans, Bodoni_Moda } from 'next/font/google'
import VesperStoreClient from './VesperStoreClient'
import type { DemoLang } from '../types'

const META = {
  en: { title: 'VESPER · Store — Demo', description: 'Demo of an online fashion store: catalog, build-the-look, cart, checkout with validation and dark mode.' },
  es: { title: 'VESPER · Tienda — Demo', description: 'Demo de una tienda de moda en línea: catálogo, arma el look, carrito, pago con validación y modo oscuro.' },
} as const

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const m = META[locale === 'es' ? 'es' : 'en']
  return { title: m.title, description: m.description, robots: { index: false, follow: false } }
}

const dm_sans = DM_Sans({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--f-dmsans', display: 'swap' })
const bodoni_moda = Bodoni_Moda({ subsets: ['latin'], weight: ['500','600'], style: ['normal', 'italic'], variable: '--f-bodoni', display: 'swap' })

export default async function VesperStorePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${dm_sans.variable} ${bodoni_moda.variable}`}><VesperStoreClient lang={lang} /></div>
}
