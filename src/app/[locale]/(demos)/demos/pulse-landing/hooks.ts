'use client'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { isScrub, isStill } from '@/components/home/fx/caps'

/** true cuando hay scroll ligado (puntero fino ≥901 y movimiento permitido); si no, la variante manual/táctil. */
export function useScrubMode() {
  const [scrub, setScrub] = useState(false)
  useEffect(() => {
    const sync = () => setScrub(isScrub())
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [])
  return scrub
}

/** Contador que avanza cada `period` ms solo mientras el elemento está en vista y la pestaña visible (y sin movimiento reducido). */
export function useVisibleTicker<T extends HTMLElement>(period: number): [RefObject<T | null>, number, boolean] {
  const ref = useRef<T>(null)
  const [n, setN] = useState(0)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!on || isStill()) return
    const id = setInterval(() => { if (document.visibilityState === 'visible') setN((v) => v + 1) }, period)
    return () => clearInterval(id)
  }, [on, period])
  return [ref, n, on]
}
