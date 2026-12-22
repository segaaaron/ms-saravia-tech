'use client'

/* Odómetro: cada dígito es una columna 0–9 que se desplaza con translateY (transform: no fuerza layout).
   Los separadores y símbolos quedan fijos. Valor real para lectores de pantalla; el odómetro es decorativo. */
export default function Odo({ value = 0, lang, text, tabular }: { value?: number; lang: 'es' | 'en'; text?: string; tabular?: boolean }) {
  const s = text ?? new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US', { maximumFractionDigits: 0, useGrouping: true }).format(value)
    // es-ES no agrupa 4 cifras; se fuerza el punto/coma para que la cifra se lea igual de larga en ambos idiomas
    .replace(/ /g, ' ')
  return (
    <span style={{ display: 'inline-flex', lineHeight: 1 }}>
      <span className="sv-sr">{s}</span>
      <span aria-hidden style={{ display: 'inline-flex' }}>
        {[...s].map((ch, i) =>
          /\d/.test(ch) ? (
            // la celda mide lo que mide SU dígito final (sizer invisible): un «1» no deja el hueco del dígito más ancho
            <span key={i} style={{ display: 'inline-block', position: 'relative', height: '1em', overflow: 'hidden' }}>
              <span style={{ visibility: 'hidden' }}>{tabular ? '0' : ch}</span>
              <span className="sv-odo" style={{ position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', transform: `translate3d(0,${-Number(ch)}em,0)` }}>
                {'0123456789'.split('').map((d) => <span key={d} style={{ display: 'block', height: '1em', lineHeight: 1, textAlign: 'center' }}>{d}</span>)}
              </span>
            </span>
          ) : <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre' }}>{ch}</span>,
        )}
      </span>
    </span>
  )
}
