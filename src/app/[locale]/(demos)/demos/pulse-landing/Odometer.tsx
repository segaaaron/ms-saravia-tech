// Odómetro de PULSE: cada dígito es una columna 0-9 que se desplaza con translateY (900 ms, --p-count). Reducido: sin transición.
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

export function Odometer({ value, className }: { value: string; className?: string }) {
  return (
    <span className={`pl-odo ${className ?? ''}`} role="text" aria-label={value}>
      {[...value].map((ch, i) =>
        /\d/.test(ch) ? (
          <span className="pl-odo-d" key={i} aria-hidden>
            <span className="pl-odo-c" style={{ transform: `translateY(${-Number(ch) * 10}%)` }}>
              {DIGITS.map((n) => <span key={n}>{n}</span>)}
            </span>
          </span>
        ) : (
          <span className={/[,.]/.test(ch) ? 'pl-odo-s pl-odo-p' : 'pl-odo-s'} key={i} aria-hidden>{ch}</span>
        ),
      )}
    </span>
  )
}
