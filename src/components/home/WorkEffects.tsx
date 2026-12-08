'use client'
import { useEffect } from 'react'
import { initReveal } from './fx/reveal'

// Movimiento de /work: solo la entrada `.reveal`. Sin intro, scrub, traza ni tilt (eso es de la portada).
export default function WorkEffects() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ti-home')
    return root ? initReveal(root) : undefined
  }, [])
  return null
}
