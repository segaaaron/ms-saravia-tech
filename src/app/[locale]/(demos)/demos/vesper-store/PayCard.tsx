/* Tarjeta de pago en cristal (checkout, paso 2). Al enfocar el CVC se voltea al dorso (700 ms, curva editorial).
   Solo texto vivo del formulario: ningún logotipo de marca de pago ni dibujo a mano. Cristal «lite» (sin backdrop-filter):
   dentro de un 3D con cara oculta el desenfoque no es fiable; el fondo es un campo de color liso. */
type Props = { number: string; holder: string; exp: string; cvc: string; flipped: boolean; labels: { number: string; holder: string; exp: string; cvc: string } }
const mask = (n: string) => {
  const d = n.replace(/\D/g, '')
  const g = [0, 4, 8, 12].map((i) => d.slice(i, i + 4))
  return g.map((x, i) => (i < 3 && d.length > 4 ? '•'.repeat(x.length || 4) : x || '••••')).join(' ')
}
export default function PayCard({ number, holder, exp, cvc, flipped, labels }: Props) {
  return (
    <div className="vs-paystage" aria-hidden="true">
      <div className="vs-paycard" data-flip={flipped ? '1' : '0'}>
        <div className="vs-pc-f dg-lite dg-t-vesper dg-t-vesper-d">
          <span className="vs-pc-brand">VESPER</span>
          <span className="vs-pc-num">{mask(number)}</span>
          <span className="vs-pc-row"><span><small>{labels.holder}</small>{holder.toUpperCase() || '—'}</span><span><small>{labels.exp}</small>{exp || '••/••'}</span></span>
        </div>
        <div className="vs-pc-b dg-lite dg-t-vesper dg-t-vesper-d">
          <span className="vs-pc-brand">{labels.cvc}</span>
          <span className="vs-pc-num">{'•'.repeat(Math.max(cvc.length, 3))}</span>
          <span className="vs-pc-row"><span><small>{labels.number}</small>{number.replace(/\D/g, '').slice(-4) || '••••'}</span></span>
        </div>
      </div>
    </div>
  )
}
