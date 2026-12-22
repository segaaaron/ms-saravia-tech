'use client'
import { useEffect, useRef } from 'react'
import { isStill } from '@/components/home/fx/caps'
import { VS_AVAILABLE, boxFrame } from './assets'

/* Secuencia de la caja de regalo VESPER (Blender §7: vs-caja-00..23, 24 fps). `end` = la tapa baja y la faja se cierra;
   sin movimiento reducido corre una vez y se queda en el último fotograma; con él, se pinta el último directamente.
   Mientras VS_AVAILABLE.caja sea 0 no pinta nada (el llamante tiene su estado propio). */
export default function BoxSeq({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const n = VS_AVAILABLE.caja
  useEffect(() => {
    const el = ref.current
    if (!el || !n) return
    const urls = Array.from({ length: n }, (_, i) => boxFrame(i)!)
    urls.forEach((u) => { const im = new Image(); im.src = u })
    const set = (k: number) => { const u = urls[Math.max(0, Math.min(n - 1, k))]; if (u) el.style.backgroundImage = `url(${u})` }
    if (isStill()) { set(n - 1); return }
    set(0)
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => { const k = Math.max(0, Math.min(n - 1, Math.floor(((t - t0) / 1000) * 24))); set(k); if (k < n - 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [n])
  if (!n) return null
  return <div ref={ref} className={'vs-box-img ' + (className ?? '')} aria-hidden="true" />
}
