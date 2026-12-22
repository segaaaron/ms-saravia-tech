'use client'

import { useEffect, useRef } from 'react'
import { BpEmo as Emo } from './BpEmo'

type Item = { i: number; label: string; emoji: string; on: boolean; badge: string; onClick: () => void }

/* Hoja «Más» (≤640 px): las vistas que no caben en la barra. Foco atrapado, Esc, toque fuera y vuelta del foco al botón. */
export default function MoreSheet({ items, title, closeLabel, onClose }: { items: Item[]; title: string; closeLabel: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => { close.current = onClose })
  useEffect(() => {
    const back = document.getElementById('bp-more-btn')
    const focusables = () => Array.from(box.current?.querySelectorAll<HTMLElement>('button') ?? [])
    focusables()[0]?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close.current(); return }
      if (e.key !== 'Tab') return
      const f = focusables(); if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown', key); back?.focus() }
  }, [])
  return (
    <div className="bp-mscrim" onClick={onClose}>
      <div ref={box} className="bp-msheet dg" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <span className="bp-mgrip" aria-hidden />
        <ul className="bp-mlist">
          {items.map(n => (
            <li key={n.i}>
              <button type="button" className="bp-mrow d-press" aria-current={n.on ? 'page' : undefined} data-i={n.i} onClick={() => { n.onClick(); onClose() }}>
                <span className="bp-ti" aria-hidden><Emo e={n.emoji} /></span><span>{n.label}</span>{n.badge && <b className="bp-badge bp-mono">{n.badge}</b>}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="bp-mclose d-press" onClick={onClose}>{closeLabel}</button>
      </div>
    </div>
  )
}
