import type { Metadata } from 'next'
import { Marcellus, Cormorant_Garamond } from 'next/font/google'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import AuraClient from './AuraClient'
import './aura.css'
import type { DemoLang } from '../types'

const META = {
  es: { title: 'AURA · Medicina Estética — Demo', description: 'Demostración de una clínica de medicina estética: tratamientos por capa de piel y reserva de citas.' },
  en: { title: 'AURA · Aesthetic Medicine — Demo', description: 'Demo of an aesthetic medicine clinic: treatments by skin layer and appointment booking.' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const m = META[locale === 'es' ? 'es' : 'en']
  return { title: m.title, description: m.description, robots: { index: false, follow: false } }
}

const marcellus = Marcellus({ subsets: ['latin'], weight: '400', variable: '--f-marcellus', display: 'swap' })

const corm = Cormorant_Garamond({ subsets: ['latin'], weight: '500', style: 'italic', variable: '--f-corm', display: 'swap' })

// Recursos de Blender que pueden no existir aún: la vista elige el siguiente sin pedir un 404.
const have = () => readdirSync(join(process.cwd(), 'public/demos/aura'))

export default async function AuraPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${marcellus.variable} ${corm.variable}`}><AuraClient lang={lang} have={have()} /></div>
}

