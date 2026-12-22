'use client'
import { useLayoutEffect, useRef, type ReactNode } from 'react'

/* Barra de filtros en vidrio de leche, fija bajo la cabecera (≥ 721 px). El subrayado camel se desliza entre categorías
   (transform + width, 420 ms, curva editorial). En móvil la barra deja de ser fija y las pestañas se deslizan. */
export type Chip = { label: string; on: boolean; onClick: () => void }
export default function FilterBar({ chips, label, dark, children }: { chips: Chip[]; label: string; dark: boolean; children: ReactNode }) {
  const tabsRef = useRef<HTMLDivElement>(null)
  const active = chips.findIndex((c) => c.on)
  useLayoutEffect(() => {
    const box = tabsRef.current
    if (!box) return
    const place = () => {
      const el = box.querySelectorAll<HTMLElement>('button')[active]
      if (!el) return
      box.style.setProperty('--ux', el.offsetLeft + 'px'); box.style.setProperty('--uw', el.offsetWidth + 'px')
      if (box.scrollWidth > box.clientWidth) box.scrollTo({ left: el.offsetLeft - 20, behavior: 'smooth' })
    }
    place()
    const ro = new ResizeObserver(place); ro.observe(box)
    document.fonts?.ready.then(place)
    return () => ro.disconnect()
  }, [active])
  return (
    <div className={'vs-fbar dg ' + 'dg-t-vesper' + (dark ? ' dg-t-vesper-d' : '')}>
      <div ref={tabsRef} className="vs-ftabs" role="group" aria-label={label}>
        {chips.map((c, i) => <button key={i} type="button" onClick={c.onClick} aria-pressed={c.on}>{c.label}</button>)}
        <i className="vs-ful" aria-hidden />
      </div>
      <div className="vs-sortbar">{children}</div>
    </div>
  )
}
