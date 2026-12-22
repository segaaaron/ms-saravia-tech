'use client'
import { useEffect, useRef, type MutableRefObject } from 'react'
import { isStill } from '@/components/home/fx/caps'

const N = 24
const url = (i: number, v: 'd' | 'm') => `/demos/aura/au-puertas-${String(i).padStart(2, '0')}-${v}.webp`

/* Secuencia de Blender (au-puertas.json): fotograma = round(door * 23), door = clamp((p - 0.42) / 0.24).
   El fotograma 00 es una <img> (LCP, con <picture> d/m); el resto se precarga tras `load` y se pinta en un canvas.
   Con movimiento reducido solo baja el último fotograma (puertas abiertas, estático). */
export default function Puertas({ setDoor }: { setDoor: MutableRefObject<((d: number) => void) | null> }) {
  const img = useRef<HTMLImageElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const base = img.current, canvas = cv.current
    const ctx = canvas?.getContext('2d')
    if (!base || !canvas || !ctx) return
    const frames: (HTMLImageElement | undefined)[] = []
    let shown = -1, want = 0, dead = false
    const v = (): 'd' | 'm' => (base.currentSrc.includes('-m.') ? 'm' : 'd') // misma elección que el <picture>
    const paint = () => {
      // el fotograma cargado más cercano al pedido, sin saltar por encima
      let f = want
      while (f > 0 && !frames[f]) f--
      if (f === shown) return
      const im = frames[f]
      if (!im) return
      if (canvas.width !== im.naturalWidth) { canvas.width = im.naturalWidth; canvas.height = im.naturalHeight }
      ctx.drawImage(im, 0, 0)
      canvas.style.opacity = f === 0 ? '0' : '1'
      shown = f
    }
    const load = (i: number) => {
      const im = new Image()
      im.decoding = 'async'
      im.onload = () => { if (!dead) { frames[i] = im; paint() } }
      im.src = url(i, v())
    }
    setDoor.current = (d) => { want = Math.round(d * (N - 1)); paint() }

    const start = () => {
      if (dead) return
      if (isStill()) { want = N - 1; load(N - 1); return }
      for (let i = 1; i < N; i++) load(i)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => { dead = true; setDoor.current = null; window.removeEventListener('load', start) }
  }, [setDoor])

  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' } as const
  return (
    <>
      <picture>
        <source media="(min-width:668px)" srcSet={url(0, 'd')} />
        <img ref={img} src={url(0, 'm')} alt="" fetchPriority="high" decoding="async" style={fill} />
      </picture>
      <canvas ref={cv} aria-hidden style={{ ...fill, opacity: 0 }} />
    </>
  )
}
