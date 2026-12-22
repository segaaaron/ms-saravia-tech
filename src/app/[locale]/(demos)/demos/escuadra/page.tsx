import type { Metadata } from 'next'
import { Saira_Stencil_One, Sofia_Sans_Extra_Condensed, Sofia_Sans, JetBrains_Mono } from 'next/font/google'
import EscuadraClient from './EscuadraClient'
import type { DemoLang } from '../types'

const META = {
  en: { title: 'ESCUADRA · Hardware store — Demo', description: 'Demo of a hardware store site: tools board, project kits and in-store pickup.' },
  es: { title: 'ESCUADRA · Ferretería — Demo', description: 'Demo de una ferretería: tablero de herramientas, kits por proyecto y recogida en tienda.' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { ...META[locale === 'es' ? 'es' : 'en'], robots: { index: false, follow: false } }
}

const stencil = Saira_Stencil_One({ weight: '400', subsets: ['latin'], variable: '--esc-stencil', display: 'swap' })
const cond = Sofia_Sans_Extra_Condensed({ weight: ['800', '900'], subsets: ['latin'], variable: '--esc-cond', display: 'swap' })
const sans = Sofia_Sans({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--esc-sans', display: 'swap' })
const mono = JetBrains_Mono({ weight: '500', subsets: ['latin'], variable: '--esc-mono', display: 'swap' })

export default async function EscuadraPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return (
    <div className={`${stencil.variable} ${cond.variable} ${sans.variable} ${mono.variable}`}>
      <EscuadraClient lang={lang} />
    </div>
  )
}
