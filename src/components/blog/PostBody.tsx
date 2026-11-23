import type { Block } from '@/content/blog'

// Renderiza los bloques del post como HTML semántico real (h2/p/ul) → indexable + accesible.
export default function PostBody({ body }: { body: Block[] }) {
  return (
    <div className="mt-12 space-y-6">
      {body.map((b, i) => {
        if (b.type === 'h2') {
          return (
            <h2 key={i} className="pt-4 font-display-m text-2xl" style={{ color: 'var(--color-ink-900)' }}>
              {b.text}
            </h2>
          )
        }
        if (b.type === 'ul') {
          return (
            <ul key={i} className="ml-5 list-disc space-y-2 text-[16px] leading-[1.75] marker:text-[var(--color-indigo-600)]" style={{ color: 'var(--color-ink-900)' }}>
              {b.items.map((it, j) => (
                <li key={j}>{it}</li>
              ))}
            </ul>
          )
        }
        return (
          <p key={i} className="text-[16px] leading-[1.8]" style={{ color: 'var(--color-ink-900)' }}>
            {b.text}
          </p>
        )
      })}
    </div>
  )
}
