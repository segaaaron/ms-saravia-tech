'use client'

import type { CSSProperties } from 'react'
import type { DemoLang } from '../types'
import { PINS, STORES } from './data'
import type { Copy } from './data'

// Plano de las sucursales: retícula de plano técnico (CSS) con chinchetas.
// El plano de calles y la chincheta (es-trazo-plano-sucursales, es-chincheta) no se han entregado: al llegar, entran como
// fondo de `.esc-plan` y como `.pin::before`, sin tocar este componente.
export default function PlanMap({ lang, copy: T, sel, onSel }: { lang: DemoLang; copy: Copy; sel: number; onSel: (i: number) => void }) {
  return (
    <div className="esc-plan" role="group" aria-label={T.mapMap}>
      {PINS.map(([x, y], i) => (
        <button key={i} type="button" className="pin" aria-pressed={i === sel} data-flip={x > 60 ? '' : undefined} aria-label={`${STORES[i].name[lang]}, ${STORES[i].street}`} style={{ '--x': `${x}%`, '--y': `${y}%` } as CSSProperties} onClick={() => onSel(i)}>
          <span className="nm esc-mono" aria-hidden="true">{STORES[i].name[lang]}</span>
        </button>
      ))}
    </div>
  )
}
