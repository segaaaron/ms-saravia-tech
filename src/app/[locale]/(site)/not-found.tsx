import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'
import wave from '@/assets/home/orn-data-wave.svg'
import NfTitle from './NfTitle'

// Ante un 404 Next resuelve la metadata con los layouts + la del not-found del segmento más profundo (resolve-metadata.js,
// errorConvention): la de [...slug]/page.tsx no cuenta. Aquí van el <title> y el robots; este robots sustituye al
// «index, follow» del layout de [locale] (queda solo «noindex, follow», más el «noindex» que Next añade siempre a un 404).
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'notFound' })
  return { title: t('title'), robots: { index: false, follow: true } }
}

// 404 con la marca del sitio (titanio + ultramarino), dentro del layout de (site): cabecera y pie reales.
export default async function SiteNotFound() {
  const [t, locale] = await Promise.all([getTranslations('notFound'), getLocale()])
  const prefix = locale === 'es' ? '/es' : ''
  return (
    <section className="ti nf">
      <NfTitle title={t('title')} />
      <Image className="nf-wave" src={wave} alt="" aria-hidden="true" />
      <div className="wrap nf-in">
        <p className="nf-n" aria-hidden="true">404</p>
        <h1>{t('title')}</h1>
        <p className="nf-b">{t('body')}</p>
        <div className="nf-ctas">
          <Link className="button" href={prefix || '/'}>{t('home')}</Link>
          <Link className="link nf-link" href={`${prefix}/estimate`}>{t('estimate')}</Link>
        </div>
      </div>
    </section>
  )
}
