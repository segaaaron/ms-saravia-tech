'use client'
// Un solo bucle requestAnimationFrame para toda la demo. Cada sección registra un `tick` que
// escribe `transform`/`opacity` directamente en sus nodos (sin estado de React por fotograma).
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { isFine, isStill } from '@/components/home/fx/caps'

export type Tick = (dt: number, now: number) => void
const Ctx = createContext<((f: Tick) => () => void) | null>(null)

export function LoopProvider({ children }: { children: ReactNode }) {
  const ticks = useRef(new Set<Tick>())
  const add = useMemo(
    () => (f: Tick) => {
      ticks.current.add(f)
      return () => { ticks.current.delete(f) }
    },
    [],
  )
  useEffect(() => {
    let raf = 0
    let last = 0
    const frame = (n: number) => {
      const dt = last ? Math.min(0.05, (n - last) / 1000) : 1 / 60
      last = n
      ticks.current.forEach((f) => f(dt, n))
      raf = requestAnimationFrame(frame)
    }
    const sync = () => {
      cancelAnimationFrame(raf)
      last = 0
      if (document.visibilityState === 'visible') raf = requestAnimationFrame(frame)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => { cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', sync) }
  }, [])
  return <Ctx.Provider value={add}>{children}</Ctx.Provider>
}

export function useTick(fn: Tick) {
  const add = useContext(Ctx)
  const ref = useRef(fn)
  useEffect(() => { ref.current = fn })
  useEffect(() => add?.((dt, n) => ref.current(dt, n)), [add])
}

/* «Tarjetas con vida» (glass, nota 2026-12-16 §3.1): sobre el contenedor `ref`, toda `[data-dg-live]` recoloca su especular
   (--mx/--my), se inclina ±4° (perspectiva 900 px, lerp .12) y sube 4 px bajo el cursor. Solo puntero fino y sin movimiento
   reducido (caps.ts); el CSS que lo consume está en demos.css. Reutiliza el bucle de arriba: no crea otro rAF. */
export function useDgLive(ref: RefObject<HTMLElement | null>) {
  const st = useRef<{ el: HTMLElement | null; tx: number; ty: number; rx: number; ry: number; lift: number; on: boolean }>({ el: null, tx: 0, ty: 0, rx: 0, ry: 0, lift: 0, on: false })
  useEffect(() => {
    const root = ref.current
    if (!root || !isFine() || isStill()) return
    const s = st.current
    const over = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-dg-live]')
      if (el !== s.el) { if (s.el) reset(s.el); s.el = el }
      if (!el) { s.on = false; return }
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
      s.tx = (0.5 - y) * 8; s.ty = (x - 0.5) * 8; s.on = true
    }
    const out = () => { s.on = false }
    root.addEventListener('pointermove', over); root.addEventListener('pointerleave', out)
    return () => { root.removeEventListener('pointermove', over); root.removeEventListener('pointerleave', out); if (s.el) reset(s.el); s.el = null }
  }, [ref])
  useTick(() => {
    const s = st.current, el = s.el
    if (!el) return
    const tx = s.on ? s.tx : 0, ty = s.on ? s.ty : 0, tl = s.on ? -4 : 0
    s.rx += (tx - s.rx) * 0.12; s.ry += (ty - s.ry) * 0.12; s.lift += (tl - s.lift) * 0.12
    el.style.setProperty('--dg-rx', `${s.rx.toFixed(2)}deg`); el.style.setProperty('--dg-ry', `${s.ry.toFixed(2)}deg`); el.style.setProperty('--dg-lift', `${s.lift.toFixed(2)}px`)
    if (!s.on && Math.abs(s.rx) + Math.abs(s.ry) + Math.abs(s.lift) < 0.02) { reset(el); s.el = null; s.rx = s.ry = s.lift = 0 }
  })
}
const reset = (el: HTMLElement) => ['--dg-rx', '--dg-ry', '--dg-lift'].forEach((k) => el.style.removeProperty(k))
