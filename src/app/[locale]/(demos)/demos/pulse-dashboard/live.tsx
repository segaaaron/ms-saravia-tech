'use client'
// Entrada en vivo compartida por los 4 paneles (pulse-dashboard, vesper-dashboard, brasa-panel, pulse-login).
// Una vez por carga de página: nunca al navegar entre vistas. Movimiento reducido: estado final, sin tween.
// Solo transform/opacity (CSS) y textContent del número (sin estado de React por fotograma).
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isStill } from '@/components/home/fx/caps'

const seen = new Set<string>()

/** true solo la primera vez que se monta `key` en esta carga de página (en el servidor siempre true). */
export function useFirstLoad(key: string) {
  const [first] = useState(() => !seen.has(key))
  useEffect(() => { seen.add(key) }, [key])
  return first
}

type Parsed = { val: number; fmt: (v: number) => string }
function parse(s: string): Parsed | null {
  const m = /\d[\d.,]*/.exec(s)
  if (!m) return null
  const tok = m[0].replace(/[.,]+$/, '')
  const last = Math.max(tok.lastIndexOf('.'), tok.lastIndexOf(','))
  let dec = 0, dsep = '.', tsep = ''
  if (last >= 0) {
    const ch = tok[last], frac = tok.length - last - 1
    const other = ch === '.' ? ',' : '.'
    if (frac !== 3) { dec = frac; dsep = ch; tsep = tok.includes(other) ? other : '' } else tsep = ch
  }
  const val = parseFloat(tok.split(tsep || '\u0000').join('').replace(dsep, '.'))
  if (!isFinite(val)) return null
  const pre = s.slice(0, m.index), post = m[0].slice(tok.length) + s.slice(m.index + m[0].length)
  return {
    val,
    fmt: (v) => {
      const [i, f] = v.toFixed(dec).split('.')
      const g = tsep ? i.replace(/\B(?=(\d{3})+(?!\d))/g, tsep) : i
      return pre + g + (dec ? dsep + f : '') + post
    },
  }
}

/** Cuenta desde 0 (primera entrada) hasta el número de `text`; si el texto cambia después, cuenta desde el valor mostrado. */
export function CountText({ text, play, dur = 800, delay = 0 }: { text: string; play: boolean; dur?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef<number | null>(null)
  const p = play ? parse(text) : null
  useLayoutEffect(() => {
    const el = ref.current
    const q = parse(text)
    if (!el || !q) return
    const fresh = shown.current === null
    const from = shown.current ?? (play ? 0 : q.val)
    shown.current = q.val
    if (from === q.val || isStill()) { el.textContent = text; return }
    const d = fresh ? dur : 500
    let raf = 0
    const t0 = performance.now() + (fresh ? delay : 0)
    el.textContent = q.fmt(from)
    const step = (n: number) => {
      const k = Math.min(1, Math.max(0, (n - t0) / d))
      el.textContent = k >= 1 ? text : q.fmt(from + (q.val - from) * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => { cancelAnimationFrame(raf); el.textContent = text }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return <span ref={ref}>{p ? p.fmt(0) : text}</span>
}

/** Pasa `--i` a un elemento para escalonar (`.lv-in` lee el índice). */
export const stag = (i: number, step = 70) => ({ ['--d' as string]: `${i * step}ms` })

/* Clases `.lv-*` se activan solo cuando el padre añade `.lv-on` (primera carga). */
export const LIVE_CSS = `
.lv-on .lv-in{animation:lvIn .7s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-row{animation:lvRow .5s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-bar{transform-origin:bottom;animation:lvBar .8s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-w{transform-origin:left;animation:lvW 1s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-draw{stroke-dasharray:var(--len,1);animation:lvDraw 1.2s cubic-bezier(.4,0,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-clip{animation:lvClip 1.5s cubic-bezier(.4,0,.2,1) both;animation-delay:var(--d,0ms)}
.lv-on .lv-fade{animation:lvFade .9s ease both;animation-delay:var(--d,0ms)}
@keyframes lvIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}
@keyframes lvRow{from{opacity:0;transform:translateX(-10px)}to{opacity:1;transform:none}}
@keyframes lvBar{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@keyframes lvW{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes lvDraw{from{stroke-dashoffset:var(--len,1)}to{stroke-dashoffset:0}}
@keyframes lvClip{from{clip-path:inset(-12px 100% -12px -12px)}to{clip-path:inset(-12px -12px -12px -12px)}}
@keyframes lvFade{from{opacity:0}to{opacity:1}}
@keyframes lvDrift{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(var(--dx,40px),var(--dy,30px),0) scale(1.12)}}
@keyframes lvSheen{0%{transform:translateX(-120%)}60%,100%{transform:translateX(220%)}}
@keyframes lvPing{0%{transform:scale(.6);opacity:.7}100%{transform:scale(2.4);opacity:0}}
.lv-blob{position:absolute;border-radius:50%;will-change:transform;animation:lvDrift 26s ease-in-out infinite alternate}
.lv-ping{position:absolute;inset:0;border-radius:50%;background:currentColor;animation:lvPing 2s ease-out infinite}
@media (prefers-reduced-motion:reduce){
  .lv-on .lv-in,.lv-on .lv-row,.lv-on .lv-bar,.lv-on .lv-w,.lv-on .lv-draw,.lv-on .lv-clip,.lv-on .lv-fade,.lv-blob,.lv-ping,.lv-sheen{animation:none !important}
  .lv-on .lv-draw{stroke-dasharray:none}
}
`
