import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import CtaButton from '@/components/ui/CtaButton'
import { getPost, readingMinutes, type Locale } from '@/content/blog'
import { getServicePage } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import { umamiAttrs } from '@/lib/analytics'
import TrackLink from '@/components/nav/TrackLink'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'
import PostBody from '@/components/blog/PostBody'

// Color del clúster (mismo mapeo que BlogCard/Services/Work): banda fina de cabecera, única
// excepción a "nunca tinte -100 como superficie general" (v3 § 1.3.3): es banda de servicio
// relacionado, regla explícita (spec § 7 "/blog/[slug]").
const CLUSTER_COLOR: Record<string, string> = {
  saas: 'var(--color-sky-400)',
  'mobile-apps': 'var(--color-coral-500)',
  'ai-agents': 'var(--color-lime-400)',
  'tech-consulting': 'var(--color-sun-400)',
}
const CLUSTER_TINT: Record<string, string> = {
  saas: 'var(--color-sky-100)',
  'mobile-apps': 'var(--color-coral-100)',
  'ai-agents': 'var(--color-lime-100)',
  'tech-consulting': 'var(--color-sun-100)',
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}): Promise<Metadata> {
  const { locale, slug } = await params
  const post = getPost(slug)
  if (!post) return {}
  const loc = (locale === 'es' ? 'es' : 'en') as Locale
  const { title, excerpt } = post[loc]
  const path = `/blog/${slug}`
  return {
    title: `${title} | MS Tech Stack`,
    description: excerpt,
    alternates: buildAlternates(locale, path),
    openGraph: { ...buildOpenGraph(locale, path, title, excerpt), type: 'article' },
    twitter: { card: 'summary_large_image', title, description: excerpt },
  }
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const post = getPost(slug)
  if (!post) notFound()
  const loc = (locale === 'es' ? 'es' : 'en') as Locale
  const c = post[loc]

  const t = await getTranslations({ locale, namespace: 'blogPage' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const tSvc = await getTranslations({ locale, namespace: 'services' })
  const service = getServicePage(post.cluster)
  const serviceItems = tSvc.raw('items') as { title: string }[]
  const blogBase = locale === 'es' ? '/es/blog' : '/blog'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: c.title,
    description: c.excerpt,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    inLanguage: loc,
    url: localizedUrl(locale, `/blog/${slug}`),
    mainEntityOfPage: localizedUrl(locale, `/blog/${slug}`),
    author: { '@type': 'Organization', name: 'MS TECH STACK LLC', url: localizedUrl('en') },
    publisher: {
      '@type': 'Organization',
      name: 'MS TECH STACK LLC',
      logo: { '@type': 'ImageObject', url: `${localizedUrl('en')}/icon.png` },
    },
  }

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[
          { name: tCrumb('home'), path: '' },
          { name: t('title'), path: '/blog' },
          { name: c.title },
        ]}
      />

      {/* Banda fina de cabecera con el color del clúster — única excepción al tinte -100 como
          superficie (v3 § 1.3.3), porque es la banda de servicio de este post. */}
      <div className="h-1.5 w-full" style={{ background: CLUSTER_COLOR[post.cluster] ?? 'var(--color-line)' }} aria-hidden />

      <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pb-24 pt-10" style={{ background: 'var(--color-porcelain)' }}>
        <header className="space-y-5">
          <div className="flex items-center gap-3 text-[13px]" style={{ color: 'var(--color-ink-600)' }}>
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            <span aria-hidden>·</span>
            <span>{readingMinutes(c)} {t('minRead')}</span>
          </div>
          <h1 className="font-display-l text-4xl sm:text-[44px] leading-[1.1]" style={{ color: 'var(--color-ink-900)' }}>
            {c.title}
          </h1>
          <p className="text-lg leading-[1.7]" style={{ color: 'var(--color-ink-600)' }}>{c.excerpt}</p>
        </header>

        {/* Columna de lectura 65ch (spec § 7 "/blog/[slug]") */}
        <div className="max-w-[65ch]">
          <PostBody body={c.body} />
        </div>

        {/* CTA hacia el service pillar relacionado (internal linking + funnel). Bloque de
            servicio relacionado con su color en tinte -100 (banda de cabecera de su servicio). */}
        <section
          className="mt-16 overflow-hidden rounded-lg border p-8"
          style={{ borderColor: 'var(--color-line)', background: service ? CLUSTER_TINT[service.slug] : 'var(--color-white)' }}
        >
          <h2 className="font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>{t('ctaTitle')}</h2>
          {service && (
            <p className="mt-2 text-sm" style={{ color: 'var(--color-ink-600)' }}>
              {t('relatedServiceLabel')}:{' '}
              <TrackLink
                href={locale === 'es' ? `/es/services/${service.slug}` : `/services/${service.slug}`}
                className="font-semibold underline underline-offset-4 transition-colors"
                style={{ color: 'var(--color-indigo-700)' }}
                event="blog-service" data={{ slug, service: service.slug }}
              >
                {serviceItems[service.itemIndex].title}
              </TrackLink>
            </p>
          )}
          {post.spotlight === 'nearshore' && (
            <p className="mt-2 text-sm" style={{ color: 'var(--color-ink-600)' }}>
              <TrackLink
                href={locale === 'es' ? '/es/nearshore' : '/nearshore'}
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 transition-colors"
                style={{ color: 'var(--color-indigo-700)' }}
                event="blog-nearshore" data={{ slug }}
              >
                {t('spotlightNearshore')}
                <ArrowUpRight size={13} />
              </TrackLink>
            </p>
          )}
          <CtaButton href={locale === 'es' ? '/es#contact' : '/#contact'} size="lg" className="mt-6" dataUmami={umamiAttrs('blog-cta', { slug, target: 'contact' })}>
            {t('ctaButton')}
          </CtaButton>
        </section>

        <Link href={blogBase} className="relative before:absolute before:inset-x-0 before:-inset-y-3 before:content-[''] mt-10 inline-flex items-center gap-1.5 text-sm transition-colors hover:underline" style={{ color: 'var(--color-ink-600)' }}>
          <ArrowLeft size={14} />
          {t('backToBlog')}
        </Link>

        {/* Ver el servicio en acción (si el pillar tiene demos) */}
        {service && service.relatedDemos.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-3">
            {service.relatedDemos.slice(0, 3).map((d) => (
              <TrackLink
                key={d}
                href={`${locale === 'es' ? '/es' : ''}/demos/${d}`}
                className="group relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{ borderColor: 'var(--color-line)', color: 'var(--color-ink-600)' }}
                event="demo-open" data={{ demo: d, placement: 'blog' }}
              >
                {d}
                <ArrowUpRight size={12} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </TrackLink>
            ))}
          </div>
        )}
      </article>
    </>
  )
}
