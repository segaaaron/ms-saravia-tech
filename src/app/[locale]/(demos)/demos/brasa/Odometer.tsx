'use client'

// Odómetro de un dígito por columna: cada cifra es una tira 0-9 que se desliza (transform) con el rebote del riel. La clave va por
// posición desde la derecha, así al pasar de 9 a 10 las unidades ruedan y aparece la columna nueva. Con movimiento reducido, sin transición.
export default function Odo({ value }: { value: number | string }) {
  const s = String(value)
  return (
    <span className="odo" role="img" aria-label={s}>
      {[...s].map((ch, i) => {
        const k = s.length - i
        return /\d/.test(ch)
          ? <span key={k} aria-hidden="true" className="odo-c"><span className="odo-s" style={{ transform: `translateY(${-Number(ch)}em)` }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <span key={d}>{d}</span>)}</span></span>
          : <span key={k} aria-hidden="true">{ch}</span>
      })}
    </span>
  )
}
