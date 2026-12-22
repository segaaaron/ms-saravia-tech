'use client'
import { useEffect, useRef, type ReactNode } from 'react'

/* ---- paginador ---- */
export interface PagerNum { label: string; key: string; isDots: boolean; cur: boolean; onClick: () => void }
export interface PagerData {
  from: number; to: number; total: number; pages: number; cur: number; single: boolean
  onPrev: () => void; onNext: () => void; nums: PagerNum[]
}
export const PER = 15
export function pager(total: number, page: number, setter: (n: number) => void): PagerData {
  const pages = Math.max(1, Math.ceil(total / PER)), cur = Math.min(page, pages)
  const from = total === 0 ? 0 : (cur - 1) * PER + 1, to = Math.min(cur * PER, total)
  const raw: (number | string)[] = []
  for (let i = 1; i <= pages; i++) {
    if (pages <= 7 || i === 1 || i === pages || Math.abs(i - cur) <= 1) raw.push(i)
    else if (raw[raw.length - 1] !== '…') raw.push('…')
  }
  return {
    from, to, total, pages, cur, single: pages <= 1,
    onPrev: () => setter(Math.max(1, cur - 1)), onNext: () => setter(Math.min(pages, cur + 1)),
    nums: raw.map((n, i) => ({ label: String(n), key: 'pg' + i, isDots: n === '…', cur: n === cur, onClick: () => { if (n !== '…') setter(n as number) } })),
  }
}
export function sliceList<T>(list: T[], page: number): T[] {
  const s = (Math.min(page, Math.max(1, Math.ceil(list.length / PER))) - 1) * PER
  return list.slice(s, s + PER)
}

export function Pager({ p, es }: { p: PagerData; es: boolean }) {
  return (
    <nav className="vd-pager" aria-label={es ? 'Paginación' : 'Pagination'}>
      <span className="vd-pager-n">{es ? `${p.from}–${p.to} de ${p.total}` : `${p.from}–${p.to} of ${p.total}`}</span>
      <div className="vd-pager-b">
        <button type="button" className="vd-btn vd-sq" onClick={p.onPrev} disabled={p.cur <= 1} aria-label={es ? 'Página anterior' : 'Previous page'}>‹</button>
        <span className="vd-pager-s">{p.cur} / {p.pages}</span>
        {p.nums.map((g) => g.isDots
          ? <span key={g.key} className="vd-pager-d" aria-hidden>…</span>
          : <button type="button" key={g.key} className={`vd-btn vd-sq vd-pg${g.cur ? ' is-on' : ''}`} onClick={g.onClick} aria-current={g.cur ? 'page' : undefined}>{g.label}</button>)}
        <button type="button" className="vd-btn vd-sq" onClick={p.onNext} disabled={p.cur >= p.pages} aria-label={es ? 'Página siguiente' : 'Next page'}>›</button>
      </div>
    </nav>
  )
}

/* ---- chip de estado: la forma cambia con el estado (relleno · trazo discontinuo · corte en diagonal) ---- */
export type ChipKind = 'ok' | 'wait' | 'off' | 'info' | 'mute'
export function Chip({ kind, children }: { kind: ChipKind; children: ReactNode }) {
  return <span className="vd-chip" data-k={kind}><i aria-hidden />{children}</span>
}
export const KIND: Record<string, ChipKind> = {
  Pagado: 'ok', Completado: 'ok', Activo: 'ok', Entregado: 'ok',
  Pendiente: 'wait', Preparando: 'wait', Programado: 'wait', 'Sin cumplir': 'mute', Borrador: 'mute',
  Reembolsado: 'off', Devuelto: 'off', Expirado: 'off', Enviado: 'info',
}

/* ---- línea de seguimiento: cuatro nodos sobre un hilo de latón ---- */
export function Track({ step, labels, label, bad = false, big = false }: { step: number; labels?: string[]; label: string; bad?: boolean; big?: boolean }) {
  const n = 4
  return (
    <div className={`vd-track${big ? ' is-big' : ''}${bad ? ' is-bad' : ''}`} role="img" aria-label={label} style={{ ['--s' as string]: step }}>
      <span className="vd-track-line" aria-hidden><b /></span>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className={`vd-track-n${i < step || (step === n - 1 && i === step) ? ' is-done' : i === step ? ' is-now' : ''}`}>
          <i aria-hidden>{big && (i < step || (step === n - 1 && i === step)) ? '✓' : ''}</i>
          {labels && <em>{labels[i]}</em>}
        </span>
      ))}
    </div>
  )
}

/* ---- monograma en Bodoni (sin fotos de clientes) ---- */
export function Mono({ text, size = 40 }: { text: string; size?: number }) {
  // El marco de filete doble (vd-marco-monograma.svg) solo a partir de 52 px: a menos tamaño el filete de 0,3 px no se ve.
  return <span className={`vd-mono${size >= 52 ? ' is-frame' : ''}`} aria-hidden style={{ width: size, height: size, fontSize: size * 0.42 }}>{text}</span>
}

/* ---- hoja lateral de vidrio (detalle de pedido, ficha de cliente) ---- */
export function Sheet({ title, sub, aside, onClose, closeLabel, children }: { title: string; sub?: string; aside?: ReactNode; onClose: () => void; closeLabel: string; children: ReactNode }) {
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    btn.current?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', k)
    return () => { document.removeEventListener('keydown', k); prev?.focus?.() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al abrir
  }, [])
  return (
    <div className="vd-sheet-wrap">
      <div className="vd-scrim" onClick={onClose} aria-hidden />
      <aside className="vd-sheet dg" role="dialog" aria-modal="true" aria-label={title}>
        <header className="vd-sheet-h">
          <div><h2>{title}</h2>{sub && <p>{sub}</p>}</div>
          {aside}
          <button ref={btn} type="button" className="vd-btn vd-sq" onClick={onClose} aria-label={closeLabel}>✕</button>
        </header>
        <div className="vd-sheet-b">{children}</div>
      </aside>
    </div>
  )
}
