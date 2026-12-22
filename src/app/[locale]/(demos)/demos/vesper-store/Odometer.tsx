/* Odómetro del total: cada cifra es una columna 0–9 que rueda a su valor (600 ms, curva editorial).
   El texto accesible es el importe completo; las columnas son decorativas. Las cifras se indexan desde la derecha para que
   las unidades no salten cuando cambia el número de dígitos. */
export default function Odometer({ text }: { text: string }) {
  const chars = [...text]
  return (
    <span className="vs-odo">
      <span className="vs-sr">{text}</span>
      <span aria-hidden="true" style={{ display: 'inline-flex' }}>
        {chars.map((ch, i) => {
          const fromRight = chars.length - 1 - i
          return /\d/.test(ch)
            ? <span key={'d' + fromRight} className="vs-od-d"><span className="vs-od-c" style={{ transform: `translateY(${-Number(ch)}em)` }}>{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <span key={n}>{n}</span>)}</span></span>
            : <span key={'s' + fromRight} className="vs-od-s">{ch}</span>
        })}
      </span>
    </span>
  )
}
