import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { postsByDate, readingMinutes, type Locale } from '@/content/blog'
import { serviceSlugs } from '@/content/seo'
import { buildAlternates, buildOpenGraph, localizedUrl } from '@/lib/seo'
import Breadcrumbs from '@/components/seo/Breadcrumbs'
import JsonLdScript from '@/components/seo/JsonLdScript'
import BlogCard from '@/components/blog/BlogCard'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'blogPage' })
  const title = t('metaTitle')
  const description = t('metaDesc')
  return {
    title,
    description,
    alternates: buildAlternates(locale, '/blog'),
    openGraph: buildOpenGraph(locale, '/blog', title, description),
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function BlogHubPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const loc = (locale === 'es' ? 'es' : 'en') as Locale
  const t = await getTranslations({ locale, namespace: 'blogPage' })
  const tCrumb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const tSvc = await getTranslations({ locale, namespace: 'services' })
  const serviceItems = tSvc.raw('items') as { title: string }[]
  const posts = postsByDate()
  const blogBase = locale === 'es' ? '/es/blog' : '/blog'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: t('metaTitle'),
    description: t('metaDesc'),
    url: localizedUrl(locale, '/blog'),
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p[loc].title,
      datePublished: p.date,
      url: localizedUrl(locale, `/blog/${p.slug}`),
    })),
  }

  return (
    <>
      <JsonLdScript data={jsonLd} />
      <Breadcrumbs
        locale={locale}
        ariaLabel={tCrumb('aria')}
        items={[{ name: tCrumb('home'), path: '' }, { name: t('title') }]}
      />

      <div className="blog-hub mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pb-24 pt-4" style={{ background: 'var(--color-porcelain)' }}>
        <header className="max-w-2xl space-y-4">
          <h1 className="font-display-l text-4xl sm:text-5xl" style={{ color: 'var(--color-ink-900)' }}>
            {t('title')}
          </h1>
          <p className="text-lg" style={{ color: 'var(--color-ink-600)' }}>{t('intro')}</p>
        </header>

        {/* Índice tipográfico agrupado por servicio (v3 § 4 "/blog"), sin filtro interactivo
            nuevo: el orden de grupos sigue el de Services.tsx (saas, mobile-apps, ai-agents,
            tech-consulting). Un clúster con 1 solo post no inventa relleno. */}
        <div className="mt-14 space-y-12">
          {serviceSlugs.map((slug, i) => {
            const group = posts.filter((p) => p.cluster === slug)
            if (group.length === 0) return null
            return (
              <section key={slug}>
                <h2 className="font-display-m text-xl pb-3 border-b" style={{ color: 'var(--color-ink-900)', borderColor: 'var(--color-line)' }}>
                  {serviceItems[i]?.title ?? slug}
                </h2>
                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  {group.map((p) => {
                    const c = p[loc]
                    return (
                      <BlogCard
                        key={p.slug}
                        href={`${blogBase}/${p.slug}`}
                        slug={p.slug}
                        cluster={p.cluster}
                        dateLabel={new Date(p.date).toLocaleDateString(loc, { year: 'numeric', month: 'short', day: 'numeric' })}
                        readingLabel={`${readingMinutes(c)} ${t('minRead')}`}
                        title={c.title}
                        excerpt={c.excerpt}
                        readMore={t('readMore')}
                      />
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>
      </div>
    </>
  )
}
