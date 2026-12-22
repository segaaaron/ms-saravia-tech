// Iconos propios: rejilla 24, trazo 2,5, extremos cuadrados. Sin recortes a mano.
const P = { store: 'M3 10h18l-2-7H5z M5 10v11h14V10 M9 21v-7h6v7', truck: 'M3 6h11v11H3z M14 10h4l3 4v3h-7 M7 20a2 2 0 1 0 0 .1 M18 20a2 2 0 1 0 0 .1', shield: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z', grid: 'M3 3h8v8H3z M13 3h8v8h-8z M3 13h8v8H3z M13 13h8v8h-8z', barcode: 'M3 4v16 M6 4v16 M9 4v16 M13 4v16 M15 4v16 M19 4v16 M21 4v16' }
export type IconName = keyof typeof P
export default function Icon({ n, size = 24, className }: { n: IconName; size?: number; className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="square" strokeLinejoin="miter" aria-hidden="true"><path d={P[n]} /></svg>
}
