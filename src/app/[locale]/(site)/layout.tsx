import { Space_Grotesk, Inter } from 'next/font/google'
import { getTranslations } from 'next-intl/server'
import { Toaster } from 'sonner'
import Navbar from '@/components/nav/Navbar'
import Footer from '@/components/sections/Footer'
import JsonLd from '@/components/seo/JsonLd'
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
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0d0f14',
            border: '1px solid rgba(0,229,255,0.2)',
            color: 'white',
          },
        }}
      />
    </div>
  )
}
