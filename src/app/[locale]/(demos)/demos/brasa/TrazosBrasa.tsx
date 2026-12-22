'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

/* Trazos propios. Van en línea porque un <img>
   no deja animar el trazo (mismo criterio que brasa-panel/BpArt.tsx). Los `d` son los de public/demos/brasa/svg/*.svg, sin tocar.
   Cada uno se dibuja UNA vez al entrar en vista (`pathLength=1`, ver `.br-tz` en brasa.css); con movimiento reducido ya están dibujados. */

// Pasa a `true` la primera vez que el elemento entra en vista.
function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen] as const
}

type P = { className?: string; style?: CSSProperties }

function Draw({ vb, sw, round, className, style, children, preserve }: P & { vb: string; sw: number; round?: boolean; children: ReactNode; preserve?: string }) {
  const [ref, seen] = useSeen<SVGSVGElement>()
  return (
    <svg ref={ref} className={'br-tz ' + (className || '')} style={style} data-seen={seen ? '1' : '0'} viewBox={vb} preserveAspectRatio={preserve} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap={round ? 'round' : undefined} strokeLinejoin={round ? 'round' : undefined} aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

/** br-trazo-tiza-subrayado — subrayado de tiza del día de hoy (menú de la semana). */
export const TizaSubrayado = (p: P) => (
  <Draw vb="0 0 320 24" sw={3} round preserve="none" {...p}><path d="M3 18c40-2 70-8 104-7 40 1 62 4 98 1 35-3 73-1 112-7" pathLength={1} /></Draw>
)

const ONDA_1 = 'M0 60c180 80 280-70 480 0s330 40 480-10 280-20 480 10 M0 90c200 65 300-45 500 0s300 35 460-5 300-5 480 10 M0 120c200 40 300-20 500 5s300 25 460 0 300 5 480 0'
const ONDA_2 = 'M0 80c140-65 300 55 480 0s310-55 480 0 300 45 480-5 M0 105c180-45 300 40 480 0s320-35 480 0 300 30 480-5 M0 130c160-25 300 20 480 0s320-15 480 0 300 15 480-5'
/** br-onda-humo-1 / br-onda-humo-2 — separadores de humo (1440×200, trazo 2). */
export const OndaHumo = ({ n, ...p }: P & { n: 1 | 2 }) => (
  <Draw vb="0 0 1440 200" sw={2} preserve="none" {...p}><path d={n === 1 ? ONDA_1 : ONDA_2} pathLength={1} /></Draw>
)

/** br-marco-sello-redondo — borde de sello de tinta (el texto va en HTML). */
export const SelloRedondo = (p: P) => (
  <Draw vb="0 0 240 240" sw={3} {...p}>
    <circle cx="120" cy="120" r="103" strokeDasharray="3 3" />
    <circle cx="120" cy="120" r="91" pathLength={1} />
    <path d="M120 12v18 M120 210v18 M12 120h18 M210 120h18 M44 44l13 13 M183 183l13 13 M196 44l-13 13 M57 183l-13 13" />
  </Draw>
)

/** br-trazo-etiqueta-botella — etiqueta colgada con cordel y ojal (precio de cada bebida). `fill` de la etiqueta lo pone el CSS. */
export const EtiquetaBotella = (p: P) => (
  <Draw vb="0 0 160 240" sw={2.5} round {...p}>
    <path className="br-tz-fill" d="M80 8c-20 0-34 13-34 31v26l-24 28v129h116V93l-24-28V39C114 21 100 8 80 8z" pathLength={1} />
    <circle cx="80" cy="40" r="8" />
    <path d="M80 32V4" />
  </Draw>
)

/** bp-trazo-ruta-pedido — camino comanda → cocina → mesa. `step` 0 = recibido, 1 = en cocina, 2 = listo/entregado; el resto queda tenue. */
export function RutaPedido({ step, ...p }: P & { step: 0 | 1 | 2 }) {
  const frac = step / 2
  const d = 'M30 60h230l40-35 40 70 40-70 40 70 40-35h390' // nace y muere en el borde de cada nodo (r 10): sin trazo dentro del círculo final
  return (
    <Draw vb="0 0 900 120" sw={3} round {...p}>
      <path d={d} pathLength={1} className="br-tz-base" />
      <path d={d} pathLength={1} className="br-tz-run" style={{ ['--run' as string]: frac }} />
      <circle cx="20" cy="60" r="10" className="br-tz-on" />
      <circle cx="860" cy="60" r="10" className={step === 2 ? 'br-tz-on' : ''} />
    </Draw>
  )
}
