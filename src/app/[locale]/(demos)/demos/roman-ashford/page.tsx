import type { Metadata } from 'next'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { Libre_Caslon_Display, Libre_Caslon_Text, Libre_Franklin } from 'next/font/google'
import RomanClient from './RomanClient'
import type { DemoLang } from '../types'

const META: Record<DemoLang, { title: string; description: string }> = {
  en: { title: 'Román & Ashford · Attorneys at Law — Demo', description: 'Demo website for a full-service law firm: practice areas, process, attorneys and consultation request.' },
  es: { title: 'Román & Ashford · Abogados — Demo', description: 'Sitio de demostración de una firma de abogados de servicio integral: áreas de práctica, proceso, abogados y solicitud de consulta.' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const m = META[locale === 'es' ? 'es' : 'en']
  return { ...m, robots: { index: false, follow: false } }
}

// Libre Caslon Display solo trae el redondo (400): la cursiva de acento sale de Libre Caslon Text (italic 400).
const caslon = Libre_Caslon_Display({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--f-caslon', display: 'swap' })
const caslonText = Libre_Caslon_Text({ subsets: ['latin', 'latin-ext'], weight: ['400'], style: ['italic'], variable: '--f-caslon-i', display: 'swap' })
const franklin = Libre_Franklin({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--f-franklin', display: 'swap' })

// Recursos de Blender que aún pueden no existir (ra-hoja-2/3, secuencia del sello, ra-fachada, ra-mapa): se cablean por nombre
// y solo se usan si el archivo está en public/ (sin 404); si faltan, la hoja y el sello estático ya existentes.
const PUB = join(process.cwd(), 'public/demos/roman-ashford')
const has = (f: string) => existsSync(join(PUB, f))

export default async function RomanAshfordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  const sheets = ['ra-hoja.webp', ...[2, 3].map((n) => (has(`ra-hoja-${n}.webp`) ? `ra-hoja-${n}.webp` : 'ra-hoja.webp'))]
  const sealFrames = Array.from({ length: 12 }, (_, i) => `ra-sello-${String(i).padStart(2, '0')}.webp`).every(has) ? 12 : 0
  return <div className={`${caslon.variable} ${caslonText.variable} ${franklin.variable}`}><RomanClient lang={lang} sheets={sheets} sealFrames={sealFrames} fachada={has('ra-fachada.webp') ? 'ra-fachada.webp' : ''} mapa={has('ra-mapa.webp')} /></div>
}
