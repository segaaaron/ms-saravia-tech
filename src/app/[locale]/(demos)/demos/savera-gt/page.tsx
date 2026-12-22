import type { Metadata } from 'next'
import { Syncopate } from 'next/font/google'
import SaveraClient from './SaveraClient'
import type { DemoLang } from '../types'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const es = locale === 'es'
  return {
    title: es ? 'SAVERA GT · Superdeportivo — Demo' : 'SAVERA GT · Supercar — Demo',
    description: es
      ? 'Demo de una página de producto de un superdeportivo: scroll cinematográfico, rueda 3D y ediciones.'
      : 'Demo of a supercar product page: cinematic scroll, 3D wheel and editions.',
    robots: { index: false, follow: false },
  }
}

const syncopate = Syncopate({ subsets: ['latin'], weight: ['400','700'], variable: '--f-syncopate', display: 'swap' })

export default async function SaveraPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const lang = locale as DemoLang
  return <div className={`${syncopate.variable}`}><SaveraClient lang={lang} /></div>
}
