import { getTranslations } from 'next-intl/server'
import { ArrowLink, Section } from './primitives'

const ICONS = [
  <><path d="M4 7h16v10H4z" /><path d="M8 21h8M12 17v4" /></>,
  <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  <><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6" /></>,
  <><rect x="5" y="8" width="14" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01" /></>,
]

export default async function ProductComplete() {
  const t = await getTranslations('home.product')
  const checks = t.raw('checks') as string[]
  const cards = t.raw('cards') as { t: string; s: string; c: string[] }[]

  return (
    <Section tone="dark" labelledBy="prod-title" className="prod">
      <div className="wrap split">
        <div className="reveal">
          <h2 id="prod-title">{t('title')}</h2>
          <p className="lead">{t('lead')}</p>
          <ul className="checks">{checks.map((c) => <li key={c}>{c}</li>)}</ul>
          <ArrowLink href="#process" event="cta-click" data={{ placement: 'product', target: 'process' }}>{t('link')}</ArrowLink>
        </div>
        <div className="gstack reveal" style={{ '--d': 1 } as React.CSSProperties} role="img" aria-label={t('aria')}>
          <svg className="glinks" viewBox="0 0 600 520" aria-hidden="true">
            <path d="M150 120 C 300 120, 300 260, 430 250 M430 250 C 300 300, 260 380, 170 400 M170 400 C 330 420, 380 470, 450 440" fill="none" stroke="#7D97FF" strokeWidth="1.5" strokeDasharray="3 7" />
            <circle cx="150" cy="120" r="4" fill="#5B7CF2" /><circle cx="430" cy="250" r="4" fill="#5B7CF2" />
            <circle cx="170" cy="400" r="4" fill="#5B7CF2" /><circle cx="450" cy="440" r="4" fill="#5B7CF2" />
          </svg>
          <span className="gorb o1" aria-hidden="true" />
          <span className="gorb o2" aria-hidden="true" />
          {cards.map((c, i) => (
            <div key={c.t} className={`gcard g${i + 1}`} data-tilt="">
              <span className="spec" aria-hidden="true" />
              <span className="gi" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICONS[i]}</svg>
              </span>
              <p className="gt">{c.t}</p>
              <p className="gs">{c.s}</p>
              <p className="gc">{c.c.map((x) => <span key={x}>{x}</span>)}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
