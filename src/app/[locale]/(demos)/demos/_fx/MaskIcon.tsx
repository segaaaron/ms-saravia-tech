import type { CSSProperties } from 'react'

// Icono (SVG en /public/demos/<demo>/iconos o /svg) pintado como máscara CSS: hereda `currentColor`, así que sigue
// el tema claro/oscuro y el color del contenedor. Nada dibujado a mano en código. `size` mide el cuadro (24 px = rejilla del SVG).
export default function MaskIcon({ src, size = 24, className, style }: { src: string; size?: number | string; className?: string; style?: CSSProperties }) {
  const m = `url(${src}) center / contain no-repeat`
  return <span aria-hidden="true" className={className} style={{ display: 'inline-block', flex: 'none', width: size, height: size, background: 'currentColor', WebkitMask: m, mask: m, verticalAlign: '-0.2em', ...style }} />
}
