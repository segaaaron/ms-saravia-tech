import type { Metadata } from 'next'
import { Fraunces, Figtree, IBM_Plex_Mono } from 'next/font/google'
import BrasaPanelClient from './BrasaPanelClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'BRASA · Panel operativo — Demo' : 'BRASA · Operations panel — Demo',
    description: es ? 'Panel del personal del restaurante: pedidos, cocina, barra, caja y finanzas en un solo lugar.' : 'Restaurant staff panel: orders, kitchen, bar, cash and finances in one place.',
    robots: { index: false, follow: false },
  }
}

const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--f-fraunces', display: 'swap' })
const figtree = Figtree({ subsets: ['latin'], variable: '--f-figtree', display: 'swap' })
const plex = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-plex', display: 'swap' })

export default async function BrasaPanelPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${fraunces.variable} ${figtree.variable} ${plex.variable}`}><BrasaPanelClient lang={lang} /></div>
}
