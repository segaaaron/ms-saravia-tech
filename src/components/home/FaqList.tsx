'use client'
import { track } from '@/lib/analytics'
import type { FaqItem } from '@/content/faq'

// `<details>` nativos. Único JS: el evento faq-open, solo al abrir.
export default function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="faq-list reveal" style={{ '--d': 1 } as React.CSSProperties}>
      {items.map((it, i) => {
        const at = it.link ? it.a.indexOf(it.link.text) : -1
        return (
          <details key={it.q} onToggle={(e) => { if (e.currentTarget.open) track('faq-open', { index: i }) }}>
            <summary>{it.q}</summary>
            <p>
              {it.link && at >= 0 ? (
                <>
                  {it.a.slice(0, at)}
                  <a className="link" href={it.link.href}>{it.link.text}</a>
                  {it.a.slice(at + it.link.text.length)}
                </>
              ) : it.a}
            </p>
          </details>
        )
      })}
    </div>
  )
}
