import type { Metadata } from 'next'
import { Fraunces, Figtree, IBM_Plex_Mono } from 'next/font/google'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import BrasaClient from './BrasaClient'
import type { DemoLang } from '../types'

const META: Record<string, { title: string; description: string }> = {
  es: { title: 'BRASA · Parrilla de fuego — Demo', description: 'Demo de restaurante de parrilla: reserva de mesa, carta, pedido y pago con QR.' },
  en: { title: 'BRASA · Fire Grill — Demo', description: 'Grill restaurant demo: table booking, menu, ordering and QR payment.' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const m = META[locale] ?? META.en
  return { title: m.title, description: m.description, robots: { index: false, follow: false } }
}

// Fraunces (titulares, eje SOFT 50 por CSS), Figtree (interfaz) y IBM Plex Mono (comandas, horas y precios del ticket). Decisión §0 de la nota 2026-12-16.
const fraunces = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['SOFT', 'opsz'], variable: '--f-fraunces', display: 'swap' })
const figtree = Figtree({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--f-figtree', display: 'swap' })
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--f-plex', display: 'swap' })

// Recursos de Blender (§7) que pueden no existir todavía: se comprueba el archivo y la vista cae al estado sin 404.
const PUB = join(process.cwd(), 'public/demos/brasa')
const has = (f: string) => existsSync(join(PUB, f))
export type BrasaAssets = { coctelera: boolean; reservado: boolean; rielD: boolean; rielM: boolean; pagado: boolean; barra: boolean; viva: boolean; vivaFrames: boolean }
const assets = (): BrasaAssets => ({
  coctelera: has('3d/br-coctelera.glb') && has('3d/br-bar-estudio.hdr'),
  reservado: has('3d/br-reservado-00.webp') && has('3d/br-reservado-15.webp'),
  rielD: has('3d/br-riel-d.webp'), rielM: has('3d/br-riel-m.webp'),
  pagado: has('3d/br-pagado.webp'),
  barra: has('br-bar-barra-d.webp'),
  viva: has('3d/br-parrilla-viva.glb') && has('3d/br-parrilla-estudio.hdr') && has('3d/br-parrilla-viva.json'),
  vivaFrames: has('3d/br-parrilla-00.webp') && has('3d/br-parrilla-15.webp'),
})

export default async function BrasaPage({ params }: { params: Promise<{ locale: string }> }) {
  // Precios siempre en USD (sin moneda local ni geo por país).
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${fraunces.variable} ${figtree.variable} ${plexMono.variable}`}><BrasaClient lang={lang} assets={assets()} /></div>
}
