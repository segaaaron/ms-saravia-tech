'use client'
import { useLayoutEffect, useRef, type MouseEvent as RME, type ReactNode } from 'react'
import { isStill } from '@/components/home/fx/caps'

/* Catálogo editorial: rejilla asimétrica de 4 columnas con una «pieza de la semana» a 2×2 por cada 2 filas (una de cada 5
   piezas, mientras queden 4 detrás) y el resto a 1×1. Al cambiar de categoría las piezas que se van salen en 120 ms
   (`data-leaving`, lo marca quien cambia la categoría), las que se quedan se recolocan por FLIP en 420 ms y las nuevas
   entran escalonadas de 30 en 30 ms. Nunca seco. Con movimiento reducido no hay animación. */
export type Prod = {
  id: string; name: string; catLabel: string; tag: string | null; rating: string; reviews: number
  imgUrl: string
  hasDisc: boolean; discBadge: string; hasWas: boolean; wasFmt: string; hasSave: boolean; saveFmt: string; priceFmt: string; priceColor: string
  swatches: { hex: string; name: string }[]; stockText: string; stockColor: string; btnLabel: string
  qaSizes: { label: string; onClick: (e: RME) => void }[]
  wished: boolean; heartFill: string; heartAnim: string; inCmp: boolean; cmpLabel: string
  open: () => void; add: (e?: RME) => void; wish: (e?: RME) => void; compare: (e?: RME) => void
}
export type CatalogStrings = { ariaSave: string; qvWord: string; addWord: string; weekPiece: string; addSizeWord: string }
type Props = {
  products: Prod[]; s: CatalogStrings
  onTilt: (e: RME<HTMLElement>) => void; onUntilt: (e: RME<HTMLElement>) => void
  empty: ReactNode
}
const ED = 'cubic-bezier(.65,0,.35,1)'
export const isFeature = (i: number, n: number) => i % 5 === 0 && i + 4 < n

export default function Catalog({ products, s, onTilt, onUntilt, empty }: Props) {
  const gridRef = useRef<HTMLDivElement>(null)
  const prev = useRef<Map<string, { x: number; y: number }> | null>(null)
  const sig = products.map((p) => p.id).join()
  useLayoutEffect(() => {
    const grid = gridRef.current
    if (!grid) return
    const next = new Map<string, { x: number; y: number }>()
    const first = prev.current === null
    let entering = 0
    grid.querySelectorAll<HTMLElement>('[data-pid]').forEach((el) => {
      const r = el.getBoundingClientRect()
      const pt = { x: r.left + window.scrollX, y: r.top + window.scrollY }
      next.set(el.dataset.pid!, pt)
      if (first || isStill() || !el.animate) return
      const o = prev.current!.get(el.dataset.pid!)
      if (o) { const dx = o.x - pt.x, dy = o.y - pt.y; if (Math.abs(dx) + Math.abs(dy) > 1) el.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 420, easing: ED }) }
      else el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 120 + entering++ * 30, easing: ED, fill: 'backwards' })
    })
    prev.current = next
  }, [sig])
  return (
    <>
      <div className="vs-shop" ref={gridRef}>
        {products.map((p, i) => {
          const feat = isFeature(i, products.length)
          return (
            <div key={p.id} data-pid={p.id} data-card data-feat={feat ? '1' : undefined} className="vs-card" onMouseMove={onTilt} onMouseLeave={onUntilt}>
              <div className="vs-card-amb" aria-hidden style={{ backgroundImage: 'url(' + p.imgUrl + ')' }} />
              <div className="vs-card-media" onClick={p.open}>
                <div className="vs-card-img" style={{ backgroundImage: 'url(' + p.imgUrl + ')' }} />
                <div className="vs-card-shade" />
                <div style={{ position: 'absolute', top: 12, left: 12, right: 60, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start', zIndex: 3 }}>
                  {feat && <span className="vs-gbadge vs-week">{s.weekPiece}</span>}
                  {p.hasDisc && <span className="vs-gbadge vs-gbadge-sale">{p.discBadge}</span>}
                  {p.tag && <span className="vs-gbadge">{p.tag}</span>}
                </div>
                <button onClick={p.wish} className="vs-act" data-on={p.wished ? '1' : '0'} aria-label={s.ariaSave} aria-pressed={p.wished} style={{ top: 8, ['--i' as string]: 0 }}>
                  <span><svg width="18" height="18" viewBox="0 0 24 24" fill={p.heartFill} stroke={p.wished ? '#e63329' : 'currentColor'} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ animation: p.heartAnim, transition: 'fill .25s,stroke .25s', display: 'block' }}><path d="M12 20.8l-1.7-1.55C5.1 14.55 2.5 12 2.5 8.75 2.5 6.16 4.52 4.2 7.05 4.2c1.5 0 2.94.7 3.88 1.82L12 7.2l1.07-1.18A5.16 5.16 0 0 1 16.95 4.2c2.53 0 4.55 1.96 4.55 4.55 0 3.25-2.6 5.8-7.8 10.5L12 20.8z" /></svg></span>
                </button>
                <button onClick={p.compare} className="vs-act vs-cmp" data-on={p.inCmp ? '1' : '0'} aria-label={p.cmpLabel} aria-pressed={p.inCmp} title={p.cmpLabel} style={{ top: 54, ['--i' as string]: 1 }}><span><svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3" /></svg></span></button>
                <button onClick={p.open} className="vs-act vs-qvbtn" aria-label={s.qvWord} title={s.qvWord} style={{ top: 100, ['--i' as string]: 2 }}><span><svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg></span></button>
                {p.qaSizes.length > 0 && (
                  <div className="vs-qa dg-lite dg-t-vesper" role="group" aria-label={s.addSizeWord}>
                    <span className="vs-qa-l" aria-hidden>{s.addSizeWord}</span>
                    {p.qaSizes.map((qz, k) => <button key={k} onClick={qz.onClick} aria-label={s.addWord + ' ' + qz.label} style={{ ['--i' as string]: k }}>{qz.label}</button>)}
                  </div>
                )}
              </div>
              <div className="vs-glass vs-card-panel">
                <div className="vs-cp-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}><span style={{ fontSize: 12, letterSpacing: '.07em', textTransform: 'uppercase', color: 'var(--muted)', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.catLabel}</span><span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: 'var(--muted)', flexShrink: 0 }}><span style={{ color: 'var(--star)' }}>★</span>{p.rating} <span>({p.reviews})</span></span></div>
                <h3 className="vs-cp-name"><button onClick={p.open} style={{ background: 'none', border: 'none', font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}>{p.name}</button></h3>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 17, fontWeight: 700, color: p.priceColor }}>{p.priceFmt}</span>
                  {p.hasWas && <span style={{ fontSize: 13.5, color: 'var(--muted)', textDecoration: 'line-through' }}>{p.wasFmt}</span>}
                  {p.hasSave && <span className="vs-cp-save" style={{ fontSize: 12, fontWeight: 700, color: 'var(--danger)', background: 'var(--danger-bg)', padding: '2px 7px', borderRadius: 6 }}>{p.saveFmt}</span>}
                </div>
                <div className="vs-cp-meta" style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  {p.swatches.map((sw, k) => <span key={k} title={sw.name} style={{ width: 15, height: 15, borderRadius: '50%', background: sw.hex, boxShadow: 'inset 0 0 0 1px var(--swatch-ring)' }} />)}
                  <span className="vs-cp-stock" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: p.stockColor, marginLeft: 'auto' }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: p.stockColor }} />{p.stockText}</span>
                </div>
                <button onClick={p.add} className="vs-add">{p.btnLabel}</button>
              </div>
            </div>
          )
        })}
      </div>
      {products.length === 0 && empty}
    </>
  )
}
