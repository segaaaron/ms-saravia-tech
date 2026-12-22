'use client'
import { useEffect, useState } from 'react'

/* Odómetro: cada cifra es una columna 0-9 que rueda al cambiar el valor (al montar ya nace en su cifra: cambiar de pestaña no anima) (translateY, sin layout). */
export default function Odo({ value, pad = 2 }: { value: number; pad?: number }) {
  const [shown, setShown] = useState(() => Math.max(0, Math.round(value)))
  useEffect(() => { const t = requestAnimationFrame(() => setShown(Math.max(0, Math.round(value)))); return () => cancelAnimationFrame(t) }, [value])
  const digits = String(shown).padStart(pad, '0').split('')
  return (
    <span className="bp-odo bp-mono" role="img" aria-label={String(Math.round(value))}>
      {digits.map((d, i) => (
        <span key={i} className="bp-odo-d" aria-hidden><span className="bp-odo-r" style={{ transform: `translateY(${-Number(d)}em)` }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => <span key={n}>{n}</span>)}</span></span>
      ))}
    </span>
  )
}
