// «Tarjeta de embarque» de cristal: cuerpo + talón con muescas. La usan el pie (boletín) y el resumen del carrito.
// El código de barras es un SVG (q-barras.svg) pintado como máscara con el color del texto: mientras no exista se muestra el código en texto.
import type { ReactNode } from 'react'
import { HAVE } from './data'

export default function Pass({ kick, stub, label, className = '', live, children }: {
  kick: string; stub: string; label: string; className?: string; live?: boolean; children: ReactNode
}) {
  return (
    <div className="qp-pass-w">
      <div className={`qp-pass dg dg-t-qepi ${className}`} data-dg-live={live ? '' : undefined}>
        <div className="qp-pass-main">
          <p className="qp-kick">{kick}</p>
          {children}
        </div>
        <div className="qp-pass-stub" aria-hidden>
          {HAVE.barras
            ? <i className="qp-pass-bars" />
            : <span className="qp-pass-code">{stub}</span>}
          <span className="qp-pass-lab">{label}</span>
        </div>
      </div>
    </div>
  )
}
