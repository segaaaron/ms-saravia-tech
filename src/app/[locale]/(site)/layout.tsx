import { Space_Grotesk, Inter } from 'next/font/google'
import { getTranslations } from 'next-intl/server'
import LocaleSuggest from '@/components/nav/LocaleSuggest'
import Navbar from '@/components/nav/Navbar'
import Footer from '@/components/sections/Footer'
import JsonLd from '@/components/seo/JsonLd'
import EnterEffects from '@/components/home/EnterEffects'
import './chrome.css'

// Chrome del SITIO de marketing. Es un layout de segmento (NO renderiza <html>/<body>: eso vive
// en el root [locale]/layout.tsx, que además ya monta el NextIntlClientProvider compartido por
// (site) y (demos)). Las demos tienen su propio chrome en (demos).
// Fuentes del diseño Titanio (Space Grotesk + Inter) solo para (site); Mona Sans sigue en el
// root para las interiores.
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], weight: ['500', '600', '700'], variable: '--font-space', display: 'swap', preload: false })
const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap', preload: false })

export default async function SiteLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'nav' })
  return (
    <div className={`${spaceGrotesk.variable} ${inter.variable}`}>
      <JsonLd locale={locale} />
      <a className="ti-skip" href="#main">{t('skip')}</a>
      <Navbar />
      {locale === 'en' && <LocaleSuggest />}
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <EnterEffects />
      <Footer />
    </div>
  )
}
