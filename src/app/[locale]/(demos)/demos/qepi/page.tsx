import type { Metadata } from 'next'
import { Archivo } from 'next/font/google'
import QepiClient from './QepiClient'
import type { DemoLang } from '../types'

const META = {
  en: { title: 'QEPI · Travel backpacks — Demo', description: 'Demo of a travel backpack store: product line, pack tester and checkout.' },
  es: { title: 'QEPI · Mochilas de viaje — Demo', description: 'Demo de una tienda de mochilas de viaje: línea de productos, probador de equipaje y pago.' },
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return { ...META[locale === 'es' ? 'es' : 'en'], robots: { index: false, follow: false } }
}

// Eje de ancho (wdth 62–125): la palabra gigante se ajusta a la caja variando el ancho, no el cuerpo.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], weight: 'variable', variable: '--font-archivo', display: 'swap' })

export default async function QepiPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  return (
    <div className={archivo.variable}>
      <QepiClient lang={locale as DemoLang} />
    </div>
  )
}
