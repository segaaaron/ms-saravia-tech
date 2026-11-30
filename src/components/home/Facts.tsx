import { getTranslations } from 'next-intl/server'

// Nombres de producto: no se traducen.
const TECH: string[][] = [
  ['Swift', 'SwiftUI', 'UIKit', 'Combine', 'RxSwift', 'Core Data', 'Kotlin', 'Java', 'Jetpack Compose', 'React Native', 'Expo', 'Flutter', 'Ionic'],
  ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
  ['Node.js', 'Python', 'PostgreSQL', 'Redis', 'GraphQL', 'Prisma', 'Firebase', 'Stripe'],
  ['OpenAI', 'Claude', 'LangChain'],
  ['XCTest', 'Vitest', 'Playwright', 'GitHub Actions', 'Fastlane', 'TestFlight', 'Docker', 'Kubernetes', 'Terraform', 'AWS'],
]

export default async function Facts() {
  const t = await getTranslations('home.facts')
  const stats = t.raw('stats') as { n: string; l: string }[]
  const groups = t.raw('groups') as string[]

  return (
    <section className="ti facts" aria-label={t('aria')}>
      <div className="wrap">
        <div className="stats reveal">
          {stats.map((s) => (
            <div key={s.l}><p className="stat-n">{s.n}</p><p className="stat-l">{s.l}</p></div>
          ))}
        </div>
        <div className="tech reveal">
          <div className="tech-head">
            <p className="eyebrow">{t('techEyebrow')}</p>
            <p className="tech-sub">{t('techSub')}</p>
          </div>
          <div className="tech-grid">
            {TECH.map((items, i) => (
              <div key={groups[i]} className="tech-g" data-tilt="">
                <p className="tech-k"><span>{String(i + 1).padStart(2, '0')}</span>{groups[i]}</p>
                <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
